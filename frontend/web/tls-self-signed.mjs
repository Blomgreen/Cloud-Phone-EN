import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import selfsigned from "selfsigned";

const currentDirPath = path.dirname(fileURLToPath(import.meta.url));

// Certificate persistence directory: pinning the certificate means the user trusts it once; regenerating on every
// start makes the browser warn repeatedly, and users habitually click proceed, amplifying man-in-the-middle risk.
const tlsDirPath = path.resolve(currentDirPath, ".tls");
const keyFilePath = path.join(tlsDirPath, "server-key.pem");
const certFilePath = path.join(tlsDirPath, "server-cert.pem");
const metaFilePath = path.join(tlsDirPath, "cert-meta.json");

// Regenerate when remaining validity drops below this threshold, so browsers never hit an expired cert mid-session
const minRemainingMs = 7 * 24 * 60 * 60 * 1000;
// Local self-signed certs are not bound by public-CA 398-day limits; a longer validity reduces re-signing
const validityDays = 825;

export async function createSelfSignedTlsOptions(extraSans = []) {
  const altNames = buildAltNames(extraSans);
  // SAN changes (new machine IP, added domain) invalidate the trusted cert, so a fingerprint comparison triggers regeneration
  const sanFingerprint = fingerprintAltNames(altNames);

  const cached = readCachedCertificate(sanFingerprint);

  if (cached) {
    return cached;
  }

  const cert = await selfsigned.generate([{ name: "commonName", value: "Cloud Phone" }], {
    keySize: 2048,
    algorithm: "sha256",
    notAfterDate: new Date(Date.now() + validityDays * 24 * 60 * 60 * 1000),
    extensions: [
      { name: "basicConstraints", cA: true },
      { name: "keyUsage", keyCertSign: true, digitalSignature: true },
      {
        name: "subjectAltName",
        altNames,
      },
    ],
  });

  persistCertificate(cert, altNames, sanFingerprint);

  return { key: cert.private, cert: cert.cert };
}

function buildAltNames(extraSans) {
  const candidates = [
    { type: 2, value: "localhost" },
    { type: 7, ip: "127.0.0.1" },
    ...extraSans.map(parseSanEntry).filter(Boolean),
  ];

  // Deduplicate and sort so the same SAN set yields a stable fingerprint and order differences are not misread as changes
  const seen = new Set();
  const altNames = [];

  for (const entry of candidates) {
    const identity = `${entry.type}:${entry.value ?? entry.ip}`;

    if (seen.has(identity)) {
      continue;
    }

    seen.add(identity);
    altNames.push(entry);
  }

  return altNames.sort((left, right) => {
    const leftKey = `${left.type}:${left.value ?? left.ip}`;
    const rightKey = `${right.type}:${right.value ?? right.ip}`;

    return leftKey.localeCompare(rightKey);
  });
}

function fingerprintAltNames(altNames) {
  const serialized = altNames
    .map((entry) => `${entry.type}:${entry.value ?? entry.ip}`)
    .join("|");

  return crypto.createHash("sha256").update(serialized).digest("hex");
}

function readCachedCertificate(sanFingerprint) {
  try {
    const meta = JSON.parse(fs.readFileSync(metaFilePath, "utf8"));

    // A SAN fingerprint mismatch means the cert does not cover the current address; regenerate immediately
    if (meta?.sanFingerprint !== sanFingerprint) {
      return null;
    }

    const key = fs.readFileSync(keyFilePath, "utf8");
    const cert = fs.readFileSync(certFilePath, "utf8");
    const parsed = new crypto.X509Certificate(cert);

    // Replace the cert when remaining validity is under 7 days to avoid mid-session expiry warnings
    if (Date.parse(parsed.validTo) - Date.now() <= minRemainingMs) {
      return null;
    }

    if (!isKeyPairMatched(key, parsed)) {
      return null;
    }

    return { key, cert };
  } catch {
    // Missing/corrupt/inaccessible files are treated as no-cache: regenerate without blocking startup
    return null;
  }
}

function isKeyPairMatched(keyPem, certificate) {
  try {
    const privateKey = crypto.createPrivateKey(keyPem);
    const keySpki = crypto.createPublicKey(privateKey).export({ type: "spki", format: "der" });
    const certSpki = certificate.publicKey.export({ type: "spki", format: "der" });

    return keySpki.equals(certSpki);
  } catch {
    return false;
  }
}

function persistCertificate(cert, altNames, sanFingerprint) {
  try {
    // The key directory must be 0700: another user on the machine could fully impersonate this service with the key
    fs.mkdirSync(tlsDirPath, { recursive: true, mode: 0o700 });
    fs.chmodSync(tlsDirPath, 0o700);

    writeFileWithMode(keyFilePath, cert.private, 0o600);
    writeFileWithMode(certFilePath, cert.cert, 0o600);
    writeFileWithMode(
      metaFilePath,
      `${JSON.stringify(
        {
          sanFingerprint,
          altNames,
          generatedAt: new Date().toISOString(),
        },
        null,
        2,
      )}\n`,
      0o600,
    );

    // Make .tls self-ignore: the private key is a runtime secret and must never be git-added by accident
    writeFileWithMode(path.join(tlsDirPath, ".gitignore"), "*\n", 0o644);
  } catch (error) {
    // On read-only disks etc. still start with an in-memory cert, but leave a diagnosable warning
    console.warn(`TLS certificate persistence failed; using an in-memory certificate for this run: ${error.message}`);
  }
}

function writeFileWithMode(filePath, content, mode) {
  fs.writeFileSync(filePath, content, { mode });
  // writeFileSync mode only applies to new files; existing files need explicit permission tightening
  fs.chmodSync(filePath, mode);
}

function parseSanEntry(entry) {
  const value = String(entry).trim();

  if (!value) {
    return null;
  }

  if (/^\d+\.\d+\.\d+\.\d+$/.test(value) || value.includes(":")) {
    return { type: 7, ip: value };
  }

  return { type: 2, value };
}
