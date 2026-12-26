import crypto from "node:crypto";

/**
 * Read-only share links (viewer role).
 *
 * Authentication today is “one password = all permissions”: to let a colleague watch one device’s screen,
 * the admin password must be handed out, which also grants install/uninstall/terminal.
 *
 * This introduces a second credential: an admin-generated share token that grants the viewer role —
 * read only (device list, screenshots, cast video, logs), no control, no writes.
 *
 * Design trade-offs:
 * - Only the hash is stored: once a share link is generated the server keeps just the sha256, so leaking the database does not leak the token;
 * - In-memory: like leases, everything expires on process restart, avoiding “share links left over from before a restart still working”;
 * - No user system needed: a viewer is not an account, just “a time-limited access card”, compatible with the single-password scheme.
 */

const DEFAULT_TTL_MINUTES = 24 * 60;
const MAX_TTL_MINUTES = 30 * 24 * 60;
const MAX_LABEL_LENGTH = 40;

/** @type {Map<string, {id: string, label: string, createdAt: number, expiresAt: number, lastUsedAt: number}>} */
const shares = new Map();

export class ShareTokenError extends Error {
  constructor(code, statusCode) {
    super(code);
    this.name = "ShareTokenError";
    this.code = code;
    this.statusCode = statusCode;
  }
}

export function hashShareToken(token) {
  return crypto.createHash("sha256").update(String(token ?? "")).digest("hex");
}

function normalizeTtl(minutes) {
  const value = Number(minutes);

  if (!Number.isFinite(value) || value <= 0) {
    return DEFAULT_TTL_MINUTES;
  }

  return Math.min(Math.round(value), MAX_TTL_MINUTES);
}

export function createShareToken(options = {}) {
  const token = crypto.randomBytes(24).toString("base64url");
  const now = Date.now();
  const ttlMinutes = normalizeTtl(options.ttlMinutes);
  const record = {
    id: crypto.randomBytes(6).toString("hex"),
    label: String(options.label ?? "").trim().slice(0, MAX_LABEL_LENGTH) || "Read-only share",
    createdAt: now,
    expiresAt: now + ttlMinutes * 60_000,
    lastUsedAt: 0,
    createdBy: String(options.createdBy ?? "").slice(0, 12),
  };

  shares.set(hashShareToken(token), record);

  // The plaintext token is returned once at creation and can never be retrieved again
  return { token, share: toPublicShare(record) };
}

function toPublicShare(record) {
  if (!record) {
    return null;
  }

  return {
    id: record.id,
    label: record.label,
    createdAt: record.createdAt,
    expiresAt: record.expiresAt,
    lastUsedAt: record.lastUsedAt || null,
    createdBy: record.createdBy || null,
  };
}

export function listShareTokens(now = Date.now()) {
  const result = [];

  for (const [hash, record] of shares) {
    if (record.expiresAt <= now) {
      shares.delete(hash);
      continue;
    }

    result.push(toPublicShare(record));
  }

  return result.sort((a, b) => b.createdAt - a.createdAt);
}

export function revokeShareToken(id) {
  for (const [hash, record] of shares) {
    if (record.id === id) {
      shares.delete(hash);
      return true;
    }
  }

  return false;
}

/** Validate a share token; expired ones are cleaned up along the way. Returns the public view (no hash). */
export function resolveShareToken(token) {
  if (!token) {
    return null;
  }

  const hash = hashShareToken(token);
  const record = shares.get(hash);

  if (!record) {
    return null;
  }

  if (record.expiresAt <= Date.now()) {
    shares.delete(hash);
    return null;
  }

  record.lastUsedAt = Date.now();

  return toPublicShare(record);
}

export function clearAllShareTokens() {
  shares.clear();
}

export const SHARE_TTL_DEFAULT_MINUTES = DEFAULT_TTL_MINUTES;
export const SHARE_TTL_MAX_MINUTES = MAX_TTL_MINUTES;
