/**
 * HTTP instrumentation and the /metrics endpoint.
 *
 * Why route labels are templated: every Prometheus label combination is an independent time series. Paths like
 * /api/devices/<serial>/cast/start would blow up the series count with just a few devices (and leak serials into the
 * monitoring system). Here a "resource whitelist + parameter folding" normalizes them to /api/devices/:serial/cast/start,
 * folding unknown segments into :param; the registry additionally enforces a hard cap of 500 series per metric.
 */

import { timingSafeEqual } from "node:crypto";

import { httpRequestDurationSeconds, httpRequestsTotal } from "./definitions.js";
import { renderMetrics } from "./registry.js";

const KNOWN_METHODS = new Set(["GET", "HEAD", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"]);

/** Resource names that really exist in the backend (from routes/*.js path definitions); only these words appear verbatim in labels. */
const DEVICE_RESOURCES = new Set([
  "cast",
  "apps",
  "files",
  "screenshot",
  "control",
  "terminal",
  "icon-helper",
  "quick-settings",
  "notifications",
  "connect",
  "disconnect",
  "pair-code",
  "pair-qr",
  "qr-session",
]);

/** Action/sub-resource names after a resource; segments not in the table (package names, file paths) are always folded. */
const ACTION_WORDS = new Set([
  "start",
  "stop",
  "status",
  "ws",
  "control",
  "install",
  "download",
  "upload",
  "state",
  "running",
  "force-stop",
  "orientation",
  "apk",
  "ensure",
  "extract",
  "list",
  "login",
  "logout",
  "session",
  "change-password",
  "redeem",
  "diagnostics",
  "networks",
  "capabilities",
  "sessions",
  "preferences",
  "pipeline",
  "prepare",
  "discover",
]);

const API_PREFIXES = new Set([
  "auth",
  "devices",
  "share",
  "host",
  "logs",
  "public",
  "scrcpy",
  "local-persistence",
  // Two-segment endpoints: /api/ping and /api/access are complete paths themselves
  "ping",
  "access",
]);

function templateDeviceRest(rest) {
  if (rest.length === 0) {
    return "";
  }

  const [resource, ...tail] = rest;

  if (!DEVICE_RESOURCES.has(resource)) {
    return "/other";
  }

  if (tail.length === 0) {
    return `/${resource}`;
  }

  const folded = tail.map((segment) => (ACTION_WORDS.has(segment) ? segment : ":param"));
  return `/${resource}/${folded.join("/")}`;
}

/** Normalize a request path into a templated route so label cardinality stays controlled. */
export function templateRoute(pathname) {
  if (pathname === "/" || pathname === "/index.html") {
    return "/";
  }

  if (pathname === "/metrics" || pathname === "/health") {
    return pathname;
  }

  const segments = pathname.split("/").filter(Boolean);

  if (segments[0] !== "api") {
    // The backend serves no static assets: non-/api requests are either misrouted frontend proxy hits or scanners
    return "/other";
  }

  if (segments[1] === "devices") {
    if (segments.length === 2) {
      return "/api/devices";
    }

    return `/api/devices/:serial${templateDeviceRest(segments.slice(3))}`;
  }

  if (!API_PREFIXES.has(segments[1])) {
    return "/api/other";
  }

  if (segments.length === 2) {
    return `/api/${segments[1]}`;
  }

  const action = ACTION_WORDS.has(segments[2]) ? segments[2] : ":param";
  return `/api/${segments[1]}/${action}`;
}

function normalizeMethod(method) {
  const upper = String(method ?? "").toUpperCase();
  return KNOWN_METHODS.has(upper) ? upper : "OTHER";
}

/**
 * Request-entry instrumentation: only finish/close listeners are attached; no response logic is changed.
 * close fires before finish when the client disconnects early, so records are de-duplicated to avoid counting one request twice.
 */
export function trackHttpRequest(req, res) {
  const startedAt = process.hrtime.bigint();
  const pathname = String(req.url ?? "/").split("?")[0] || "/";
  let recorded = false;

  const record = () => {
    if (recorded) {
      return;
    }
    recorded = true;

    const seconds = Number(process.hrtime.bigint() - startedAt) / 1e9;
    // 499 is not a standard HTTP code; it is nginx's "client closed request" convention, kept distinct from real status codes
    const status = res.headersSent ? String(res.statusCode) : "499";
    const labels = { method: normalizeMethod(req.method), route: templateRoute(pathname), status };

    httpRequestsTotal.inc(labels);
    httpRequestDurationSeconds.observe(labels, seconds);
  };

  res.once("finish", record);
  res.once("close", record);
}

const LOOPBACK_ADDRESSES = new Set(["127.0.0.1", "::1", "::ffff:127.0.0.1"]);

function isLoopbackRequest(req) {
  const address = String(req.socket?.remoteAddress ?? "");
  if (LOOPBACK_ADDRESSES.has(address)) {
    return true;
  }
  // The whole 127/8 block is loopback; containers / reverse proxies sometimes report 127.0.0.x
  const mapped = address.startsWith("::ffff:") ? address.slice("::ffff:".length) : address;
  return mapped.startsWith("127.");
}

/**
 * METRICS_TOKEN is read at request time: tools/env-loader.js only loads .env into process.env after config/env.js is
 * imported, so reading at module load time would see undefined.
 */
function configuredMetricsToken() {
  return String(process.env.METRICS_TOKEN ?? "").trim();
}

function hasValidMetricsToken(req) {
  const expected = configuredMetricsToken();

  if (!expected) {
    return false;
  }

  const header = String(req.headers.authorization ?? "");
  const prefix = "Bearer ";

  if (!header.startsWith(prefix)) {
    return false;
  }

  const provided = header.slice(prefix.length).trim();
  const expectedBuffer = Buffer.from(expected, "utf8");
  const providedBuffer = Buffer.from(provided, "utf8");

  // Different lengths fail immediately; equal lengths use a fixed-length comparison so an early byte-wise return does not leak prefix information
  if (expectedBuffer.length !== providedBuffer.length) {
    return false;
  }

  return timingSafeEqual(expectedBuffer, providedBuffer);
}

/**
 * When metrics are allowed, write the response directly and return true; otherwise return false so the caller falls through
 * to the normal 404.
 *
 * Why not write the 404 here: this service answers unknown paths with an encrypted envelope (sendProtectedJson);
 * a plaintext 404 here would let an attacker infer "/metrics exists but is unauthorized" from response differences.
 */
export function serveMetricsIfAuthorized(req, res) {
  // Once METRICS_TOKEN is configured it is always verified (including loopback): otherwise "wrong token still gets 200" would only
  // hold on loopback and the semantics would drift with the source address, making it hard for operators to tell whether their
  // token actually takes effect. With no token configured, fall back to the default policy: trust loopback only; treat everything else as nonexistent.
  const authorized = configuredMetricsToken() ? hasValidMetricsToken(req) : isLoopbackRequest(req);

  if (!authorized) {
    return false;
  }

  const body = renderMetrics();

  res.writeHead(200, {
    // version=0.0.4 is the negotiated Prometheus text-format version; scrapers parse accordingly
    "Content-Type": "text/plain; version=0.0.4; charset=utf-8",
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
  });
  res.end(body);

  return true;
}
