import { computed, onBeforeUnmount, onMounted, reactive, ref, watch } from "vue";

import {
  acquireDeviceControl,
  fetchDeviceControl,
  fetchDeviceControlList,
  heartbeatDeviceControl,
  releaseDeviceControl,
  releaseDeviceControlOnUnload,
} from "../utils/device-control-api.js";
import { logInfo, logWarn } from "../utils/app-event-logger.js";

/** Backend TTL is 45 seconds with renewal every 20 seconds: leaves room for one dropped packet without locking the device out for too long. */
export const HEARTBEAT_INTERVAL_MS = 20_000;
/** The gallery badge only needs to keep up with "someone else starting/stopping control"; faster than the lease granularity is pointless. */
export const POLL_INTERVAL_MS = 20_000;
const MAX_POLL_SERIALS = 24;

// App-wide control-lease snapshot (serial -> snapshot). The gallery badge and the workspace toolbar render
// exclusively but describe the same lease; sharing it updates the badge the moment a takeover succeeds.
const leases = reactive({});
const enforced = ref(false);
const inflight = new Set();

function applySnapshot(serial, snapshot, payloadEnforced) {
  if (!serial) return;
  if (typeof payloadEnforced === "boolean") enforced.value = payloadEnforced;
  if (!snapshot) {
    delete leases[serial];
    return;
  }
  leases[serial] = { ...snapshot, syncedAt: Date.now() };
}

function forgetSerial(serial) {
  if (serial) delete leases[serial];
}

/** Control events all go through the device-category log, sparing call sites four lines of options objects. */
function leaseLog(level, event, message, serial, details) {
  const write = level === "warn" ? logWarn : logInfo;
  write("device", event, message, { deviceSerial: serial, details });
}

/**
 * Refresh the gallery control-lease badges.
 *
 * Prefer the one-shot list endpoint: probing 24 devices one by one would mean 24 encrypted requests, and the
 * gallery refreshes every 20 seconds. Fall back to serial per-device probes when the list endpoint is
 * unavailable (old backend / network errors), so one failure cannot blank every badge.
 */
async function refreshSerials(serials) {
  const unique = [...new Set((serials ?? []).filter(Boolean))].slice(0, MAX_POLL_SERIALS);

  if (!unique.length) {
    return;
  }

  try {
    const list = await fetchDeviceControlList();

    if (list.ok) {
      const covered = new Set();

      for (const item of list.items) {
        if (!unique.includes(item.serial)) continue;
        covered.add(item.serial);
        applySnapshot(item.serial, item.control, list.enforced);
      }

      // Missing from the list = currently idle: clear the stale snapshot, otherwise the badge stays stuck on "controlled"
      for (const serial of unique) {
        if (!covered.has(serial)) applySnapshot(serial, null, list.enforced);
      }

      return;
    }

    leaseLog("warn", "control.list.failed", "Control lease list unavailable; falling back to per-device probes", "", { code: list.code });
  } catch (error) {
    leaseLog("warn", "control.list.error", "Control lease list request error; falling back to per-device probes", "", {
      error: error instanceof Error ? error.message : String(error),
    });
  }

  for (const serial of unique) {
    if (inflight.has(serial)) continue;
    inflight.add(serial);
    try {
      const result = await fetchDeviceControl(serial);
      if (result.ok) applySnapshot(serial, result.control, result.enforced);
    } catch (error) {
      // One failed probe should not put the whole page into an error state: keep the stale snapshot and log a single warn
      leaseLog("warn", "control.poll.failed", "Control probe failed: " + serial, serial, {
        error: error instanceof Error ? error.message : String(error),
      });
    } finally {
      inflight.delete(serial);
    }
  }
}

export function useControlLeaseRegistry() {
  return { leases, enforced, refreshSerials, applySnapshot, forgetSerial };
}

const BROWSER_PATTERNS = [[/Edg\//, "Edge"], [/Firefox\//, "Firefox"], [/Chrome\//, "Chrome"], [/Safari\//, "Safari"]];

/** Readable identity for sessions to recognize each other: device name · browser (the backend keeps only 48 characters). */
export function buildControlLabel(deviceName) {
  const ua = typeof navigator === "undefined" ? "" : String(navigator.userAgent ?? "");
  const browser = BROWSER_PATTERNS.find(([pattern]) => pattern.test(ua));
  const name = String(deviceName ?? "").trim() || "Device";
  return `${name} · ${browser ? browser[1] : "Browser"}`;
}

/**
 * Workspace control-lease lifecycle: acquire on entry, heartbeat every 20 seconds, release on exit; 409 is not an error.
 * @param {{ getSerial?: () => string, getLabel?: () => string }} options
 */
export function useDeviceControl(options = {}) {
  const control = ref(null);
  const error = ref("");
  const busy = ref(false);
  const enforcedFlag = ref(false);

  const serial = computed(() => String(options.getSerial?.() ?? ""));
  const mine = computed(() => Boolean(control.value?.mine));
  const blocked = computed(() => Boolean(control.value?.held) && !control.value.mine);
  const holderLabel = computed(() => String(control.value?.holder?.label ?? ""));
  const label = computed(() => options.getLabel?.() ?? buildControlLabel(options.deviceName));

  let heartbeatTimer = null;
  let activeSerial = "";
  let disposed = false;

  function stopHeartbeat() {
    if (heartbeatTimer) {
      window.clearInterval(heartbeatTimer);
      heartbeatTimer = null;
    }
  }

  // On success write the snapshot; on failure (including 409) push the holder into the snapshot and return false so the caller stops heartbeating.
  function commit(result, target) {
    enforcedFlag.value = result.enforced;
    if (result.ok) {
      control.value = result.control;
      applySnapshot(target, result.control, result.enforced);
      return true;
    }
    if (result.holder) {
      control.value = { held: true, mine: false, holder: result.holder, expiresAt: 0, ttlMs: 0 };
      applySnapshot(target, control.value, result.enforced);
    }
    return false;
  }

  function startHeartbeat() {
    stopHeartbeat();
    heartbeatTimer = window.setInterval(() => void beat(), HEARTBEAT_INTERVAL_MS);
  }

  async function beat() {
    const target = activeSerial;
    if (!target || disposed || !mine.value) {
      stopHeartbeat();
      return;
    }
    try {
      // Renewal uses a separate endpoint so 409 can distinguish "taken over" from "a network blip"
      if (!commit(await heartbeatDeviceControl(target), target)) {
        stopHeartbeat();
        leaseLog("warn", "control.heartbeat.lost", "Control lease lost (taken over by another session)", target);
      }
    } catch (err) {
      // A single network failure does not clear the lease; retry on the next tick. When truly taken over, the backend returns 409 repeatedly
      leaseLog("warn", "control.heartbeat.failed", "Control lease heartbeat failed", target, {
        error: err instanceof Error ? err.message : String(err),
      });
    }
  }

  async function acquire({ force = false, silent = false } = {}) {
    const target = serial.value;
    if (!target || busy.value) return false;

    busy.value = true;
    if (!silent) error.value = "";

    try {
      const result = await acquireDeviceControl(target, { label: label.value, force });

      if (commit(result, target)) {
        error.value = "";
        startHeartbeat();
        leaseLog(
          "info",
          force ? "control.acquire.force" : "control.acquire",
          force ? "Forcibly acquired control" : "Acquired control",
          target,
          { label: label.value, enforced: result.enforced },
        );
        return true;
      }

      stopHeartbeat();
      error.value = result.message;

      if (result.code === "control_lease_held") {
        leaseLog("info", "control.acquire.blocked", "Control lease held by another session", target, {
          holder: result.holder?.label ?? "",
        });
      } else {
        leaseLog("warn", "control.acquire.failed", "Failed to acquire control", target, {
          code: result.code,
          message: result.message,
        });
      }
      return false;
    } catch (err) {
      error.value = err instanceof Error ? err.message : String(err);
      leaseLog("warn", "control.acquire.error", "Control acquire error", target, { error: error.value });
      return false;
    } finally {
      busy.value = false;
    }
  }

  function takeOver() {
    return acquire({ force: true });
  }

  async function release() {
    const target = serial.value || activeSerial;
    if (!target) return;

    stopHeartbeat();
    busy.value = true;

    try {
      const result = await releaseDeviceControl(target);
      if (result.ok) {
        control.value = result.control;
        applySnapshot(target, result.control, result.enforced);
        leaseLog("info", "control.release", "Released control", target);
      } else if (result.holder) {
        // A rejected release usually means we were never the holder (already taken over); just refresh the snapshot
        control.value = { held: true, mine: false, holder: result.holder, expiresAt: 0, ttlMs: 0 };
        applySnapshot(target, control.value, result.enforced);
      }
    } catch (err) {
      leaseLog("warn", "control.release.failed", "Failed to release control", target, {
        error: err instanceof Error ? err.message : String(err),
      });
    } finally {
      busy.value = false;
    }
  }

  async function refresh() {
    const target = serial.value;
    if (!target) return;

    try {
      const result = await fetchDeviceControl(target);
      if (!result.ok) return;
      commit(result, target);
      if (mine.value) startHeartbeat();
    } catch (err) {
      leaseLog("warn", "control.refresh.failed", "Failed to refresh control status", target, {
        error: err instanceof Error ? err.message : String(err),
      });
    }
  }

  // Timers in background tabs get throttled to over a minute, which can let the 45-second TTL expire first;
  // on returning to the foreground immediately redo "refresh + reclaim" so the UI does not stay on a stale "I am controlling".
  function handleResume() {
    if (typeof document !== "undefined" && document.visibilityState !== "visible") return;
    void enter();
  }

  function handlePageHide() {
    if (mine.value && activeSerial) {
      releaseDeviceControlOnUnload(activeSerial);
      forgetSerial(activeSerial);
    }
  }

  async function enter() {
    const target = serial.value;
    if (!target) return;
    activeSerial = target;
    await refresh();
    // If already held, do not acquire again (switching away and back hits this); otherwise send one acquire
    if (!mine.value) await acquire({ silent: true });
  }

  onMounted(() => {
    void enter();
    if (typeof window !== "undefined") {
      window.addEventListener("pagehide", handlePageHide);
      window.addEventListener("focus", handleResume);
      document.addEventListener("visibilitychange", handleResume);
    }
  });

  watch(serial, async (next, previous) => {
    if (next === previous) return;
    if (previous) {
      stopHeartbeat();
      await release();
      forgetSerial(previous);
    }
    control.value = null;
    error.value = "";
    await enter();
  });

  onBeforeUnmount(() => {
    disposed = true;
    stopHeartbeat();
    if (typeof window !== "undefined") {
      window.removeEventListener("pagehide", handlePageHide);
      window.removeEventListener("focus", handleResume);
      document.removeEventListener("visibilitychange", handleResume);
    }
    void release();
  });

  return { control, mine, blocked, holderLabel, enforced: enforcedFlag, busy, error, acquire, takeOver, release };
}
