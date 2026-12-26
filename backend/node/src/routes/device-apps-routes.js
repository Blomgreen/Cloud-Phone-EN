import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { APP_VERSION } from "../config/version.js";
import { resolveAppOrientation } from "../services/device-app-orientation.js";
import { getPackageDetail } from "../services/device-apps-detail.js";
import { listInstalledApps } from "../services/device-apps-list.js";
import {
  installLocalApk,
  pullApkToTemp,
  resolvePrimaryApkPath,
  safeUnlink,
  setPackageFrozen,
  uninstallPackage,
} from "../services/device-apps-mutate.js";
import { runWithAdbLock } from "../services/adb-lock.js";
import { denyWriteIfNotController } from "../services/control-guard.js";
import {
  readProtectedBinaryBody,
  readProtectedJsonBody,
  sendProtectedBuffer,
  sendProtectedJson,
} from "../utils/protected-http.js";

/**
 * 4xx thrown by the service layer (currently input validation such as package names, statusCode=400) must map to HTTP 4xx;
 * otherwise the frontend treats “invalid arguments” as a server fault, raising false alarms and hiding the real problem.
 *
 * @param {unknown} error
 * @param {number} [fallback]
 */
function resolveErrorStatus(error, fallback = 500) {
  const status = Number(/** @type {any} */ (error)?.statusCode);
  return Number.isInteger(status) && status >= 400 && status < 500 ? status : fallback;
}

/**
 * The install-package temp file name must be unpredictable: while it sits in tmpdir, a guessable name lets another process on the same machine pre-place or hijack the file.
 * A random name + 0600 eliminates both “content pre-created and then read” and “reading someone else’s leftover file”.
 */
function createInstallTempPath() {
  return path.join(os.tmpdir(), `cloud-phone-install-${crypto.randomBytes(16).toString("hex")}.apk`);
}

/**
 * @param {import("node:http").IncomingMessage} req
 * @param {import("node:http").ServerResponse} res
 * @param {string} method
 * @param {string} pathname
 * @param {URL} url
 */
export async function handleDeviceAppsRoute(req, res, method, pathname, url) {
  const installMatch = pathname.match(/^\/api\/devices\/([^/]+)\/apps\/install$/);
  const listMatch = pathname.match(/^\/api\/devices\/([^/]+)\/apps$/);
  const apkMatch = pathname.match(/^\/api\/devices\/([^/]+)\/apps\/([^/]+)\/apk$/);
  const stateMatch = pathname.match(/^\/api\/devices\/([^/]+)\/apps\/([^/]+)\/state$/);
  const orientationMatch = pathname.match(/^\/api\/devices\/([^/]+)\/apps\/([^/]+)\/orientation$/);
  const detailMatch = pathname.match(/^\/api\/devices\/([^/]+)\/apps\/([^/]+)$/);

  if (method === "PUT" && installMatch) {
    const serial = decodeURIComponent(installMatch[1]);
    // Install changes device state: 409 for non-holders under strict; under advisory nothing is blocked, behavior identical to before
    if (denyWriteIfNotController(req, res, serial, "app_install")) return true;
    const tmpPath = createInstallTempPath();

    try {
      const { buffer } = await readProtectedBinaryBody(req, res);

      if (!buffer.length) {
        sendProtectedJson(res, 400, {
          success: false,
          version: APP_VERSION,
          error: "install_empty_body",
          message: "The install package body is empty.",
        });
        return true;
      }

      await fs.promises.writeFile(tmpPath, buffer, { mode: 0o600 });
      const result = await installLocalApk(serial, tmpPath);

      sendProtectedJson(res, 200, {
        success: true,
        version: APP_VERSION,
        serial,
        ...result,
      });
    } catch (error) {
      sendProtectedJson(res, resolveErrorStatus(error), {
        success: false,
        version: APP_VERSION,
        error: error?.code ?? "install_failed",
        message: error instanceof Error ? error.message : "Install failed",
      });
    } finally {
      await safeUnlink(tmpPath);
    }

    return true;
  }

  if (method === "GET" && listMatch) {
    const serial = decodeURIComponent(listMatch[1]);

    try {
      const apps = await listInstalledApps(serial);

      sendProtectedJson(res, 200, {
        success: true,
        version: APP_VERSION,
        serial,
        apps,
      });
    } catch (error) {
      sendProtectedJson(res, resolveErrorStatus(error), {
        success: false,
        version: APP_VERSION,
        error: error?.code ?? "device_apps_list_failed",
        message: error instanceof Error ? error.message : "Failed to read the app list",
      });
    }

    return true;
  }

  if (method === "GET" && apkMatch) {
    const serial = decodeURIComponent(apkMatch[1]);
    const packageName = decodeURIComponent(apkMatch[2]);
    let localPath = null;

    try {
      const buffer = await runWithAdbLock(async () => {
        const remote = await resolvePrimaryApkPath(serial, packageName);
        localPath = await pullApkToTemp(serial, remote);
        return fs.promises.readFile(localPath);
      }, { lockKey: serial });

      const filename = `${packageName.replace(/[^\w.-]+/g, "_")}.apk`;

      sendProtectedBuffer(res, 200, buffer, "application/vnd.android.package-archive", {
        "Content-Disposition": `attachment; filename="${filename}"`,
      });
    } catch (error) {
      sendProtectedJson(res, resolveErrorStatus(error), {
        success: false,
        version: APP_VERSION,
        error: error?.code ?? "apk_pull_failed",
        message: error instanceof Error ? error.message : "Failed to export the APK",
      });
    } finally {
      if (localPath) {
        await safeUnlink(localPath);
      }
    }

    return true;
  }

  if (method === "POST" && stateMatch) {
    const serial = decodeURIComponent(stateMatch[1]);
    const packageName = decodeURIComponent(stateMatch[2]);

    // Freeze/unfreeze changes device state; like install, it is a write operation
    if (denyWriteIfNotController(req, res, serial, "app_freeze")) return true;

    try {
      const body = await readProtectedJsonBody(req, res);

      if (typeof body.frozen !== "boolean") {
        sendProtectedJson(res, 400, {
          success: false,
          version: APP_VERSION,
          error: "invalid_body",
          message: "The request body must contain the boolean field frozen.",
        });
        return true;
      }

      const frozen = body.frozen;

      const result = await setPackageFrozen(serial, packageName, frozen);

      sendProtectedJson(res, 200, {
        success: true,
        version: APP_VERSION,
        serial,
        packageName,
        frozen,
        ...result,
      });
    } catch (error) {
      sendProtectedJson(res, resolveErrorStatus(error), {
        success: false,
        version: APP_VERSION,
        error: error?.code ?? "freeze_failed",
        message: error instanceof Error ? error.message : "Operation failed",
      });
    }

    return true;
  }

  if (method === "GET" && orientationMatch) {
    const serial = decodeURIComponent(orientationMatch[1]);
    const packageName = decodeURIComponent(orientationMatch[2]);

    try {
      const orientation = await resolveAppOrientation(serial, packageName);
      sendProtectedJson(res, 200, {
        success: true,
        version: APP_VERSION,
        serial,
        packageName,
        orientation,
      });
    } catch (error) {
      sendProtectedJson(res, resolveErrorStatus(error), {
        success: false,
        version: APP_VERSION,
        error: error?.code ?? "orientation_failed",
        message: error instanceof Error ? error.message : "Failed to read the app orientation",
      });
    }

    return true;
  }

  if (method === "GET" && detailMatch) {
    const serial = decodeURIComponent(detailMatch[1]);
    const packageName = decodeURIComponent(detailMatch[2]);

    try {
      const detail = await getPackageDetail(serial, packageName);

      sendProtectedJson(res, 200, {
        success: true,
        version: APP_VERSION,
        serial,
        detail,
      });
    } catch (error) {
      const code = error?.code === "package_not_found" ? 404 : resolveErrorStatus(error);

      sendProtectedJson(res, code, {
        success: false,
        version: APP_VERSION,
        error: error?.code ?? "package_detail_failed",
        message: error instanceof Error ? error.message : "Failed to read the app details",
      });
    }

    return true;
  }

  if (method === "DELETE" && detailMatch) {
    const serial = decodeURIComponent(detailMatch[1]);
    const packageName = decodeURIComponent(detailMatch[2]);
    const confirm = url.searchParams.get("confirm");

    if (confirm !== "1") {
      sendProtectedJson(res, 400, {
        success: false,
        version: APP_VERSION,
        error: "confirm_required",
        message: "Add the confirm=1 parameter once the uninstall has been confirmed.",
      });
      return true;
    }

    // Check confirmation (client error 400) before control permission, so “forgot confirm=1” is not misreported as 409
    if (denyWriteIfNotController(req, res, serial, "app_uninstall")) return true;

    try {
      const result = await uninstallPackage(serial, packageName);

      sendProtectedJson(res, 200, {
        success: true,
        version: APP_VERSION,
        serial,
        packageName,
        ...result,
      });
    } catch (error) {
      sendProtectedJson(res, resolveErrorStatus(error), {
        success: false,
        version: APP_VERSION,
        error: error?.code ?? "uninstall_failed",
        message: error instanceof Error ? error.message : "Uninstall failed",
      });
    }

    return true;
  }

  return false;
}
