import crypto from "node:crypto";
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

import { BACKEND_DATA_PATH } from "../config/paths.js";

/**
 * TLS for the backend itself.
 *
 * Why it is needed: the web side has https (server.mjs self-signed), but the backend on port 3000 has always been plain http.
 * With an https page calling http APIs, cookies cannot carry Secure, and Android clients must keep usesCleartextTraffic enabled
 * because only http exists. Serving TLS on the backend too is what finally lets both be tightened.
 *
 * Certificate source priority:
 * 1. BACKEND_TLS_CERT + BACKEND_TLS_KEY (user-provided PEM, for compliant certs or an existing CA);
 * 2. Auto-generate a self-signed certificate and reuse it from disk (re-signed only when the SAN changes or less than 7 days remain,
 *    so the fingerprint does not change on every start).
 */

const TLS_DIR_PATH = path.resolve(process.env.BACKEND_TLS_DIR || path.join(BACKEND_DATA_PATH, ".tls"));
const KEY_FILE_PATH = path.join(TLS_DIR_PATH, "backend-key.pem");
const CERT_FILE_PATH = path.join(TLS_DIR_PATH, "backend-cert.pem");
const META_FILE_PATH = path.join(TLS_DIR_PATH, "cert-meta.json");
const MIN_REMAINING_MS = 7 * 24 * 60 * 60 * 1000;
const VALIDITY_DAYS = 825;

/** @returns {import("node:https").ServerOptions | null} */
export function loadBackendTlsOptions() {
  const certPath = process.env.BACKEND_TLS_CERT?.trim();
  const keyPath = process.env.BACKEND_TLS_KEY?.trim();

  if (certPath && keyPath) {
    return {
      cert: fs.readFileSync(certPath),
      key: fs.readFileSync(keyPath),
    };
  }

  if (certPath || keyPath) {
    throw new Error("BACKEND_TLS_CERT and BACKEND_TLS_KEY must both be set.");
  }

  return createSelfSignedTlsOptions(readExtraSans());
}

/** @param {string[]} extraSans */
function createSelfSignedTlsOptions(extraSans) {
  const sanList = buildSanList(extraSans);
  const fingerprint = crypto.createHash("sha256").update(sanList.join(",")).digest("hex");

  const cached = readCachedCertificate(fingerprint);

  if (cached) {
    return cached;
  }

  fs.mkdirSync(TLS_DIR_PATH, { recursive: true, mode: 0o700 });

  // openssl is the most common dependency on deploy hosts; when missing, give an actionable error instead of silently falling back to http.
  try {
    execFileSync(
      "openssl",
      [
        "req",
        "-x509",
        "-newkey",
        "rsa:2048",
        "-nodes",
        "-sha256",
        "-keyout",
        KEY_FILE_PATH,
        "-out",
        CERT_FILE_PATH,
        "-days",
        String(VALIDITY_DAYS),
        "-subj",
        "/CN=Cloud Phone Backend",
        "-addext",
        `subjectAltName=${sanList.join(",")}`,
      ],
      { stdio: ["ignore", "ignore", "pipe"] },
    );
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    throw new Error(
      `Backend TLS certificate generation failed (openssl is required): ${detail}.` +
        "You can also provide BACKEND_TLS_CERT / BACKEND_TLS_KEY directly.",
    );
  }

  fs.chmodSync(KEY_FILE_PATH, 0o600);
  fs.chmodSync(CERT_FILE_PATH, 0o600);
  fs.writeFileSync(
    META_FILE_PATH,
    JSON.stringify({ fingerprint, sans: sanList, createdAt: new Date().toISOString() }, null, 2),
    { mode: 0o600 },
  );

  return { key: fs.readFileSync(KEY_FILE_PATH), cert: fs.readFileSync(CERT_FILE_PATH) };
}

function readCachedCertificate(fingerprint) {
  if (!fs.existsSync(KEY_FILE_PATH) || !fs.existsSync(CERT_FILE_PATH) || !fs.existsSync(META_FILE_PATH)) {
    return null;
  }

  try {
    const meta = JSON.parse(fs.readFileSync(META_FILE_PATH, "utf8"));

    if (meta?.fingerprint !== fingerprint) {
      return null;
    }

    const cert = new crypto.X509Certificate(fs.readFileSync(CERT_FILE_PATH));

    if (new Date(cert.validTo).getTime() - Date.now() < MIN_REMAINING_MS) {
      return null;
    }

    return { key: fs.readFileSync(KEY_FILE_PATH), cert: fs.readFileSync(CERT_FILE_PATH) };
  } catch {
    // A corrupt certificate is treated as no cache; sign a new one.
    return null;
  }
}

function readExtraSans() {
  return String(process.env.BACKEND_TLS_SANS ?? "")
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

/** @param {string[]} extraSans */
function buildSanList(extraSans) {
  const entries = new Set(["DNS:localhost", "IP:127.0.0.1", "IP:::1"]);

  for (const raw of extraSans) {
    const value = raw.trim();

    if (!value) {
      continue;
    }

    const isIp = /^\d{1,3}(\.\d{1,3}){3}$/.test(value) || value.includes(":");

    entries.add(isIp ? `IP:${value}` : `DNS:${value}`);
  }

  return [...entries].sort();
}

/** For the startup log: the certificate fingerprint lets users verify which certificate is trusted. */
export function describeTlsCertificate(options) {
  try {
    const cert = new crypto.X509Certificate(options.cert);
    const hash = crypto.createHash("sha256").update(cert.raw).digest("hex").slice(0, 16);
    return { subject: cert.subject, validTo: cert.validTo, fingerprint: hash };
  } catch {
    return null;
  }
}
