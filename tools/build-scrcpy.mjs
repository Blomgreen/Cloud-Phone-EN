import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { buildScrcpyClient } from "./build-scrcpy-client.mjs";
import { buildScrcpyServer } from "./build-scrcpy-server.mjs";
import { downloadScrcpyRelease } from "./download-scrcpy.mjs";
import { getHostPlatformKey, getScrcpyBinDir, getScrcpyServerPath } from "./scrcpy-platform.js";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const scrcpyRoot = path.join(rootDir, "backend", "source", "scrcpy");
const forceDownload = process.argv.includes("--download");
const serverOnly = process.argv.includes("--server-only");
const allPlatforms =
  process.argv.includes("--all-platforms") || process.argv.includes("--all");

function commandExists(command) {
  const checker = process.platform === "win32" ? "where" : "which";
  const result = spawnSync(checker, [command], {
    shell: process.platform === "win32",
    stdio: "ignore",
  });

  return result.status === 0;
}

function canBuildClientFromSource() {
  return commandExists("meson") && commandExists("ninja");
}

function buildFromSource() {
  const platformKey = getHostPlatformKey();
  console.log(`Building Cloud Phone scrcpy for ${platformKey} from source...`);

  const serverJar = buildScrcpyServer({ allPlatforms: allPlatforms });
  buildScrcpyClient(rootDir, scrcpyRoot, serverJar);
}

async function main() {
  if (serverOnly) {
    buildScrcpyServer({ allPlatforms: allPlatforms });
    return;
  }

  if (forceDownload) {
    console.warn(
      "[warn] --download installs the official prebuilt package; its scrcpy-server does not include the Cloud Phone WebSocket modifications.",
    );
    console.warn("       For web casting use: node tools/build-scrcpy-server.mjs --all-platforms");
    await downloadScrcpyRelease({ serverOnly: false });
    return;
  }

  if (!canBuildClientFromSource()) {
    console.warn("meson or ninja not found; the desktop client cannot be built from source.");
    console.warn("Building only the modified server (required for web casting)...");

    if (!fs.existsSync(getScrcpyServerPath(rootDir, getHostPlatformKey()))) {
      buildScrcpyServer({ allPlatforms: allPlatforms });
    } else {
      console.log(`scrcpy-server already exists: ${getScrcpyServerPath(rootDir, getHostPlatformKey())}`);
    }

    console.warn("Optional: install meson + ninja, then re-run node tools/build-scrcpy.mjs to build the native scrcpy client.");
    return;
  }

  buildFromSource();
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
