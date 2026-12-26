import crypto from "node:crypto";

/**
 * Device control lease.
 *
 * Why it is needed: when several people open a cast of the same device at once, the server currently forwards every control message
 * to the device — A’s taps fight B’s swipes, and the logs do not show who did what.
 * This gives each device a “current controller” and verifies the holder on operations that require exclusivity.
 *
 * Design trade-offs:
 * - In-memory rather than persisted: a lease is second-scale liveness info; after a process restart everyone simply re-acquires, and
 *   persisting would only add the problem of “leftover leases locking the device after restart”.
 * - TTL + heartbeat: clients renew every 20 seconds; 45 seconds of silence is treated as disconnected and the lease is released,
 *   so a crashed browser does not occupy the device forever.
 * - Forced takeover is admin-only (under the current single-password scheme, any valid session holder); a plain
 *   “acquire” returns 409 with the holder’s identity while the current holder is still heartbeating.
 * - Enforcement is controlled by CLOUD_PHONE_CONTROL_ENFORCE: advisory by default (notice only, nothing blocked); when enabled,
 *   write operations and control messages require the lease.
 */

const LEASE_TTL_MS = 45_000;
const LEASE_SWEEP_INTERVAL_MS = 15_000;
const MAX_LABEL_LENGTH = 48;

/** @type {Map<string, {sessionKey: string, label: string, acquiredAt: number, renewedAt: number, expiresAt: number}>} */
const leases = new Map();

let sweepTimer = null;

export class ControlLeaseError extends Error {
  constructor(code, statusCode, holder) {
    super(code);
    this.name = "ControlLeaseError";
    this.code = code;
    this.statusCode = statusCode;
    this.holder = holder ?? null;
  }
}

/**
 * The session token itself is never logged or echoed: only the first 12 hex chars of its hash are used as the “same person” key.
 */
export function sessionKeyOf(sessionToken) {
  if (!sessionToken) {
    return "";
  }

  return crypto.createHash("sha256").update(String(sessionToken)).digest("hex").slice(0, 12);
}

export function normalizeLabel(label) {
  const text = String(label ?? "").trim();

  if (!text) {
    return "anonymous";
  }

  return text.slice(0, MAX_LABEL_LENGTH);
}

function isExpired(lease, now = Date.now()) {
  return !lease || lease.expiresAt <= now;
}

function toSnapshot(lease, sessionKey) {
  if (!lease) {
    return { held: false, mine: false, holder: null, expiresAt: null };
  }

  return {
    held: true,
    mine: Boolean(sessionKey) && lease.sessionKey === sessionKey,
    holder: { reference: lease.sessionKey, label: lease.label, acquiredAt: lease.acquiredAt },
    expiresAt: lease.expiresAt,
    ttlMs: LEASE_TTL_MS,
  };
}

export function getControlLease(serial, sessionKey = "") {
  const lease = leases.get(String(serial));

  if (isExpired(lease)) {
    if (lease) {
      leases.delete(String(serial));
    }
    return toSnapshot(null, sessionKey);
  }

  return toSnapshot(lease, sessionKey);
}

export function listControlLeases(now = Date.now()) {
  const result = [];

  for (const [serial, lease] of leases) {
    if (lease.expiresAt <= now) {
      leases.delete(serial);
      continue;
    }

    result.push({ serial, ...toSnapshot(lease, "") });
  }

  return result;
}

/**
 * @param {string} serial
 * @param {string} sessionKey
 * @param {{label?: string, force?: boolean}} options force should only come from a confirmed admin session
 */
export function acquireControlLease(serial, sessionKey, options = {}) {
  const key = String(serial);
  const now = Date.now();
  const current = leases.get(key);

  if (!isExpired(current) && current.sessionKey !== sessionKey) {
    if (!options.force) {
      throw new ControlLeaseError("control_lease_held", 409, toSnapshot(current, sessionKey).holder);
    }

    // Takeover: keep the new holder’s info but record the previous holder in the snapshot so the frontend can explain it
    leases.set(key, {
      sessionKey,
      label: normalizeLabel(options.label),
      acquiredAt: now,
      renewedAt: now,
      expiresAt: now + LEASE_TTL_MS,
      previousHolder: current.label,
    });

    return getControlLease(key, sessionKey);
  }

  if (!isExpired(current) && current.sessionKey === sessionKey) {
    current.renewedAt = now;
    current.expiresAt = now + LEASE_TTL_MS;

    if (options.label) {
      current.label = normalizeLabel(options.label);
    }

    return getControlLease(key, sessionKey);
  }

  leases.set(key, {
    sessionKey,
    label: normalizeLabel(options.label),
    acquiredAt: now,
    renewedAt: now,
    expiresAt: now + LEASE_TTL_MS,
  });

  return getControlLease(key, sessionKey);
}

export function renewControlLease(serial, sessionKey) {
  const lease = leases.get(String(serial));

  if (isExpired(lease)) {
    leases.delete(String(serial));
    throw new ControlLeaseError("control_lease_missing", 409, null);
  }

  if (lease.sessionKey !== sessionKey) {
    throw new ControlLeaseError("control_lease_held", 409, toSnapshot(lease, sessionKey).holder);
  }

  lease.renewedAt = Date.now();
  lease.expiresAt = lease.renewedAt + LEASE_TTL_MS;

  return toSnapshot(lease, sessionKey);
}

export function releaseControlLease(serial, sessionKey, options = {}) {
  const key = String(serial);
  const lease = leases.get(key);

  if (!lease) {
    return { released: false };
  }

  if (lease.sessionKey !== sessionKey && !options.force) {
    throw new ControlLeaseError("control_lease_held", 409, toSnapshot(lease, sessionKey).holder);
  }

  leases.delete(key);

  return { released: true };
}

/**
 * Entry point for write operations: not blocked in advisory mode; the lease is required in strict mode.
 */
export function isControlEnforced() {
  const value = String(process.env.CLOUD_PHONE_CONTROL_ENFORCE ?? "").trim().toLowerCase();
  return value === "1" || value === "true" || value === "strict";
}

/**
 * @param {string} serial
 * @param {string} sessionToken
 * @param {{action?: string}} options
 */
export function assertControlPermission(serial, sessionToken, options = {}) {
  const snapshot = getControlLease(serial, sessionKeyOf(sessionToken));

  if (snapshot.mine) {
    return snapshot;
  }

  if (!isControlEnforced()) {
    return snapshot;
  }

  if (!snapshot.held) {
    throw new ControlLeaseError("control_lease_required", 409, null);
  }

  throw new ControlLeaseError("control_lease_held", 409, snapshot.holder);
}

export function startControlLeaseSweeper() {
  if (sweepTimer) {
    return;
  }

  sweepTimer = setInterval(() => {
    const now = Date.now();

    for (const [serial, lease] of leases) {
      if (lease.expiresAt <= now) {
        leases.delete(serial);
      }
    }
  }, LEASE_SWEEP_INTERVAL_MS);

  // The timer should not keep the process alive
  sweepTimer.unref?.();
}

export function stopControlLeaseSweeper() {
  if (!sweepTimer) {
    return;
  }

  clearInterval(sweepTimer);
  sweepTimer = null;
}

export const CONTROL_LEASE_TTL_MS = LEASE_TTL_MS;
