import { APP_VERSION } from "../config/version.js";
import { getSessionTokenFromCookies } from "../middleware/api-auth.js";
import { parseCookies } from "../utils/cookies.js";
import { sendProtectedJson } from "../utils/protected-http.js";
import {
  ControlLeaseError,
  assertControlPermission,
  getControlLease,
  isControlEnforced,
  sessionKeyOf,
} from "./device-control-lease.js";
import { summarizeWsPacket } from "./scrcpy-cast/ws-packet-summary.js";

/**
 * Wiring layer that applies control leases at the entry points that “compete with each other” (T-421).
 *
 * By default in advisory mode (CLOUD_PHONE_CONTROL_ENFORCE off) this module **changes nothing about existing behavior**:
 * HTTP goes through assertControlPermission without throwing, casting does not even patch emit, and the terminal is not blocked.
 * Only strict mode enters the denial branches, so single-user setups are never interrupted by the lease mechanism.
 */

/** Interval between denial notices for non-holders: dragging runs at 60fps, a per-frame notice would become a notice storm. */
const DENY_NOTICE_INTERVAL_MS = 2_000;
/** Custom code beyond the standard WS close codes, letting the frontend show “no control permission” instead of “connection broken”. */
export const CONTROL_DENIED_CLOSE_CODE = 4403;

/**
 * The WebSocket close-frame reason is capped at 123 bytes (RFC 6455 control frames: 125 bytes minus the 2-byte code);
 * exceeding it makes ws throw RangeError and leaves the connection open — even a short message can exceed it.
 * This clamps by bytes without splitting UTF-8 code points.
 *
 * @param {string} text
 * @param {number} [maxBytes]
 */
export function clampCloseReason(text, maxBytes = 123) {
  const full = String(text ?? "");
  const buffer = Buffer.from(full, "utf8");

  if (buffer.length <= maxBytes) {
    return full;
  }

  let end = maxBytes;

  // 110xxxxx / 10xxxxxx are UTF-8 continuation bytes; step back to the code-point start to avoid decoding a replacement character
  while (end > 0 && (buffer[end] & 0xc0) === 0x80) {
    end -= 1;
  }

  return buffer.subarray(0, end).toString("utf8");
}

/**
 * Control types that only affect “this viewer’s own video pipe”: RESET_VIDEO is used when one viewer’s decoding stalls and
 * a key frame is requested, and CHANGE_STREAM_PARAMETERS lets a viewer adjust quality themselves.
 * Blocking them would leave bystanders without even a picture, and they do not contend for device input, so they are allowed through.
 */
const VIEW_ONLY_CONTROL_TYPES = new Set(["RESET_VIDEO", "CHANGE_STREAM_PARAMETERS"]);

/** @param {import("node:http").IncomingMessage} req */
export function getRequestSessionToken(req) {
  return getSessionTokenFromCookies(parseCookies(req?.headers?.cookie));
}

/**
 * Decide whether a frame from the browser is a control frame that “changes device state / contends for input”.
 * Reuses ws-packet-summary’s type parsing instead of maintaining a second scrcpy control-type table.
 */
export function isDeviceControlFrame(data) {
  const summary = summarizeWsPacket(data);

  if (summary.kind !== "control") {
    return false;
  }

  return !VIEW_ONLY_CONTROL_TYPES.has(summary.controlType);
}

function denialMessage(code, serial, holder) {
  if (code === "control_lease_held") {
    const who = holder?.label ? ` (${holder.label})` : "";
    return `Device ${serial} is controlled by another session${who}; request control or retry later.`;
  }

  return `Control has not been assigned for device ${serial}; request control before performing this operation.`;
}

/**
 * Gate for HTTP write routes.
 *
 * @param {import("node:http").IncomingMessage} req
 * @param {import("node:http").ServerResponse} res
 * @param {string} serial
 * @param {string} action Used in logs and the response body, e.g. "app_uninstall"
 * @returns {boolean} true = a 409 denial response was sent; the caller should return immediately
 */
export function denyWriteIfNotController(req, res, serial, action) {
  try {
    assertControlPermission(serial, getRequestSessionToken(req), { action });
    return false;
  } catch (error) {
    // Exceptions other than lease errors must not masquerade as “no permission”; hand them back to the route’s existing catch
    if (!(error instanceof ControlLeaseError)) {
      throw error;
    }

    sendProtectedJson(res, error.statusCode ?? 409, {
      success: false,
      version: APP_VERSION,
      serial,
      action,
      error: error.code,
      message: denialMessage(error.code, serial, error.holder),
      holder: error.holder ?? null,
      enforced: true,
    });

    return true;
  }
}

/**
 * Pre-check before opening a terminal WS shell.
 *
 * A viewer (read-only share) may never open a shell regardless of lease state: a terminal is arbitrary command execution on the device.
 *
 * @param {string} serial
 * @param {string|null} sessionToken
 * @param {{role?: "admin"|"viewer"}} [options]
 * @returns {null | {code: string, message: string, holder: object|null}}
 */
export function describeTerminalDenial(serial, sessionToken, options = {}) {
  if (options.role === "viewer") {
    return {
      code: "viewer_forbidden",
      holder: null,
      message: "Read-only shares cannot use the terminal.",
    };
  }

  if (!isControlEnforced()) {
    return null;
  }

  const snapshot = getControlLease(serial, sessionKeyOf(sessionToken));

  if (snapshot.mine) {
    return null;
  }

  const code = snapshot.held ? "control_lease_held" : "control_lease_required";

  return {
    code,
    holder: snapshot.holder ?? null,
    message: `${denialMessage(code, serial, snapshot.holder)} Terminal open denied.`,
  };
}

/** Denial frame: the viewer and “no lease” denials share one type, distinguished by reason / error. */
function buildDeniedPayload(serial, verdict, deniedFrames) {
  if (verdict.kind === "viewer") {
    return {
      type: "control-denied",
      reason: "viewer",
      serial,
      message: "This is a read-only share; the device cannot be operated.",
      deniedFrames,
    };
  }

  return {
    type: "control-denied",
    serial,
    error: verdict.code,
    message: denialMessage(verdict.code, serial, verdict.holder),
    holder: verdict.holder ?? null,
    deniedFrames,
  };
}

function sendControlDenied(ws, serial, verdict, deniedFrames) {
  if (ws.readyState !== 1) {
    return;
  }

  try {
    ws.send(JSON.stringify(buildDeniedPayload(serial, verdict, deniedFrames)));
  } catch (error) {
    // A failed denial notice must not be silent: the log must retain evidence that “someone acted without permission”
    console.warn("[control-guard] Failed to send control-denied notice: ", error?.message ?? error);
  }
}

/**
 * Generic frame interception implemented at the ws.emit layer.
 *
 * Why patch emit instead of adding a message listener: Node’s EventEmitter has no
 * stopPropagation, and the same cast socket has three message listeners (early first-frame buffering,
 * the ws-scrcpy proxy, and the legacy bridge). Only intercepting at the emit layer guarantees none of the three receives a denied frame.
 *
 * @param {import("ws").WebSocket} ws
 * @param {(data: unknown) => null | {kind: string, code?: string, holder?: object|null}} decide
 * @param {(ws: any, verdict: any, deniedFrames: number) => void} notify
 */
function installEmitGate(ws, decide, notify) {
  const state = { deniedFrames: 0, lastNoticeAt: 0 };
  const originalEmit = ws.emit;

  ws.emit = function emitWithControlGate(event, ...args) {
    if (event !== "message") {
      return originalEmit.call(this, event, ...args);
    }

    const verdict = decide(args[0]);

    if (!verdict) {
      return originalEmit.call(this, event, ...args);
    }

    state.deniedFrames += 1;

    const now = Date.now();

    if (now - state.lastNoticeAt >= DENY_NOTICE_INTERVAL_MS) {
      state.lastNoticeAt = now;
      notify(this, verdict, state.deniedFrames);
    }

    // Drop: return nothing but false, so downstream does not mistake “intercepted” for “forwarded”
    return false;
  };

  return state;
}

/**
 * Control-frame gate for the cast WS.
 *
 * Both denial sources share one pipeline (same rate limiting and notice format):
 * - viewer (read-only share): every control frame is dropped, with no lease check — share credentials never have control;
 * - admin + strict: control frames from non-lease-holders are dropped;
 * - admin + advisory: return null and install no patch, keeping existing behavior byte-for-byte identical.
 *
 * @param {import("ws").WebSocket} ws
 * @param {{serial: string, sessionToken?: string|null, role?: "admin"|"viewer"}} options
 */
export function installCastControlFrameGate(ws, { serial, sessionToken = null, role = "admin" } = {}) {
  if (typeof ws?.emit !== "function") {
    return null;
  }

  const isViewer = role === "viewer";

  if (!isViewer && !isControlEnforced()) {
    return null;
  }

  const sessionKey = sessionKeyOf(sessionToken);

  const decide = isViewer
    ? (data) => (isDeviceControlFrame(data) ? { kind: "viewer" } : null)
    : (data) => {
        const snapshot = getControlLease(serial, sessionKey);

        if (snapshot.mine || !isDeviceControlFrame(data)) {
          return null;
        }

        return {
          kind: "lease",
          code: snapshot.held ? "control_lease_held" : "control_lease_required",
          holder: snapshot.holder ?? null,
        };
      };

  return installEmitGate(ws, decide, (socket, verdict, deniedFrames) =>
    sendControlDenied(socket, serial, verdict, deniedFrames),
  );
}
