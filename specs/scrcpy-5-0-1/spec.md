---
status: frozen
owner: lead
task: T-441
---

# Device-side scrcpy 4.0 → v5.0.1 upgrade (keeping the WebSocket casting modifications)

## 1 Background
The `backend/source/scrcpy` baseline is upstream 4.0 (2026-05). Upstream is now at v5.0.1 (2026-10-08); the intervening 4.1 and 5.0 versions bring device-side capabilities (VP8/VP9, size-constraint algorithm, post-push file scan, playback audio usage coverage, etc.). This repo has WebSocket casting modifications on top of that directory, so it can't simply be overwritten.

## 2 Goals
- Raise the device-side server source baseline to 5.0.1, `SCRCPY_SERVER_VERSION=5.0.1`.
- Keep all `ws/` modifications and the three key patches (CSD completion, type-101 not rebuilding capture, virtual-display denial without retry).
- Recompile the three-platform `scrcpy-server` and produce real frames on Waydroid.

## 3 Non-goals
- Do not port the 5.0 hardware-decode code from `app/` (the desktop SDL client): this repo never builds the desktop client.
- No changes to the frontend player's codec capabilities (VP8/VP9 are negotiable on the device side only).

## 4 User path and interface contract
- Backend `cast/start` → adb push the new jar → device-side ws service (8886) → client sends type-101 → Annex-B frames come out.
- The `serverVersion` field is provided by `SCRCPY_SERVER_VERSION` in `backend/node/src/config/scrcpy-paths.js` and must match the `versionName` in `server/build.gradle`.

## 5 Data and state model
- New `Options.ignoreVideoEncoderConstraints`, key `ignore_video_encoder_constraints`.
- New control message `TYPE_SCAN_FILE=22`; device-side `Controller.scanFile()` triggers `ACTION_MEDIA_SCANNER_SCAN_FILE`.

## 6 Errors and boundaries
- When the encoder rejects constraints, 5.0.1 no longer narrows the size up front; it degrades only after failure; `--ignore-video-encoder-constraints` skips entirely.
- When the virtual display is denied by the system (`virtual_display_denied`), do not retry: lowering resolution is pointless — report it directly.

## 7 Acceptance assertions
- AC-1 `backend/source/scrcpy/meson.build` version = `5.0.1`; `server/build.gradle` versionName = `5.0.1`.
- AC-2 `node tools/build-scrcpy-server.mjs` succeeds; three-platform artifacts 819490 B.
- AC-3 Waydroid ws cast produces frames: h264 12 frames / 101450 B, h265 23 frames / 380505 B, vp9 12 frames (`tools/.tmp/T-441/`).
- AC-4 Repeated type-101 (`MODE=diff`) still 12 frames, not regressed to 0.
- AC-5 `npx vite build` passes.

## 8 Dependencies and assumptions
- Upstream tarballs `/tmp/scrcpy-4.0`, `/tmp/scrcpy-5.0.1`; gradle 9.3.1 + JDK 21 + Android SDK 36.
- The dependency `org.java-websocket:Java-WebSocket:1.5.6` must be kept in `server/build.gradle` (upstream doesn't have it).

## 9 Open questions
- The desktop client (`app/`) is not synced; if a desktop release is ever needed it requires a separate ticket and redoing the `app/src/cloud_phone` seams.