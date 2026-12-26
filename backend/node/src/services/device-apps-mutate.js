import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";

import { runAdb } from "./adb-command.js";
import { runWithAdbLock } from "./adb-lock.js";

/** Android package-name character set: letters, digits, underscores, at least one dot-separated segment. */
const PACKAGE_NAME_PATTERN = /^[A-Za-z0-9_]+(\.[A-Za-z0-9_]+)+$/;
const MAX_PACKAGE_NAME_LENGTH = 255;

/**
 * Validate the package name before splicing it into adb shell arguments.
 *
 * Why a whitelist instead of shellQuote: `adb shell`  re-joins its arguments into one shell command string, and
 * quote escaping is unreliable across adb versions (`;`, `$(...)`, and backticks can all escape).
 * Package names have a strict format anyway, so a whitelist rejecting every special character is more reliable than escaping after the fact.
 *
 * @param {string} packageName
 * @returns {string} The normalized package name
 */
function requireValidPackageName(packageName) {
  const pkg = String(packageName ?? "").trim();
  const invalid =
    !pkg || pkg.length > MAX_PACKAGE_NAME_LENGTH || !PACKAGE_NAME_PATTERN.test(pkg);

  if (invalid) {
    const err = new Error("Invalid package name format.");
    err.code = "invalid_package";
    err.statusCode = 400;
    throw err;
  }

  return pkg;
}

/**
 * @param {string} serial
 * @param {string} packageName
 * @returns {Promise<string>} primary apk path on device
 */
export async function resolvePrimaryApkPath(serial, packageName) {
  const pkg = requireValidPackageName(packageName);
  const { stdout } = await runAdb(["-s", serial, "shell", "pm", "path", pkg], {
    timeout: 20_000,
  });

  const lines = stdout
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  const paths = lines
    .filter((l) => l.startsWith("package:"))
    .map((l) => l.slice("package:".length));

  const base = paths.find((p) => p.includes("base.apk"));

  if (base) {
    return base;
  }

  if (paths[0]) {
    return paths[0];
  }

  const err = new Error("Unable to resolve the app’s APK path.");
  err.code = "apk_path_missing";
  throw err;
}

/**
 * @param {string} serial
 * @param {string} packageName
 */
export async function uninstallPackage(serial, packageName) {
  const pkg = requireValidPackageName(packageName);

  return runWithAdbLock(async () => {
    const { stdout, stderr } = await runAdb(["-s", serial, "uninstall", pkg], {
      timeout: 120_000,
    });
    const out = `${stdout}\n${stderr}`.trim();

    if (!/Success/i.test(out)) {
      const err = new Error(out || "Uninstall failed.");
      err.code = "uninstall_failed";
      throw err;
    }

    return { ok: true, message: out };
  }, { lockKey: serial });
}

/**
 * Force-stop a package process (am force-stop).
 * Prefer {@link import("./device-apps-stop.js").stopPackage} for multi-app close
 * (graceful exit first, then force-stop).
 *
 * @param {string} serial
 * @param {string} packageName
 */
export async function forceStopPackage(serial, packageName) {
  // Package-name whitelist validation (previously only an emptiness check, so `;` / `$()`  etc. could reach adb shell directly).
  const pkg = requireValidPackageName(packageName);

  return runWithAdbLock(async () => {
    const { stdout, stderr } = await runAdb(
      ["-s", serial, "shell", "am", "force-stop", pkg],
      { timeout: 20_000 },
    );
    const out = `${stdout}\n${stderr}`.trim();
    return { ok: true, message: out || "ok" };
  }, { lockKey: serial });
}

/**
 * @param {string} serial
 * @param {string} packageName
 * @param {boolean} freeze true = disable-user, false = enable
 */
export async function setPackageFrozen(serial, packageName, freeze) {
  const pkg = requireValidPackageName(packageName);

  return runWithAdbLock(async () => {
    const args = freeze
      ? ["-s", serial, "shell", "pm", "disable-user", "--user", "0", pkg]
      : ["-s", serial, "shell", "pm", "enable", pkg];

    const { stdout, stderr } = await runAdb(args, { timeout: 60_000 });
    const out = `${stdout}\n${stderr}`.trim();

    return { ok: true, message: out || "ok" };
  }, { lockKey: serial });
}

/**
 * Pull remote apk to local temp file.
 * @param {string} serial
 * @param {string} remoteApkPath
 * @returns {Promise<string>} local file path
 */
export async function pullApkToTemp(serial, remoteApkPath) {
  const safeName = `apk-${Date.now()}-${Math.random().toString(16).slice(2)}.apk`;
  const localPath = path.join(os.tmpdir(), safeName);

  await runAdb(["-s", serial, "pull", remoteApkPath, localPath], { timeout: 300_000 });

  return localPath;
}

/**
 * @param {string} serial
 * @param {string} localApkPath
 */
export async function installLocalApk(serial, localApkPath) {
  return runWithAdbLock(async () => {
    const { stdout, stderr } = await runAdb(
      ["-s", serial, "install", "-r", "-t", localApkPath],
      { timeout: 300_000 },
    );

    const out = `${stdout}\n${stderr}`.trim();

    if (!/Success/i.test(out)) {
      const err = new Error(out || "Install failed.");
      err.code = "install_failed";
      throw err;
    }

    return { ok: true, message: out };
  }, { lockKey: serial });
}

/**
 * @param {string} filePath
 */
export async function safeUnlink(filePath) {
  try {
    await fs.unlink(filePath);
  } catch {
    // ignore
  }
}
