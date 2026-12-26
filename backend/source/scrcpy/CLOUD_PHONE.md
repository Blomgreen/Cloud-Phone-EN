# Cloud Phone scrcpy integration

Source is synced from `projects/scrcpy` into `backend/source/scrcpy`, with Cloud Phone call entry points added.

## How network casting works

### Official scrcpy

1. The host pushes `scrcpy-server.jar` to the device's `/data/local/tmp/` over ADB
2. A Java service starts on the device, captures screen/camera and encodes H.264/H.265
3. `adb reverse` or `adb forward` establishes a **video socket** and a **control socket**
4. The desktop client (C/SDL) receives the stream, decodes and displays it; keyboard/mouse events are injected over the control channel

### ws-scrcpy (protocol reference; `projects/ws-scrcpy` is not modified)

1. Browser/Node use the **`scrcpy_initial` / `scrcpy_message` magic numbers** with Annex-B H.264 (see `frontend/web` and `backend/node/.../ws-scrcpy-protocol.js`)
2. On the device side the server must embed a **WebSocket service** (NetrisTV fork implementation), or a Node layer must convert the official **framed TCP** into the ws-scrcpy protocol

### NetrisTV fork (`projects/scrcpy-ws-scrcpy`, for comparison only, not the final product)

Based on **scrcpy 1.19** (`versionName 1.19-ws7`); its architecture differs from the in-repo **official 4.0** (`backend/source/scrcpy`), so it serves only as a diff reference:

| Category | Fork additions/changes | Official 4.0 |
|------|----------------|----------|
| Entry | `Server` second argument `web` → `WSServer` | `Options.parse` with all `key=value`, `scrcpy(options)` |
| Transport | `WSServer` + `WebSocketConnection` (port default **8886**) | `DesktopConnection` + `LocalSocket` / `tunnel_forward` |
| Encoded output | `ScreenEncoder` → `Connection.send` (optional 12-byte PTS header) | `SurfaceEncoder` + `Streamer` (12-byte packet flags) |
| Control | `TYPE_CHANGE_STREAM_PARAMETERS`(101), `TYPE_PUSH_FILE`(102), `VideoSettings` | More official types (UHID, camera, etc.), **no** 101/102 |
| Dependencies | `Java-WebSocket`, slf4j | No third-party network libraries |
| Package layout | Flat `com.genymobile.scrcpy.*` (~42 classes) | Sub-packages `device/` `video/` `control/` etc. (~89 classes) |

**Cloud-Phone goal**: port the WebSocket capability and the ws-scrcpy wire protocol onto **`backend/source/scrcpy` (official 4.0)** and compile `scrcpy-server` locally (version aligned with the official desktop client: `5.0.1`), avoiding version-mismatch errors when connecting directly with `scrcpy.exe`. **Do not** rely long-term on the prebuilt `1.19-ws7` jar.

**Current runtime**: `SCRCPY_SERVER_VERSION=5.0.1` (the device-side server source is synced to upstream v5.0.1, see "Syncing with upstream" below); when `SCRCPY_WEB_CAST_MODE=true`, Node uses `web DEBUG 8886` with the `/cast/ws` proxy. Before startup it runs `pkill -f com.genymobile.scrcpy.Server` to clean up leftover processes and free port `8886`.

## Cloud Phone extension parameters

| Parameter | Description |
|------|------|
| `--cloud-phone-config=<file>` | Merges a key-value config (`key=value` or boolean `flag`, one per line) |
| `--cloud-phone-capabilities` | Prints the capabilities JSON (can read a `CLOUD_PHONE_SCRCPY_CAPABILITIES` file) |
| Environment variable `CLOUD_PHONE_SCRCPY_CONFIG` | Default config file path |

## Building (Windows / Linux / macOS)

### Required for web casting: the modified scrcpy-server

`scrcpy-server` is an Android-side APK, **independent of the host operating system**, but it must be compiled with this repo's Gradle (it includes the WebSocket / ws-scrcpy wire protocol); **do not** substitute the official release's `scrcpy-server-v4.0`.

```bash
# From the repo root (the current system needs JDK 17+ and the Android SDK)
node tools/build-scrcpy-server.mjs

# Write all three platform directories at once (windows / linux / macos, for cross-platform repo deployment)
node tools/build-scrcpy-server.mjs --all-platforms
```

Artifacts: `backend/bin/scrcpy/<platform>/scrcpy-server` (the three copies are identical; all are the modified APK).

| System | JDK / SDK notes |
|------|----------------|
| **Linux** | `openjdk-17-jdk`, `android-sdk`; `JAVA_HOME` and `ANDROID_HOME` can be set |
| **macOS** | Android Studio ships JBR, or use Temurin 17; the SDK is usually at `~/Library/Android/sdk` |
| **Windows** | `Program Files\Java\jdk-*` or Android Studio `jbr`; `CLOUD_PHONE_JAVA_HOME` can be set |

### Optional: local scrcpy desktop client

Requires Meson + Ninja. The script uses the **already-compiled modified server** as `-Dprebuilt_server`, skipping the official `install_release.sh` (avoids a sudo install and avoids the unmodified official server).

```bash
# Build the scrcpy desktop client for this platform + sync the modified server into the matching bin directory
node tools/build-scrcpy.mjs

# Build only the modified server (this path is taken automatically when meson is missing)
node tools/build-scrcpy.mjs --server-only
```

Artifacts: `backend/bin/scrcpy/<platform>/scrcpy[.exe]` and `scrcpy-server`.

**Note**: `node tools/build-scrcpy.mjs --download` only downloads the official prebuilt package — its **server is unmodified**, so it is not suitable for Cloud Phone web casting.

See the official `doc/linux.md` / `doc/macos.md` / `doc/windows.md` for dependencies.

## Backend API (not yet wired to the frontend)

- `GET /api/scrcpy/capabilities` — capabilities list
- `GET /api/scrcpy/sessions` — session list
- `POST /api/scrcpy/sessions` — start (body is an options object, e.g. `{ "serial": "xxx", "maxSize": 1024, "noAudio": true }`)
- `GET /api/scrcpy/sessions/:id` — query
- `DELETE /api/scrcpy/sessions/:id` — stop

## Syncing upstream source

Upstream reference repo: `projects/scrcpy` (official tag **v4.0**, matches `master`).

```bash
# 1. Update upstream (first clone)
git clone --depth 1 --branch v4.0 https://github.com/Genymobile/scrcpy projects/scrcpy
cd projects/scrcpy && git pull origin master

# 2. Compare (excluding the Cloud Phone modification layer)
node tools/compare-scrcpy-upstream.mjs

# 3. Sync the official baseline into backend/source/scrcpy (keeping the ws/, cloud_phone/, Options/Controller modifications)
node tools/sync-scrcpy-from-upstream.mjs
# Legacy command, still supported:
node tools/sync-scrcpy-source.mjs

# 4. Rebuild the modified server
node tools/build-scrcpy-server.mjs --all-platforms
```

The keep-list lives in `tools/scrcpy-upstream-manifest.js` (WebSocket, `list_all_apps`, the Controller split, etc. are not overwritten by syncs).

## Syncing with upstream (v5.0.1)

The device-side server source baseline was raised from 4.0 to **v5.0.1** (2026-10-08), keeping all of this repo's WebSocket / ws-scrcpy wire-protocol changes. Upstream capabilities brought in by the sync:

| Source version | Capability | Files touched |
|---|---|---|
| 4.1 | VP8 / VP9 video encoders | `video/VideoCodec.java` (adds `VP8(0x00767038)`, `VP9(0x00767039)`) |
| 4.1 | Encoder size constraints changed to "fail first, then tighten"; adds `--ignore-video-encoder-constraints` | `video/VideoConstraints.java`, `video/SurfaceEncoder.java`, `model/Size.java`, `util/BinarySearch.java`, `Options.java`, `OptionsParsing.java` |
| 4.1 | MediaStore scan triggered after file push (control message 22) | `control/ControlMessage.java`, `control/ControlMessageReader.java`, `control/ControllerMessageHandler.java` (`TYPE_SCAN_FILE`), `device/Device.java` (`sendBroadcast`) |
| 4.1 | Camera target size auto-adapts; avoids `camera capture failed` noise on stop | `video/CameraCapture.java` |
| 5.0 | Audio playback capture covers all usages | `audio/AudioPlaybackCapture.java` |
| 5.0 | New-display resize uses `constrain(..., false)` and pins dpi | `video/NewDisplayCapture.java` |

Not synced: `app/` (the desktop C/SDL client) and `doc/` remain at 4.0 source — this repo only builds the device-side `scrcpy-server`; the desktop client is never compiled, so its 5.0 hardware-decode code (`--hwdec`) was not ported. If the desktop client is ever built, the whole directory must be synced and the `app/src/cloud_phone` seams redone.

This repo's modifications kept (reviewed item by item after the upgrade; behavior unchanged):

- `ws/` (10 classes): the WebSocket service, the `scrcpy_initial` handshake, type-101 stream parameters, Annex-B framing, the PCM audio channel
- `video/VideoSink.java`: abstracts `Streamer` into an interface with WebSocket and TCP egress
- `SurfaceEncoder`: on `INFO_OUTPUT_FORMAT_CHANGED` assembles a full SPS+PPS from MediaFormat csd-0/csd-1; `applyStreamTuning()` does not rebuild capture; when a virtual display is rejected it no longer retries at a lower resolution
- `Controller.resetVideo()`: client keyframe requests go through `requestSyncFrame()` instead of rebuilding capture (the old Waydroid issue where a rebuild emitted only CSD)