/**
 * The metric definitions this project actually collects live here.
 *
 * Label values must come from "small enumerable sets": method, templated route, status code, failure reason, connection kind.
 * Device serials, package names, sessionKeys and tokens never become labels — they are high-cardinality and privacy-sensitive;
 * drill down per device in the logs, not in metrics.
 */

import { defineCollectedGauge, defineCounter, defineGauge, defineHistogram } from "./registry.js";
import { listCastSessions } from "../services/scrcpy-cast/session-store.js";

/** Total requests: route is a templated path (e.g. /api/devices/:serial/cast/start). */
export const httpRequestsTotal = defineCounter(
  "cloud_phone_http_requests_total",
  "Total HTTP requests; route is a templated path (device serial excluded)",
);

/** Duration histogram: buckets span from "fast local adb returns" to "device operation timeouts". */
export const httpRequestDurationSeconds = defineHistogram(
  "cloud_phone_http_request_duration_seconds",
  "HTTP request duration (seconds)",
  [0.005, 0.01, 0.05, 0.1, 0.5, 1, 5],
);

/** WS connection count: kind=video/control/terminal; per-channel breakdown shows which stream type is saturated. */
export const wsConnections = defineGauge(
  "cloud_phone_ws_connections",
  "Currently active WebSocket connections (kind=video/control/terminal)",
);

/** Login failures: reason separates "wrong password" from "throttled"; a high throttled count means someone is brute-forcing. */
export const loginFailuresTotal = defineCounter(
  "cloud_phone_login_failures_total",
  "Login failures (reason=bad_password/ip_lockout/global_lockout)",
);

/**
 * The harmony / ios session stores are keyed by serial with no enumeration, so they cannot be summed at scrape time;
 * these sessions are incremented/decremented by the routes on session start/end. android(scrcpy) reads the session store truth.
 */
let nonScrcpyCastSessions = 0;

/** @param {number} delta +1 on start, -1 on end */
export function noteNonScrcpyCastSession(delta) {
  nonScrcpyCastSessions = Math.max(0, nonScrcpyCastSessions + delta);
}

export const castSessions = defineCollectedGauge(
  "cloud_phone_cast_sessions",
  "Currently active cast sessions (android read from the session store at scrape time; harmony/ios tracked by the routes)",
  () => listCastSessions().length + nonScrcpyCastSessions,
);
