import http from "node:http";

import { APP_VERSION } from "./config/version.js";
import { captureDeviceScreenshot } from "./services/device-screenshot.js";
import { resolveDevicePlatform } from "./services/device-platform-registry.js";
import { captureHarmonyScreenshot } from "./services/harmony-device.js";
import { captureIosScreenshot } from "./services/ios/ios-device.js";
import { listAllDevices } from "./services/device-list-service.js";
import { handleAuthRoute } from "./routes/auth-routes.js";
import { handleShareRoute } from "./routes/share-routes.js";
import { handleDeviceCastRoute } from "./routes/device-cast-routes.js";
import { handleDeviceControlRoute } from "./routes/device-control-routes.js";
import { handleDeviceConnectRoute } from "./routes/device-connect-routes.js";
import { handleDeviceRoute } from "./routes/device-routes.js";
import { handleHostRoute } from "./routes/host-routes.js";
import { handleIosDeviceRoute } from "./routes/ios-device-routes.js";
import { handleIosWdaPipelineRoute } from "./routes/ios-wda-pipeline-routes.js";
import { handleLocalPersistenceRoute } from "./routes/local-persistence-routes.js";
import { handleScrcpyRoute } from "./routes/scrcpy-routes.js";
import { handleScrcpyServerRoute } from "./routes/scrcpy-server-routes.js";
import { SHARE_COOKIE_NAME } from "./config/auth.js";
import {
  getSessionTokenFromCookies,
  isPublicApiPath,
  requireApiSession,
} from "./middleware/api-auth.js";
import { serveMetricsIfAuthorized, trackHttpRequest } from "./metrics/http.js";
import { resolveShareToken } from "./services/share-tokens.js";
import { isSecureRequest } from "./utils/request-https.js";
import { parseCookies } from "./utils/cookies.js";
import { applyCors, rejectOversizedRequest, sendEmpty } from "./utils/http.js";
import {
  attachResponseEncryption,
  getLoginWireKey,
  sendLoginWireProtectedJson,
  sendProtectedBuffer,
  sendProtectedJson,
} from "./utils/protected-http.js";

/**
 * Endpoints a viewer (read-only share) may touch: reads only, and share/auth management is excluded,
 * otherwise the credential for "just watching the screen" could renew itself or change the password.
 */
/** The share cookie and the admin session cookie share origin and Path, but its scope is read-only: see isViewerAllowed. */
function buildShareCookie(token, maxAgeSeconds, secure) {
  const parts = [
    `${SHARE_COOKIE_NAME}=${encodeURIComponent(token)}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    `Max-Age=${Math.max(0, maxAgeSeconds)}`,
  ];

  if (secure) {
    parts.push("Secure");
  }

  return parts.join("; ");
}

/**
 * The only write a viewer may perform is "start/stop one's own cast viewing":
 * without start there is no picture to watch, and without stop the session is never released; neither changes device state (no input injection).
 */
const VIEWER_ALLOWED_WRITE = [
  { method: "POST", pattern: /^\/api\/devices\/[^/]+\/cast\/start$/ },
  { method: "DELETE", pattern: /^\/api\/devices\/[^/]+\/cast\/stop$/ },
];

function isViewerAllowed(pathname, method) {
  if (pathname.startsWith("/api/share") || pathname.startsWith("/api/auth")) {
    return false;
  }

  if (method === "GET" || method === "HEAD") {
    return true;
  }

  return VIEWER_ALLOWED_WRITE.some(
    (rule) => rule.method === method && rule.pattern.test(pathname),
  );
}

function sendUnauthorized(res) {
  sendLoginWireProtectedJson(res, 401, {
    success: false,
    version: APP_VERSION,
    error: "unauthorized",
    message: "Valid session required. Sign in first.",
  });
}

/**
 * The request handler is exported separately: HTTP and HTTPS (BACKEND_TLS=1) share the same logic,
 * avoiding a duplicated route dispatch just for TLS.
 */
export function createRequestHandler() {
  return async (req, res) => {
    const { method, url } = req;
    trackHttpRequest(req, res);
    const requestUrl = new URL(url ?? "/", "http://127.0.0.1");
    const { pathname } = requestUrl;
    const cookies = parseCookies(req.headers.cookie);
    const sessionToken = getSessionTokenFromCookies(cookies);

    applyCors(req, res);

    // Reject on the declared length before any handler buffers the body.
    if (rejectOversizedRequest(req, res, pathname)) {
      return;
    }

    if (method === "OPTIONS") {
      sendEmpty(res, 204);
      return;
    }

    // /metrics has its own access control (loopback only by default; remote needs Bearer METRICS_TOKEN). When unauthorized it returns false
    // and falls through to the generic 404 at the bottom, so response differences do not reveal that the endpoint exists.
    if (method === "GET" && pathname === "/metrics" && serveMetricsIfAuthorized(req, res)) {
      return;
    }

    let accessRole = "admin";
    // Audit identity: admin sessions and share guests must be distinguishable. The actor column in logs is decided server-side and
    // never taken from the client (otherwise "who did it" in the logs could be forged).
    let accessActor = "admin";

    if (pathname.startsWith("/api/") && !isPublicApiPath(pathname, method)) {
      const session = await requireApiSession(sessionToken);

      if (session) {
        attachResponseEncryption(res, session.encryptionKey);
      } else {
        // Without an admin session, try the read-only share token: a viewer may only read; writes always get 403
        const share = resolveShareToken(cookies[SHARE_COOKIE_NAME]);

        if (!share) {
          sendUnauthorized(res);
          return;
        }

        if (!isViewerAllowed(pathname, method)) {
          sendProtectedJson(res, 403, {
            success: false,
            version: APP_VERSION,
            error: "viewer_forbidden",
            message: "Read-only share access; this operation is not allowed.",
            role: "viewer",
          });
          return;
        }

        // Viewers must also decrypt/encrypt envelopes: with no session key, the login-wire key is used uniformly.
        // This is obfuscation only (the constant is public); real confidentiality comes from TLS and the read-only grant.
        attachResponseEncryption(res, getLoginWireKey());
        accessRole = "viewer";
        accessActor = share.label ? `viewer:${share.label}` : "viewer";
      }
    }

    // Share-link landing page: exchange ?token= for an HttpOnly cookie, then redirect back to the console.
    // Placed before the auth gate because the share link is itself the credential; kept outside /api/public to avoid
    // confusion with isPublicApiPath semantics.
    if (method === "GET" && pathname === "/api/share/redeem") {
      const token = requestUrl.searchParams.get("token") ?? "";
      const share = resolveShareToken(token);

      if (!share) {
        res.writeHead(302, { Location: "/?share=invalid" });
        res.end();
        return;
      }

      const maxAge = Math.max(0, Math.floor((share.expiresAt - Date.now()) / 1000));
      res.writeHead(302, {
        Location: "/?share=1",
        "Set-Cookie": buildShareCookie(token, maxAge, isSecureRequest(req)),
      });
      res.end();
      return;
    }

    if (method === "GET" && pathname === "/api/access") {
      sendProtectedJson(res, 200, {
        success: true,
        version: APP_VERSION,
        role: accessRole,
        readOnly: accessRole === "viewer",
      });
      return;
    }

    if (await handleShareRoute(req, res, method, pathname)) {
      return;
    }

    if (handleHostRoute(req, res, method, pathname)) {
      return;
    }

    if (await handleAuthRoute(req, res, method, pathname, sessionToken)) {
      return;
    }

    if (await handleLocalPersistenceRoute(req, res, method, pathname, requestUrl, accessActor)) {
      return;
    }

    if (method === "GET" && pathname === "/api/devices") {
      try {
        const { adbPath, hdcPath, devices, total, host } = await listAllDevices();
        sendProtectedJson(res, 200, {
          success: true,
          version: APP_VERSION,
          adbPath,
          hdcPath,
          host,
          total,
          devices,
        });
      } catch (error) {
        sendProtectedJson(res, 500, {
          success: false,
          version: APP_VERSION,
          error: "devices_list_failed",
          message: error instanceof Error ? error.message : "Unknown error",
        });
      }
      return;
    }

    if (await handleDeviceConnectRoute(req, res, method, pathname)) {
      return;
    }

    if (await handleIosWdaPipelineRoute(req, res, method, pathname)) {
      return;
    }

    if (await handleIosDeviceRoute(req, res, method, pathname)) {
      return;
    }

    if (await handleDeviceControlRoute(req, res, method, pathname, sessionToken)) {
      return;
    }

    if (await handleDeviceCastRoute(req, res, method, pathname)) {
      return;
    }

    if (await handleDeviceRoute(req, res, method, pathname, requestUrl)) {
      return;
    }

    if (await handleScrcpyServerRoute(req, res, method, pathname)) {
      return;
    }

    if (await handleScrcpyRoute(req, res, method, pathname)) {
      return;
    }

    const screenshotMatch = pathname.match(/^\/api\/devices\/([^/]+)\/screenshot$/);
    if (method === "GET" && screenshotMatch) {
      const serial = decodeURIComponent(screenshotMatch[1]);
      try {
        const platform = await resolveDevicePlatform(serial);
        const screenshot =
          platform === "ios"
            ? await captureIosScreenshot(serial)
            : platform === "harmony"
              ? await captureHarmonyScreenshot(serial)
              : await captureDeviceScreenshot(serial);
        const mime = platform === "harmony" ? "image/jpeg" : "image/png";
        sendProtectedBuffer(res, 200, screenshot, mime);
      } catch (error) {
        const code = error?.code ?? "screenshot_failed";
        const transient = code === "device_offline" || code === "adb_connection_closed";
        if (!res.writableEnded) {
          sendProtectedJson(res, transient ? 503 : 500, {
            success: false,
            version: APP_VERSION,
            error: code,
            message: error instanceof Error ? error.message : "Unknown error",
          });
        }
      }
      return;
    }

    sendProtectedJson(res, 404, {
      success: false,
      version: APP_VERSION,
      error: "not_found",
    });
  };
}

export function createApp() {
  return http.createServer(createRequestHandler());
}
