import fs from "node:fs";
import http from "node:http";
import https from "node:https";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { applyProjectEnv } from "../../tools/env-loader.js";
import { createSelfSignedTlsOptions } from "./tls-self-signed.mjs";
import { attachApiWebSocketProxy } from "./ws-proxy.mjs";

const currentDirPath = path.dirname(fileURLToPath(import.meta.url));
const distRootPath = path.resolve(currentDirPath, "dist");
const {
  host,
  frontendPort,
  backendOrigin,
  frontendHttps,
  frontendTlsSans,
} = applyProjectEnv();

const contentTypes = {
  ".css": "text/css; charset=utf-8",
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
};

// CSP at the single egress point. Every allowlisted directive maps to real usage; omitting it causes silent degradation:
// 1) media-src blob: and img-src data:/blob: serve casting, recording playback, device screenshots,
//    and QR data URIs; script-src 'wasm-unsafe-eval' is for codec/terminal components that instantiate
//    wasm — removing it causes a white screen or broken features.
// 2) Fonts now use the system stack (T-412, see index.html + main.css --font-sans), so there are no
//    external font requests; style-src / font-src no longer allow external font domains. font-src keeps data:
//    because icons and fallback fonts may still be inlined.
// frame-ancestors 'none' and X-Frame-Options: DENY are both set for old-browser compatibility.
const contentSecurityPolicy = [
  "default-src 'self'",
  "script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "media-src 'self' blob:",
  "connect-src 'self' ws: wss:",
  "font-src 'self' data:",
  "frame-ancestors 'none'",
  "base-uri 'self'",
].join("; ");

// Static and proxied responses share one header table so the two copies cannot drift apart
const securityHeaders = {
  "Content-Security-Policy": contentSecurityPolicy,
  "X-Frame-Options": "DENY",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
  "Permissions-Policy": "camera=(), microphone=(), geolocation=()",
  "Cross-Origin-Opener-Policy": "same-origin",
};

// HSTS is only sent over real https: on the http port it would lock the browser onto a nonexistent https
if (frontendHttps) {
  securityHeaders["Strict-Transport-Security"] = "max-age=31536000";
}

if (!fs.existsSync(distRootPath)) {
  console.error("Missing frontend build output. Run: cd frontend/web && npm run build");
  process.exit(1);
}

const requestListener = async (req, res) => {
  const requestScheme = frontendHttps ? "https" : "http";
  const requestUrl = new URL(req.url ?? "/", `${requestScheme}://127.0.0.1:${frontendPort}`);
  const { pathname } = requestUrl;

  if (pathname.startsWith("/api/")) {
    await proxyToBackend(req, res, requestUrl);
    return;
  }

  await serveStaticFile(pathname, res);
};

const tlsOptions = frontendHttps ? await createSelfSignedTlsOptions(frontendTlsSans) : null;
const server = tlsOptions
  ? https.createServer(tlsOptions, requestListener)
  : http.createServer(requestListener);

server.listen(frontendPort, host, () => {
  const scheme = frontendHttps ? "https" : "http";
  console.log(`Cloud Phone frontend: ${scheme}://127.0.0.1:${frontendPort}`);
  console.log("Serving build from dist/");

  if (frontendHttps) {
    console.log("Self-signed TLS enabled (accept browser warning on first visit).");
    if (frontendTlsSans.length > 0) {
      console.log(`TLS SAN: ${frontendTlsSans.join(", ")}`);
    }
  }

  console.log(`API proxy /api/* -> ${backendOrigin}`);
  console.log("WebSocket proxy /api/* -> backend enabled");
});

attachApiWebSocketProxy(server, {
  backendOrigin,
  frontendPort,
  frontendHttps,
});

async function serveStaticFile(pathname, res) {
  const requestPath = pathname === "/" ? "/index.html" : pathname;

  try {
    const normalizedPath = path.resolve(distRootPath, `.${requestPath}`);

    // Use path.relative for membership: startsWith would also count sibling directories like dist-backup
    // as inside dist, opening a directory-traversal hole
    if (!isInsideDist(normalizedPath)) {
      sendText(res, 403, "Forbidden");
      return;
    }

    let filePath = normalizedPath;

    if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      filePath = path.join(distRootPath, "index.html");
    }

    const extension = path.extname(filePath).toLowerCase();
    res.writeHead(
      200,
      mergeWithSecurityHeaders({
        "Content-Type": contentTypes[extension] ?? "application/octet-stream",
      }),
    );
    res.end(fs.readFileSync(filePath));
  } catch {
    sendText(res, 500, "Internal Server Error");
  }
}

function isInsideDist(candidatePath) {
  const relativePath = path.relative(distRootPath, candidatePath);

  if (!relativePath) {
    // The request equals the dist root itself, which is not a servable file
    return false;
  }

  if (relativePath === ".." || path.isAbsolute(relativePath)) {
    return false;
  }

  return !relativePath.startsWith(`..${path.sep}`);
}

function isLoopbackHost(hostname) {
  return hostname === "127.0.0.1" || hostname === "localhost" || hostname === "::1" || hostname === "[::1]";
}

/**
 * When the backend itself uses TLS (BACKEND_TLS=1), the reverse proxy must switch to an https client.
 * Loopback addresses accept self-signed certificates by default (local link); remote backends are still verified,
 * and loosening that requires explicit BACKEND_TLS_INSECURE=1.
 */
export function buildBackendClientOptions(backendUrl) {
  if (backendUrl.protocol !== "https:") {
    return {};
  }

  const insecure = process.env.BACKEND_TLS_INSECURE === "1" || isLoopbackHost(backendUrl.hostname);
  return { rejectUnauthorized: !insecure };
}

async function proxyToBackend(clientReq, clientRes, requestUrl) {
  const backendUrl = new URL(backendOrigin);
  const backendClient = backendUrl.protocol === "https:" ? https : http;
  const headers = { ...clientReq.headers, host: backendUrl.host };

  // Proxy-added header: the backend uses it to tell whether the frontend is HTTPS and decide on the Cookie Secure flag
  headers["x-forwarded-proto"] = frontendHttps ? "https" : "http";

  const clientAddress = resolveClientAddress(clientReq);
  if (clientAddress) {
    headers["x-forwarded-for"] = clientAddress;
  }

  const proxyReq = backendClient.request(
    `${backendOrigin}${requestUrl.pathname}${requestUrl.search}`,
    {
      method: clientReq.method,
      headers,
      timeout: 0,
      ...buildBackendClientOptions(backendUrl),
    },
    (proxyRes) => {
      // Backend response headers are laid down first, then overridden by this service's unified security headers, keeping one policy source
      clientRes.writeHead(
        proxyRes.statusCode ?? 502,
        mergeWithSecurityHeaders(proxyRes.headers),
      );
      proxyRes.pipe(clientRes);
    },
  );

  proxyReq.on("error", () => {
    sendText(clientRes, 502, `Backend unavailable at ${backendOrigin}`);
  });

  clientReq.pipe(proxyReq);
}

// The frontend is the TLS endpoint, so the client's own X-Forwarded-For is untrustworthy (spoofable identities could bypass rate limits);
// it is always overwritten with the socket peer address; the IPv4-mapped prefix is stripped to match backend getClientIp
function resolveClientAddress(clientReq) {
  const remoteAddress = String(clientReq.socket?.remoteAddress ?? "").trim();

  if (!remoteAddress) {
    return "";
  }

  return remoteAddress.startsWith("::ffff:") ? remoteAddress.slice(7) : remoteAddress;
}

// Proxied responses often carry same-name security headers with different casing; Node sends both, and browsers
// intersect multiple CSPs; here they are deduplicated by lowercase name so only this service's policy remains
function mergeWithSecurityHeaders(sourceHeaders = {}) {
  const securityKeys = new Set(Object.keys(securityHeaders).map((key) => key.toLowerCase()));
  const merged = {};

  for (const [key, value] of Object.entries(sourceHeaders)) {
    if (!securityKeys.has(key.toLowerCase())) {
      merged[key] = value;
    }
  }

  return { ...merged, ...securityHeaders };
}

function sendText(res, statusCode, message) {
  res.writeHead(
    statusCode,
    mergeWithSecurityHeaders({ "Content-Type": "text/plain; charset=utf-8" }),
  );
  res.end(message);
}
