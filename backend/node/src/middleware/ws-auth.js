import { SHARE_COOKIE_NAME } from "../config/auth.js";
import { resolveShareToken } from "../services/share-tokens.js";
import { parseCookies } from "../utils/cookies.js";
import { isAllowedOrigin } from "../utils/http.js";
import { getSessionTokenFromCookies, requireApiSession } from "./api-auth.js";

/**
 * Cross-site WebSocket hijacking guard.
 *
 * Browsers always send Origin on a WS handshake, so a missing Origin means a
 * non-browser client (adb bridge, CLI, native app) — those already need
 * network access and carry no ambient cookie from a browsing context.
 * When an Origin is present it must either be the host we are serving or an
 * explicitly configured origin.
 */
export function isAllowedWsOrigin(request) {
  const origin = request.headers.origin;

  if (!origin) {
    return true;
  }

  if (isAllowedOrigin(origin)) {
    return true;
  }

  try {
    const originHost = new URL(origin).hostname;
    const requestHost = String(request.headers.host ?? "").split(":")[0];
    return Boolean(originHost) && originHost === requestHost;
  } catch {
    return false;
  }
}

/**
 * Admin session only (a viewer counts as no session). Semantics unchanged from before: null means "no admin credential".
 * Reuses resolveWebSocketPrincipal so cookie parsing is not written twice.
 *
 * @returns {Promise<{token: string, encryptionKey: Buffer, expiresAt: number} | null>}
 */
export async function verifyWebSocketSession(request) {
  const principal = await resolveWebSocketPrincipal(request);

  return principal?.role === "admin" ? principal.session : null;
}

/**
 * WS handshake identity resolution: admin session first, then the read-only share token (viewer).
 *
 * Why admin wins: the same browser may hold both an admin session and a share cookie (a developer clicked someone else's share link);
 * the higher-privileged identity is used, matching the HTTP-side order in app.js.
 *
 * The order also prevents a silent downgrade to viewer when "a session exists but has expired":
 * the share token is only tried after requireApiSession returns null.
 *
 * @param {import("node:http").IncomingMessage} request
 * @returns {Promise<null | {role: "admin", sessionToken: string, session: object}
 *                        | {role: "viewer", sessionToken: null, share: object}>}
 */
export async function resolveWebSocketPrincipal(request) {
  const cookies = parseCookies(request.headers.cookie);
  const session = await requireApiSession(getSessionTokenFromCookies(cookies));

  if (session) {
    return { role: "admin", sessionToken: session.token ?? null, session };
  }

  const share = resolveShareToken(cookies[SHARE_COOKIE_NAME]);

  if (share) {
    return { role: "viewer", sessionToken: null, share };
  }

  return null;
}
