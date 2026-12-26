import { requestJson } from "./api.js";

/**
 * Read-only share (viewer) API endpoints.
 *
 * Why a separate module: these endpoints and the "admin session" are two credential sets —
 * managing share links requires an admin session (a viewer gets 403), while /api/access is exactly
 * the browser's only entry point for "what role am I right now", and it is called differently
 * (it must be called with skipAuthExpire; being signed out is a normal case, not an expired session).
 */

/** Validity options (hours): fixed tiers, so users cannot enter an unexpectedly long window like "30 days". */
export const SHARE_TTL_HOURS = [1, 8, 24, 72];

/**
 * A share link = the backend landing page URL; the backend sets an HttpOnly cookie on visit and 302s back to the console.
 * It uses the current origin rather than the backend address: the frontend dev server already proxies /api,
 * so copied links always match the address the user is visiting (LAN IP / reverse-proxy domain both work).
 */
export function buildShareLink(token) {
  const value = String(token ?? "");

  if (!value) {
    return "";
  }

  return `${window.location.origin}/api/share/redeem?token=${encodeURIComponent(value)}`;
}

/** Create a share link; the plain token appears only here once, so callers must show it to the user immediately. */
export async function createShareLink({ label, ttlMinutes } = {}) {
  const result = await requestJson("/api/share", {
    method: "POST",
    body: {
      label: String(label ?? "").trim(),
      ttlMinutes: Number(ttlMinutes) || 0,
    },
  });

  return {
    token: result.token,
    share: result.share ?? null,
    link: buildShareLink(result.token),
  };
}

/**
 * List share links. allowFailure + skipAuthExpire: signed-out or viewer both get
 * a non-2xx, which means "no permission" rather than "session expired" and must not trigger the global logout flow.
 */
export async function fetchShareLinks() {
  const result = await requestJson("/api/share", {
    method: "GET",
    allowFailure: true,
    skipAuthExpire: true,
  });

  if (!result?.success) {
    return {
      denied: true,
      items: [],
      defaultTtlMinutes: null,
      maxTtlMinutes: null,
      message: String(result?.message ?? ""),
    };
  }

  return {
    denied: false,
    items: Array.isArray(result.items) ? result.items : [],
    defaultTtlMinutes: result.defaultTtlMinutes ?? null,
    maxTtlMinutes: result.maxTtlMinutes ?? null,
    message: "",
  };
}

/** Revoke: backend success=false means it no longer exists (expired ones get cleaned up along the way); pass it through as-is. */
export async function revokeShareLink(id) {
  const result = await requestJson(`/api/share/${encodeURIComponent(String(id ?? ""))}`, {
    method: "DELETE",
    allowFailure: true,
    skipAuthExpire: true,
  });

  return {
    ok: Boolean(result?.success),
    message: String(result?.message ?? ""),
  };
}

/**
 * Query the access role for the current browser credentials.
 * 401 = anonymous (should sign in), 200 with role=viewer = read-only share, 200 with role=admin = admin.
 */
export async function fetchAccessRole() {
  const result = await requestJson("/api/access", {
    method: "GET",
    allowFailure: true,
    skipAuthExpire: true,
  });

  const role =
    result?.role === "viewer" ? "viewer" : result?.role === "admin" ? "admin" : "unknown";

  // Only viewer is read-only; anonymous (unknown) is not read-only but "not signed in yet", handled by the login flow
  return {
    role,
    readOnly: role === "viewer",
  };
}
