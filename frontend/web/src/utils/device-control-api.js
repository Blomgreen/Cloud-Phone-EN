import { requestJson } from "./api.js";

/**
 * HTTP wrapper for device control leases.
 *
 * Backend semantics (see backend/node/src/routes/device-control-routes.js):
 * - GET  /api/devices/:serial/control            read the current snapshot; always 200
 * - POST /api/devices/:serial/control/acquire    acquire; 409 + holder when someone else holds it
 * - POST /api/devices/:serial/control/release    release (409 for a non-holder)
 * - POST /api/devices/:serial/control/heartbeat  renew (409 for a non-holder)
 *
 * Why everything uses allowFailure: 409 is a normal business branch ("someone else is controlling"), not an exception.
 * Letting requestJson throw would discard the holder info, leaving the UI with nothing but "request failed".
 */

const CONTROL_PATH = "/api/devices";

function controlUrl(serial, action = "") {
  const base = `${CONTROL_PATH}/${encodeURIComponent(serial)}/control`;
  return action ? `${base}/${action}` : base;
}

/** Normalize the control snapshot returned by the backend so the UI does not sprinkle `?? false` everywhere. */
export function normalizeControlSnapshot(control) {
  if (!control || typeof control !== "object") {
    return null;
  }

  const holder = control.holder && typeof control.holder === "object" ? control.holder : null;

  return {
    held: Boolean(control.held),
    mine: Boolean(control.mine),
    holder: holder
      ? {
          reference: String(holder.reference ?? ""),
          label: String(holder.label ?? ""),
          acquiredAt: Number(holder.acquiredAt) || 0,
        }
      : null,
    expiresAt: Number(control.expiresAt) || 0,
    ttlMs: Number(control.ttlMs) || 0,
  };
}

function unwrap(payload) {
  if (payload?.success === false) {
    return {
      ok: false,
      code: String(payload.error ?? "control_lease_failed"),
      message: String(payload.message ?? ""),
      holder: payload.holder && typeof payload.holder === "object" ? payload.holder : null,
      enforced: Boolean(payload.enforced),
      control: null,
    };
  }

  return {
    ok: true,
    code: "",
    message: "",
    holder: null,
    enforced: Boolean(payload?.enforced),
    control: normalizeControlSnapshot(payload?.control),
  };
}

export async function fetchDeviceControl(serial, options = {}) {
  const payload = await requestJson(controlUrl(serial), {
    method: "GET",
    signal: options.signal,
    allowFailure: true,
  });

  return unwrap(payload);
}

/**
 * Fetch leases for all occupied devices in one call (for gallery badges).
 * Devices without a lease do not appear in items; callers must treat "missing" as idle.
 */
export async function fetchDeviceControlList(options = {}) {
  const payload = await requestJson("/api/devices/control", {
    method: "GET",
    signal: options.signal,
    allowFailure: true,
  });

  if (payload?.success === false) {
    return { ok: false, code: String(payload.error ?? "control_list_failed"), items: [], enforced: false };
  }

  const items = Array.isArray(payload?.items) ? payload.items : [];

  return {
    ok: true,
    code: "",
    enforced: Boolean(payload?.enforced),
    items: items
      .filter((item) => item && typeof item.serial === "string")
      .map((item) => ({ serial: item.serial, control: normalizeControlSnapshot(item) })),
  };
}

async function postControl(serial, action, body, options = {}) {
  // The body is always an object: an empty body makes fetch skip X-Encrypted-Request,
  // and with no body to read the backend treats it as "no parameters", silently dropping label / force.
  const payload = await requestJson(controlUrl(serial, action), {
    method: "POST",
    body: body ?? {},
    signal: options.signal,
    allowFailure: true,
  });

  return unwrap(payload);
}

export function acquireDeviceControl(serial, { label = "", force = false } = {}) {
  return postControl(serial, "acquire", { label, force: force === true });
}

export function releaseDeviceControl(serial) {
  return postControl(serial, "release", {});
}

export function heartbeatDeviceControl(serial) {
  return postControl(serial, "heartbeat", {});
}

/**
 * Best-effort lease release when the tab closes.
 *
 * Why sendBeacon: during page teardown the async encryption chain of requestJson cannot finish
 * and the browser drops the request. Beacons are not guaranteed to arrive, so this is "best-effort";
 * the real fallback is the backend's 45-second TTL plus heartbeats stopping.
 */
export function releaseDeviceControlOnUnload(serial) {
  if (!serial || typeof navigator === "undefined" || !navigator.sendBeacon) {
    return false;
  }

  try {
    return navigator.sendBeacon(controlUrl(serial, "release"), new Blob([], { type: "application/json" }));
  } catch {
    return false;
  }
}
