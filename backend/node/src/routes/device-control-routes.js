import { APP_VERSION } from "../config/version.js";
import {
  ControlLeaseError,
  acquireControlLease,
  getControlLease,
  isControlEnforced,
  listControlLeases,
  releaseControlLease,
  renewControlLease,
  sessionKeyOf,
} from "../services/device-control-lease.js";
import { readProtectedJsonBody, sendProtectedJson } from "../utils/protected-http.js";

const CONTROL_PATH = /^\/api\/devices\/([^/]+)\/control(?:\/(acquire|release|heartbeat))?$/;

function sendLeaseError(res, error) {
  const status = error instanceof ControlLeaseError ? error.statusCode : 400;

  sendProtectedJson(res, status, {
    success: false,
    version: APP_VERSION,
    error: error?.code ?? "control_lease_failed",
    message:
      status === 409
        ? "The device is controlled by another session; request control or retry later."
        : "Control operation failed.",
    holder: error?.holder ?? null,
    enforced: isControlEnforced(),
  });
}

function sendLease(res, status, control) {
  sendProtectedJson(res, status, {
    success: true,
    version: APP_VERSION,
    control,
    enforced: isControlEnforced(),
  });
}

/**
 * Device control lease API.
 * @returns {Promise<boolean>} true when handled
 */
export async function handleDeviceControlRoute(req, res, method, pathname, sessionToken) {
  // The gallery needs the occupancy of all devices in one call. Without this endpoint the frontend can only probe per serial
  // (24 devices means 24 requests), which turns into a polling storm as the fleet grows.
  if (method === "GET" && pathname === "/api/devices/control") {
    const sessionKey = sessionKeyOf(sessionToken);
    const items = listControlLeases().map((item) => ({
      serial: item.serial,
      ...getControlLease(item.serial, sessionKey),
    }));

    sendProtectedJson(res, 200, {
      success: true,
      version: APP_VERSION,
      items,
      enforced: isControlEnforced(),
    });
    return true;
  }

  const match = pathname.match(CONTROL_PATH);

  if (!match) {
    return false;
  }

  const serial = decodeURIComponent(match[1]);
  const action = match[2] ?? "";
  const sessionKey = sessionKeyOf(sessionToken);

  try {
    if (method === "GET" && !action) {
      sendLease(res, 200, getControlLease(serial, sessionKey));
      return true;
    }

    if (method === "POST" && action === "acquire") {
      // body is optional: older clients may POST an empty body
      let body = {};

      if (Number(req.headers["content-length"] ?? 0) > 0) {
        body = (await readProtectedJsonBody(req, res)) ?? {};
      }

      const control = acquireControlLease(serial, sessionKey, {
        label: body.label,
        force: body.force === true,
      });

      sendLease(res, 200, control);
      return true;
    }

    if (method === "POST" && action === "release") {
      releaseControlLease(serial, sessionKey, { force: false });
      sendLease(res, 200, getControlLease(serial, sessionKey));
      return true;
    }

    if (method === "POST" && action === "heartbeat") {
      sendLease(res, 200, renewControlLease(serial, sessionKey));
      return true;
    }
  } catch (error) {
    if (res.writableEnded) {
      return true;
    }

    if (error instanceof ControlLeaseError) {
      sendLeaseError(res, error);
      return true;
    }

    // A body-read failure (e.g. a broken encrypted envelope) must still produce a readable error, not a silent 500
    console.warn("[control-lease] Request handling failed: ", error?.message ?? error);
    sendProtectedJson(res, 400, {
      success: false,
      version: APP_VERSION,
      error: error?.code ?? "control_lease_bad_request",
      message: error instanceof Error ? error.message : "Invalid request.",
    });
    return true;
  }

  sendProtectedJson(res, 405, {
    success: false,
    version: APP_VERSION,
    error: "method_not_allowed",
  });
  return true;
}
