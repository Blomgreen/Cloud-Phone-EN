# Changelog

## 1.29.1 - 2026-11-10

**Device-side scrcpy-server switched to explicit installation**

- **No more automatic build (T-442)**: `services/scrcpy-build.js` drops the Gradle auto-build in favor of `requireScrcpyServer()`; when the jar is missing, the cast endpoint returns `409 scrcpy_server_missing` with `install.expectedPath` and platform info, instead of running `node tools/build-scrcpy-server.mjs` inside the request
- **New install endpoints**: `GET /api/scrcpy/server` (status and target path), `POST /api/scrcpy/server/upload` (raw binary, 32 MB limit, validates the ZIP header and `classes.dex`), `POST /api/scrcpy/server/download` (`source=github|ghproxy`); installation goes through a temp file plus rename, and existing sibling-platform copies are refreshed in sync
- **Console install panel**: when casting fails, `ScrcpyServerSetupModal.vue` pops up automatically, offering four entries: upload, GitHub direct, gh-proxy.com acceleration, and manual placement with copy-path; `startDeviceCast()` switches to `allowFailure`, and `cast-session.js` recognizes the 409
- **Download implementation**: `utils/http-download.js` uses curl (inherits `HTTPS_PROXY`, follows redirects, capped at 32 MB), falling back to `fetch` when curl is unavailable
- **Measured**: without the jar, `cast/start` → 409; `download ghproxy` → 200 and writes 819490 B to disk (sha256 `f1eda573…`); `download github` → 200; uploading a non-jar → 400 `invalid_scrcpy_server`; after installation `cast/start` → 200
- **Release asset rename**: `scrcpy-server-android-5.0.1.jar` (server-side, device-side jar) and `cloudphone-client-android-1.29.0-debug.apk` (client-side, phone app); the README installation flow is synced in both Chinese and English

## 1.29.0 - 2026-11-10

- **Device-side scrcpy upgraded to upstream v5.0.1 (T-441)**: the `backend/source/scrcpy` baseline is synced from 4.0 to 5.0.1, keeping the `ws/` WebSocket cast modifications; `SCRCPY_SERVER_VERSION` is synced to `5.0.1`, and `backend/bin/scrcpy/{linux,macos,windows}/scrcpy-server` are recompiled (819 KB)
- **4.1 capabilities synced**: VP8 / VP9 video encoders; encoder size constraints changed to "try first, tighten on failure" plus the new `--ignore-video-encoder-constraints` (`VideoConstraints` + `Size` + `BinarySearch`); a MediaStore scan is triggered after file push (control message `TYPE_SCAN_FILE`); camera target size auto-adaptation and noise suppression on stop
- **5.0 capabilities synced**: audio capture covers all usages; new-display resize uses `constrain(..., false)` and pins the dpi
- **Item-by-item review of retained Web-ification modifications**: MediaFormat csd-0/csd-1 assemble the full SPS+PPS, type-101 does not rebuild capture (`applyStreamTuning`), when the virtual display is rejected it downgrades resolution instead of retrying, `resetVideo()` is changed to request a keyframe
- **Measured**: Waydroid (192.168.240.112:5555) ws cast produced 12 frames / 101 KB (h264), 23 frames / 380 KB (h265), 12 frames (vp9); the repeated type-101 scenario still shows 12 frames (the guard works)

## 1.28.1 - 2026-11-09

**Android build fix · Waydroid end-to-end cast verification**

- **Cast first-frame black screen fix (T-438)**: the web player previously configured `VideoDecoder` with `hardwareAcceleration: "prefer-hardware"` only; browsers without hardware H.264 (headless Chromium, some Linux desktops) report `Unsupported configuration` **asynchronously**, which the synchronous `catch` cannot catch, leaving the picture stuck on the default `300x150` black canvas. Now it first probes profiles with `isConfigSupported()` (prefer-hardware → prefer-software → no-preference), and on async errors rebuilds the decoder and retries at a lower tier; keyframe waiting and the 2s throttle are extracted to `utils/h264-keyframe-guard.js`. Measured: the canvas changes from `300x150` to `1280x768` and frames appear
- **Device-side capture guard (T-438)**: repeated type-101 parameter packets no longer call `requestCaptureReset()` (changed to `applyStreamTuning`, which takes effect on the next capture round); clients requesting a keyframe now use `PARAMETER_KEY_REQUEST_SYNC_FRAME`; before rebuilding capture the old encoder is stopped first, avoiding a second VirtualDisplay stacking on the same display; `DisplayMonitor`'s first observation no longer triggers `DISPLAY_PROPERTIES_CHANGED`; when playback PCM audio and display capture contend for the same MediaProjection, video is kept and PCM is closed (`audio_dup=true` can go through the device speaker). Measured: the repeated parameter packet scenario goes from 0 → 553 frames, the audio-enabled scenario from 0 → 552 frames

- **Android build fix (T-437)**: `cast/CastWebSocketSession.java`, `cast/JpegStreamPlayer.java`, and `terminal/TerminalWebSocket.java` used `ServerUrl` in subpackages without importing it, causing `1.28.0`'s `assembleDebug` to fail outright; after adding three lines of `import com.yiyi.cloud_phone.ServerUrl;`, `:app:assembleDebug --rerun-tasks` ran all 32 tasks and returned `BUILD SUCCESSFUL`
- **Waydroid end-to-end cast verification (T-437)**: Waydroid connected to the backend as the controlled device; both the plaintext `ws://` and the `BACKEND_TLS=1` `wss://` links each captured 23 video packets, about 424 KB of Annex-B frames; `ffprobe` identified it as `h264 1280x768` and decoded 22 frames; the device shows online in the Web UI gallery (`192.168.240.112:5555`)
- **Cast protocol notes**: after the client connects to `/api/devices/<serial>/cast/ws` it must send the type-101 video parameter packet, otherwise `WsCastSession.join()` stays at "waiting for stream parameters" and no frames appear
- Task ticket `tasks/T-437`
- **Console UI polish (T-439)**: gallery thumbnails changed to 13rem equal-height preview areas; image load failures degrade to placeholders automatically (no more broken-image alt text); long product names truncate to two lines; during casting the bottom bar keeps only the red "Cancel cast", and when not casting only "Start cast" remains; the cast settings row becomes a three-column grid "label 8rem / control / help question mark", Chinese labels are no longer clipped and question marks no longer drop lines
- **Screenshot endpoint fix (T-439)**: on Waydroid and similar devices `adb exec-out screencap -p` returns the PNG as text (content like `/vendor/...`), so the frontend never got thumbnails; now it validates the PNG magic number and on failure falls back to the binary-safe path `adb shell screencap -p` + `adb pull`

## 1.28.0 - 2026-11-08

**Backend HTTPS · Prometheus metrics · dark mode polish · large-file convergence**

- **Backend TLS (T-436)**: with `BACKEND_TLS=1` the backend serves the API over https; the certificate prefers `BACKEND_TLS_CERT/KEY`, otherwise openssl generates a self-signed certificate written to `backend/node/data/.tls` (0600, SAN fingerprint + re-signs only when remaining validity <7 days, fingerprint unchanged across restarts); `app.js` extracts `createRequestHandler()` so http/https share routes; the frontend reverse proxy switches by protocol and allows self-signed for loopback backends (remote still enforces validation unless `BACKEND_TLS_INSECURE=1`)
- **Android protocol polish**: new `ServerUrl.java`; 7 hardcoded `http://`/`ws://` changed to generate by scheme; the address field accepts `https://host`, the protocol is persisted to `server_scheme`, and on change the old password cache is cleared (wss switches automatically with https)
- **Prometheus metrics (T-435)**: `GET /metrics` outputs HTTP request count/duration histogram, WS connections, cast sessions, login failures; routes are templated (device segment folded to `:serial`, package name folded to `:param`, serial numbers not exposed); per-metric series cap 500; loopback-only reads by default, `METRICS_TOKEN` controls remote scraping, rejections indistinguishable from 404
- **Dark mode (T-434)**: 80 hardcoded hex values in `windows-desktop.css` all replaced with `--win-*` semantic tokens (light mode pixel-identical), new `theme-dark.css` overrides the desktop shell/taskbar/windows/overlays; dark-mode body contrast 13.32:1, taskbar 15.27:1, tertiary text 6.56:1; theme switching has a 180ms color transition and respects reduced-motion
- **Large-file convergence (T-433)**: `useDeviceScrcpyCast.js` 868→98 (cast-context keeps the single-instance state; startup log/connection/frames/control channel extracted), `AddDeviceApplePanel.vue` 383→112, `add-device-modal.css` 997→5 contiguous shards (concatenation diff is empty)
- Task tickets `tasks/T-433`–`T-436`

## 1.27.0 - 2026-11-08

**Audit identity · unified confirm dialogs · engineering convergence**

- **Log the operator (T-431)**: `app_event_logs.actor` was always `local`; now it is decided server-side by session — administrators write `admin`, read-only share visitors write `viewer:<label>`; client-reported actor values are always overwritten (otherwise the audit column could be forged); `MAX_LOG_ACTOR_LENGTH=64`; the log panel shows an identity badge next to severity/category badges
- **In-app confirm dialogs (T-432)**: three `window.confirm` sites — disconnect device, preempt control, revoke share link — replaced with a global NModal confirm dialog — destructive-action confirm buttons are red, language follows the UI, default focus on "Cancel", Esc closes, mobile buttons ≥44px
- **main.css split (T-429)**: the 3380-line single file cut into 16 theme modules by contiguous line ranges (`assets/index.css` `@import`s them in the original order); concatenation is byte-identical to the original (build output 125103 B zero drift)
- **Touch targets (T-429)**: under `@media (max-width: 900px), (pointer: coarse)` primary buttons/icon buttons/tabs/bottom navigation are at least 44px (previously 21.6–36px); desktop is unaffected
- **Oversized component splits (T-430)**: `GroupControlPanel.vue` 738→232, `AddDeviceModal.vue` 653→276, extracting `group-control/` and `add-device/` subcomponents (including the selection state machine); behavior and copy unchanged
- Task tickets `tasks/T-429`–`T-432`

## 1.26.1 - 2026-11-08

**Cast encoders no longer "fake-supported"**

- **Problem**: the settings offer H.265 / AV1 encoders, but the web player only parses H.264 Annex-B and only builds `VideoDecoder` configs with `avc1.*`, so selecting them goes straight to a black screen
- **Capability probing**: new `utils/webcodecs-support.js` probes avc1.42E01E / hvc1.1.6.L93.B0 / av01.0.05M.08 with `VideoDecoder.isConfigSupported` and caches the result; it also distinguishes "the player doesn't implement it" from "the browser can't decode it"
- **Dropdown greying**: undecodable encoder entries are disabled and annotated with the reason ("(web only supports H.264)" / "(browser cannot decode)"); help text switches accordingly
- **Auto-fallback**: H.265/AV1 selections from historical settings or share links automatically fall back to an available encoder after probing completes, with one warning popup; when the device only offers undecodable encoders it explicitly warns "casting will be black"
- Covers both the mirror-cast and camera-cast encoder selectors; task ticket `tasks/T-428`

## 1.26.0 - 2026-11-08

**Read-only share links (new)**

- **Share tokens**: administrators can generate time-limited read-only links (1/8/24/72 hours, default 24 hours, cap 30 days); the server stores only `sha256(token)`; the plaintext is returned once at creation; revocable at any time (`services/share-tokens.js`)
- **Access gate**: without an admin session it falls back to the `cloud_phone_share` cookie; viewers only allow `GET/HEAD`, write operations get 403 `viewer_forbidden`, and they cannot access `/api/share*` or `/api/auth*` (preventing share credentials from self-renewing or changing the password); the only write whitelist is `POST cast/start` and `DELETE cast/stop` (necessary to watch the picture)
- **Landing page**: `GET /api/share/redeem?token=` 302s back to the console and sets an HttpOnly + SameSite=Lax + Max-Age cookie; expired links go to `/?share=invalid`
- **WebSocket**: viewers can connect to cast and watch; control frames are always dropped and answered with `control-denied(reason=viewer)` (video frames and RESET_VIDEO pass), the ADB terminal is directly `close 4403`
- **UI**: a "Share" tab on the settings page (generate / copy one-time link / list / revoke); in viewer mode a top read-only banner, the group-control entry is hidden, add-device/disconnect/clear-log/save-settings/change-password are all disabled, and the workspace keeps only screenshot and cast watching

**Other**

- Five-language `share.*` / `access.*` copy (378 keys each, identical key sets)
- Task tickets `tasks/T-424`–`T-427`

## 1.25.1 - 2026-11-08

- **Lease list endpoint**: new `GET /api/devices/control` returns all occupied devices at once (`mine` computed by requester session); gallery badges no longer send one encrypted request per device (24 devices = 24 requests); when the list is unavailable it falls back to per-device probing
- Task ticket `tasks/T-423`

## 1.25.0 - 2026-11-08

**Device control lease (new)**

- **Lease service**: one in-memory lease per device, TTL 45 seconds, 20-second heartbeat renewal, 15-second sweep; session identity uses the first 12 characters of `sha256(token)`; tokens never appear in logs; supports preemption and records `previousHolder` (`services/device-control-lease.js`)
- **Endpoints**: `GET /api/devices/:serial/control`, `POST .../control/{acquire,release,heartbeat}`; conflicts return 409 + holder + enforced (`routes/device-control-routes.js`)
- **Enforce mode**: only `CLOUD_PHONE_CONTROL_ENFORCE=1` rejects write operations; the default advisory mode fully leaves the single-user flow unaffected
- **Wiring**: cast control frames (dropped and answered with `control-denied`, RESET_VIDEO/video frames pass), ADB terminal (`close 4403`), install/freeze/uninstall/upload/stop-app get 409 before receiving stream or executing (`services/control-guard.js`)
- **Frontend**: entering the workspace automatically acquires the lease, 20-second heartbeat, released on leave; device cards show "Controlling/read-only" badges; the toolbar control button has four states + two-step confirm preemption; in read-only mode navigation/volume/rotation are greyed out, screenshot and files are unaffected
- **Fix**: `ws.close(4403, <long Chinese text>)` exceeding the 123-byte reason limit threw `RangeError` and left the connection open; now trimmed by UTF-8 code points with a `terminate` fallback

**Other**

- Five-language `devices.control.*` 15 keys filled in (341 keys each, identical key sets)
- Task tickets `tasks/T-420`–`T-422`

## 1.24.0 - 2026-11-08

**Performance and transfer**

- **File streaming**: downloads changed from "whole-file base64 into encrypted JSON" to `createReadStream` chunked responses; uploads changed to `pipeline` streaming to disk then `adb push`; a 100 MiB download peaks at 1.10× file size under `--max-old-space-size=256`, five failure paths leave zero temp-file residue (`services/device-files-transfer.js`, `utils/protected-http.js`, `routes/device-files-routes.js`)
- **Upload limit fix**: `UPLOAD_PATH_PATTERN` missed `/files/upload`, so 5 MiB uploads were blocked as 413 by the 1 MiB JSON limit before reaching the route (`utils/http.js`)
- **Upload error semantics**: target directory missing 404, parent not a directory / missing path / empty body 400, over limit 413; no longer all 500

**Frontend delivery**

- **Font self-hosting**: Google Fonts external links removed, switched to a system font stack; CSP `style-src`/`font-src` no longer allow googleapis/gstatic; offline and intranet environments no longer fall back fonts
- **i18n fill-in**: the missing 35×3 `devices.addDeviceModal.*` keys in ja-JP / ko-KR / zh-TW and en-US's `qr.imageTitle` all filled; all five languages at 326 keys with identical key sets, zero runtime `Not found` warnings
- **Visual convergence**: primary buttons merged into a single source (tokenized height/radius/font size/transition/focus ring); offline device cards changed to 16/10; ADB status strings localized to Chinese

**Platform hardening**

- **Android**: `allowBackup=false`, backup rules fully exclude cloud-backup and device-transfer; `network_security_config` trusts only system CA (the debug variant allows user CA for packet capture); cleartext is kept with the reason documented — both client and backend are http only, and a blanket ban would fail to connect to devices
- **Docker**: front and back images run as non-root uid 10001, data directory externalized to `/data`; compose (including the build variant) adds `no-new-privileges` and `cap_drop: ALL`; new root `.dockerignore` so `.env` and the 1.8G reference repo are no longer baked into the image

**Docs**

- Task tickets `tasks/T-411`–`T-416`; `docs/security-and-ux-hardening.md` adds v1.24 progress and verification data

## 1.23.0 - 2026-11-07

**Security hardening**

- **Login rate limiting**: per-IP 5 attempts/5 minutes → 15-minute lock with exponential backoff to 60 minutes, global 20 attempts/10 minutes; `429` + `Retry-After`, bucket cleared on success (`backend/node/src/services/login-throttle.js`)
- **Session cookie**: `Max-Age` defaults to 30 days (`AUTH_SESSION_DAYS` configurable), conditional `Secure`, constant-time signature comparison (`services/auth-service.js`, `utils/request-https.js`)
- **Request boundaries**: JSON 1 MiB / upload 256 MiB, over limit gets `413` and drains the connection; `requestTimeout` / `headersTimeout` / `keepAliveTimeout` (`utils/http.js`, `index.js`)
- **Origin validation**: CORS explicit whitelist; WS handshake validates `Origin`, `maxPayload` 4 MiB, concurrency caps terminal 4 / device 32 / cast 64 (`utils/http.js`, `middleware/ws-auth.js`, `ws/device-websocket-server.js`)
- **Data and logs**: data directory `0700`, key and database `0600`; logs add an `actor` column and length truncation (`services/auth-store.js`, `services/local-persistence-logs.js`)
- **Device apps**: package name whitelist validation, install temp package random name + `0600` (`services/device-apps-mutate.js`, `routes/device-apps-routes.js`)
- **Frontend delivery**: unified security response headers, self-signed certificate persisted and reused (`frontend/web/server.mjs`, `tls-self-signed.mjs`)
- **CSP compatibility**: vue-i18n JIT compilation enabled, messages no longer use runtime `new Function`, avoiding white screen under CSP (`vite.config.js`)

**UI and experience**

- **Design tokens**: font size/line height/spacing/radius/shadow/motion/focus ring/stage background filled in; the undefined `--radius-sm` fixed (11 sites take effect)
- **Readability**: primary color #15803d, secondary green #166534 (white text 5.02:1); 24 green-text sites switched to `--success-text`; focus rings added where `outline: none`
- **Layout**: gallery `minmax(240px, 320px)` centered, preview 3/4; modal `max-height`, ≤560px becomes a bottom sheet; tablet breakpoint sidebar 425px → 140px, buttons no longer wrap
- **Cast**: new `CanvasFitLayout` proportional fit; fixes picture stretching and touch offset under non-proportional windows
- **Loading and empty states**: new skeleton screens and icon-bearing empty-state components; first paint and starting states are no longer blank

**Docs**

- New `docs/security-and-ux-hardening.md` (24 security defect + 26 UI defect registers, benchmark matrix, three-version WBS, measured data)
- Task tickets `tasks/T-400`–`T-410`

## 1.22.5 - 2026-08-02

- **Operation log pagination**: `GET /api/logs` supports `limit` / `beforeId` page fetching; login no longer ships the whole log bundle
- **Web / Android**: the log page loads one page on first paint with "load more"; Android writes to and paginates server-side logs in sync
- **Android / project version**: `1.22.5` (versionCode 1230)

## 1.22.4 - 2026-08-01

- **Multi-app title bar fix**: double-click back/minimize/close no longer triggers maximize or restore
- **Android / project version**: `1.22.4` (versionCode 1229)

## 1.22.3 - 2026-08-01

- **Multi-app virtual display watchdog**: real-time detection of whether the app is still on the virtual display; if it moves to the main screen it is automatically pulled back to the virtual display; if it has exited, the window is closed in sync
- **Running-state API**: `/apps/:pkg/running` adds `onVirtualDisplay` / `displayIds`
- **Android / project version**: `1.22.3` (versionCode 1228)

## 1.22.2 - 2026-08-01

- **Multi-app dynamic frame rate**: the topmost (focused and not minimized) window 60fps, the rest 30fps; focus changes dynamically adjust via type-101
- **Android / project version**: `1.22.2` (versionCode 1227)

## 1.22.1 - 2026-08-01

- **Multi-app close-window stops app**: clicking X first exits normally (`stop-app`), then `force-stop`; avoids `noVdDestroyContent` migrating the app to the tablet main screen
- **Close-window doesn't block UI**: the window closes immediately; stopping the app and tearing down the virtual display completes in the background
- **API**: new `POST /apps/:pkg/stop`; app management "Force stop" still uses `/force-stop`
- **Android / project version**: `1.22.1` (versionCode 1226)

## 1.22.0 - 2026-08-01

- **Icon load progress**: the Start menu / app management shows a package name or icon extraction progress bar when icons are missing; when icons exist it syncs silently in the background, no longer blocking the UI
- **Per-device icon cache increments**: Icon Helper adds `iconHash`; the server caches icons per device, pulling only uncached / changed packages, cleaning cache on uninstall and shipping to Web / Android
- **Android alignment**: the Start menu and app management add an authorization popup and progress bar; lists can display server-shipped icons
- **Message copy fix**: "Always allow install" no longer falsely reports "service app not installed"; only when the user turns off install does it show package-name-only prompts
- **Android / project version**: `1.22.0` (versionCode 1225)

## 1.21.4 - 2026-08-01

- **Sponsorship entry changed to Afdian (爱发电)**: WeChat/Alipay QR codes removed; the links table and sponsorship section now uniformly point to [ifdian.net/a/yiyifred](https://ifdian.net/a/yiyifred)
- **Sponsorship via Afdian**: removed WeChat/Alipay QR codes; links table and sponsorship section now point to Afdian
- **Project version**: `1.21.4`

## 1.21.3 - 2026-07-30

- **Android group-control selection bar fix**: select-all / clear buttons remove Material inset clipping; text displays fully
- **Android / project version**: `1.21.3` (versionCode 1224)

## 1.21.2 - 2026-07-30

- **Android group-control picture ratio**: contain-fit by the video's true aspect ratio with letterboxing, avoiding stretching across device models
- **Group-control session reuse**: adding/refreshing the device list does not reconnect sessions already casting; if the WebSocket is open it only rebinds the Surface; DiffUtil incremental slot updates
- **Android / project version**: `1.21.2` (versionCode 1223)

## 1.21.1 - 2026-07-30

- **Windows adb forward 10013 fix**: the local port is first probed for bindability, avoiding Hyper-V exclusion ranges; on failure it automatically switches ports and retries
- **Android group-control touch**: tapping a device picture controls the remote device; tapping blank areas scrolls the list up/down; in batch mode the master control touch follows devices in sync
- **Group-control status bar**: error copy shortened and at most two lines, avoiding bottom clipping
- **Android / project version**: `1.21.1` (versionCode 1222)

## 1.21.0 - 2026-07-30

- **Android group control aligned with Web**: casting starts immediately after adding a device; adaptive grid (1 column on narrow screens / about 2 columns on phones / multiple columns on tablets); the startup process shows an overlay log; power/volume go through the `screen-on` / `volume-*` control channel
- **Group-control UI slimmed**: compact top bar and action bar, selected outline cards and check states; bottom navigation labels shrunk to 10sp to reduce text clipping
- **ADB terminal enhancements**: session cookies attached to terminal/JPEG/cast WebSockets; fixed the reconnect-button type-conversion crash; new Termux-style extra keys bar and soft keyboard input
- **Multi-app taskbar**: when apps are too many it automatically switches to icon-only chips, leaving space for the tray
- **Android / project version**: `1.21.0` (versionCode 1221)

## 1.20.4 - 2026-07-30

- **Android multi-app window drag/resize fix**: drag gestures no longer rebind the touch listener for the whole window, avoiding window jumps and resize interruptions; title bar height converted by density; resize edges hidden when maximized; edge hot zones enlarged
- **Android / project version**: `1.20.4` (versionCode 1220)

## 1.20.3 - 2026-07-30

- **Android workspace top bar refactor**: the top bar is back, device name, files/apps/terminal, start, and the cast mode dropdown; video/audio and other setting tabs move down to a separate second bar
- **Android version aligned with project**: `versionName` changed to the same semantic version as the project **`1.20.3`** (versionCode 1219)

## 1.20.2 - 2026-07-30

- **CI**: pushes to `main` whose commit message contains `#android` skip Docker image build and push; manual `workflow_dispatch` still packages

## 1.20.1 - 2026-07-30

- **Android multi-app date-time aligned with Web**: the taskbar clock uses zh-CN `HH:mm:ss` / `yyyy/M/d`; the calendar header is `M月d日, 星期X` + ICU lunar calendar; the month grid and solar-term sublabels are completed
- **Popover screen adaptation**: the Start menu / quick settings / clock panel widths and heights are limited to the usable area above the taskbar; when space is insufficient they compress and can scroll
- **Android App version**: `0.14.1` (versionCode 1217)

## 1.20.0 - 2026-07-30

- **Android multi-app casting**: the device workspace adds a "multi-app" mode, embedding a Win11-style desktop (wallpaper, centered taskbar, Start menu, draggable windows, per-window independent virtual display casting)
- **Fullscreen desktop Activity**: the Start menu's "fullscreen / exit fullscreen" switches between the embedded canvas and a standalone landscape desktop; quick-settings three-column tiles and the clock/notifications panel pop up anchored to the taskbar
- **Workspace landscape/portrait layout**: portrait stacks vertically (settings on top, canvas below); landscape splits left/right; adapts on rotation without interrupting the cast
- **Android App version**: `0.14.0` (versionCode 1216)

## 1.19.2 - 2026-07-29

- **Android Material 3 UI upgrade**: the console and login pages uniformly use the Material 3 theme palette and component styles (Surface / OnSurface / Outlined inputs)
- **Bottom navigation bar optimization**: console navigation fixed at the bottom, using the Material 3 `BottomNavigationView` style, active indicator and divider, adapting to gesture-area insets and keeping tabs after rotation
- **Android App version**: `0.13.2` (versionCode 1215)

## 1.19.1 - 2026-07-29

- **Android group-control missing icons fix**: the bottom-navigation group-control tab switches to the valid MDI icon `account-group`; the group-control action bar (power/volume/apps/batch mode) and add-device button get icons; device slots without screenshots show a placeholder icon
- **Android App version**: `0.13.1` (versionCode 1214)

## 1.19.0 - 2026-07-29

- **Android companion app features aligned with Web**: the bottom navigation adds group-control and log tabs; the device workspace adds file management, app management, and ADB terminal entries
- **File management**: browse device directories, download to the local machine, upload files to the device
- **App management**: list search, install APK, details (uninstall/freeze/extract APK/force stop/open data directory)
- **ADB terminal**: WebSocket connects to `adb shell -tt`, supporting ANSI color output and reconnection
- **Activity log**: in-memory log panel, filtered and searched by level/category
- **Group control**: multi-device grid, screenshot previews, power/volume broadcast, batch uninstall, master-slave batch control mode
- **Platform expansion**: add-device supports HarmonyOS (鸿蒙) USB and Apple WDA connection flows; new JPEG/MJPEG cast players (iOS/HarmonyOS)
- **Android App version**: `0.13.0` (versionCode 1213)

## 1.18.2 - 2026-07-29

- **Startup and icon-load exception fixes**: `/health` becomes an anonymous readiness probe, `/api/public/preferences` allows unauthenticated access; the frontend gives clear errors on empty responses/bad JSON instead of throwing `Unexpected end of JSON input` directly

## 1.18.1 - 2026-07-29

- **Multi-app stretch/maximize virtual-display desync fix**: after a window size change it now compares against the "last sent" VD size before sending `RESIZE_DISPLAY`, avoiding misjudged skips by the prematurely updated window.vd*

## 1.18.0 - 2026-07-29

- **Multi-app Start-menu fullscreen**: below the app list (where the power key is) adds "fullscreen / exit fullscreen"; consistent with normal casting, it calls the Fullscreen API (`navigationUI: hide`) on the device workspace to hide the browser address bar

## 1.17.1 - 2026-07-29

- **App-management browser-cache fix**: opening the top "app management" first opens the list from IndexedDB instantly, then soft-refreshes in the background; no longer forcibly clears then pulls everything from the network; lists can display cached icons and names

## 1.17.0 - 2026-07-29

- **Multi-app close-window kills process**: closing a multi-app window, besides tearing down cast/virtual display, calls `am force-stop` to force-kill the corresponding app process, avoiding leftover processes

## 1.16.0 - 2026-07-29

- **Multi-app picture output (Huawei (华为) etc.)**: scrcpy-server writes CSD (SPS/PPS) into the stream at `INFO_OUTPUT_FORMAT_CHANGED`; the frontend caches parameter sets and inlines them before keyframes, avoiding WebCodecs black windows (canvas stuck at 300×150)
- **Aligned with original scrcpy**: the multi-app path comments and options align with `--new-display` + `--start-app`; H.264 decode errors only escalate to a prompt after the picture has appeared
- **Device online pre-warms app cache**: once online it uses ADB to pull package names into the browser IndexedDB; after consent Icon Helper fills in names/icons; the Start menu and app management preferentially read the cache
- **Local persistence**: theme, language, settings, operation logs, Icon Helper authorization etc. sync via the backend SQLite (`/api/local-persistence`), reducing pure localStorage dependency

## 1.15.3 - 2026-07-28

- **Log panel scroll fix**: long lists are no longer squeezed by the flex layout and can scroll normally

## 1.15.2 - 2026-07-24

- **Multi-app smoothness aligned with original scrcpy**: proxy keyframe detection changed to O(1), only looking at the first NAL (avoiding large-IDR byte-by-byte scans blocking Node); the transport layer almost never drops P frames (threshold 16MB, close to the original not dropping encoded packets)
- **Annex-B player**: one MediaCodec buffer per `decode()`; the display layer keeps only the latest frame (same as desktop `sc_frame_buffer`); multi-app bitrate aligned with the original default **8Mbps / 60fps / I=10s**

## 1.15.1 - 2026-07-23

- **Multi-app stuck on "creating virtual display" fix**: in web mode after nohup, `waitForCastSessionReady` misjudged failure causing idle waiting; `cast/start` has a 45s frontend timeout
- **Start-menu instant window opening**: clicking an app creates the window immediately, no longer waiting for the orientation query; orientation info is filled in the background
- **Resize no longer mis-closes windows**: when adb/`dumpsys` is uncertain it is not treated as app exit; exit detection is paused during resizing; stream interruption reconnects in the same window (up to 3 times); `noVdDestroyContent` enabled

## 1.15.0 - 2026-07-23

- **Multi-app restored to shared scrcpy-server**: the "per-window multi-port / multi-process" homegrown scheme is withdrawn (adb forward 10013, wrongly killed processes); back to the original design — one web `:8886` process per device, multi-window reuse + independent virtual display / WebSocket
- **Multi-app smoothness**: removed the player's "wait for I frame after dropping P frame" freeze; the first frame no longer forces `RESET_VIDEO`; the proxy backlog drop threshold raised to 2MB; encoding parameters aligned with mirroring (60fps / 5Mbps / I=10s)
- **Stability**: web-mode adb shell (nohup) exit no longer wrongly deletes the session; local forward ports moved to 37100+, avoiding common Windows reserved ranges; the `pkill` command is passed as a whole sentence
- **Login session persistence**: sessions are written to SQLite; cookies remain usable after service restarts; cookie/token validity **150 days (about 5 months)**; changing the password immediately clears all sessions
- **Silent login recovery**: on 401 it first pulls the encryption key back with the cookie, then tries the remembered password; only when both fail does it show the login page

## 1.14.9 - 2026-07-23

- **Multi-app black-window fix**: the Annex-B player splits by NAL and assembles access units (MediaCodec often packs SPS+PPS+IDR in the same buffer); previously the whole packet was treated as the first NAL and returned early, losing the IDR and leaving the canvas at the default 300×150
- **Real-device verification**: TGR-W10 multi-app opened LangEasyLexis; canvas 1080×1920 produced picture normally

## 1.14.8 - 2026-07-23

- **Multi-app stuck on "starting virtual display" fix**: the prompt ends immediately after `cast/start` returns (no longer counting "waiting for first frame decode" as starting); the connection is ready once it receives `scrcpy_initial` / video stream / 700ms fallback
- **Picture output**: requests a keyframe after receiving video; type 101 handling ensures the WebSocket stays in session clients; the player is compatible with 3/4-byte NAL start codes

## 1.14.7 - 2026-07-23

- **"Starting virtual display" stuck fix**: when the VD is already created on the device but it keeps waiting, it now ends the starting state upon receiving the first Annex-B video packet (no longer dead-waiting for the canvas first frame)
- **WebCodecs**: supports both 3-byte / 4-byte NAL start codes; when connected but no picture yet it prompts "virtual display connected, waiting for first frame…"

## 1.14.6 - 2026-07-23

- **Virtual display startup aligned with original scrcpy**: `start_app` immediately after VD creation (the original client sends START_APP as soon as the control channel is ready; the server waits for the VD id ≤1s); the server's artificial **3.5s+2.5s** delay and the frontend's **2.8s** second START_APP are removed; window opening is noticeably faster
- **Fewer soft restarts**: when type 101 has already been prefetched successfully it is no longer re-sent on `scrcpy_initial`

## 1.14.5 - 2026-07-23

- **Type 101 loss causing no picture fix**: client frames are buffered immediately after the WebSocket upgrade (previously CHANGE_STREAM_PARAMETERS sent by the browser during `await` platform detection were lost); the first `scrcpy_initial` still sends stream parameters once, subsequent ones are not re-sent to avoid an encoder storm

## 1.14.4 - 2026-07-23

- **Type 101 storm stutter fix**: after receiving `scrcpy_initial`, if stream parameters have already been sent they are no longer force-resent; retries changed to at most 1; the second START_APP is removed to avoid the encoder repeatedly soft-reconfiguring
- **Virtual display bounds**: type 101 writes the real VD width/height (e.g. 1080×1920) instead of using `1920x0`

## 1.14.3 - 2026-07-23

- **Smoothness / transport hot path**: the proxy detects Annex-B **zero-copy** (previously `Buffer.from` copied whole ArrayBuffer frames); when the browser WS backlog exceeds 512KB it drops stale video frames, avoiding progressive stutter
- **Decode drawing**: the WebCodecs canvas draws 1:1 at video resolution, CSS-scaled; on backlog it drops only P frames and waits for the next IDR; multi-app **60fps / 16Mbps / I frame 2s**
- **Fewer stutter sources**: type 101 retries reduced to 3, stopping on receiving video; resize debounce 500ms; WebSocket disables perMessageDeflate; binary distribution takes the Annex-B fast path

## 1.14.2 - 2026-07-23

- **Smoothness overhaul**: the WebCodecs player no longer marks every frame as a keyframe (IDR=`key` / others=`delta`), eliminating severe stutter even in a single window
- **Transport hot path**: the proxy skips per-frame parsing/logging for Annex-B video; device-side scrcpy logs changed to INFO
- **Bitrate aligned with original**: multi-app restored to **60fps / 8Mbps**; the virtual display encodes stably at the 1080p tier (windows only scale the preview)

## 1.14.1 - 2026-07-23

- **Cannot create new virtual display fix**: a lost type 101 before the proxy is ready is no longer skipped; after receiving `scrcpy_initial` it is force-resent, retried at short intervals until the first frame
- **Multi-app stutter**: 30fps / 2.5Mbps per window; VD long side aligned to about 1080; resize debounce 350ms; staggered consecutive window openings

## 1.14.0 - 2026-07-23

- **Multi-app default window**: height fills the canvas (up to the taskbar), width computed by the `1920×1080` / `1080×1920` ratio
- **Resize syncs virtual display**: `flex_display` enabled; manual window resizing sends `RESIZE_DISPLAY` to sync the VD; DPI is auto-derived from resolution (`suggestDpi`)

## 1.13.2 - 2026-07-23

- **First-frame timeout fix**: the WebSocket proxy buffers the device-side `scrcpy_initial` before `open` (previously it was lost before the message listener was registered, so the pipeline never started and only START_APP being dropped was seen)
- **Type 101 handoff**: seamless prefetch → proxy switch; the frontend retries stream parameters once shortly after open

## 1.13.1 - 2026-07-23

- **Wrong scrcpy-server push fix**: the stale `linux/` jar is no longer preferred; Windows hosts push the local `windows/` build; packaging writes all three platform directories in sync
- **Jar hot update**: when the on-disk jar hash changes the device-side session is force-rebuilt, avoiding reusing the old process where two windows still share one screen
- **Diagnostic logs**: `cast.start`/`adb.push` output jar path/size/mtime/sha; type 101 logs parse `new_display`/`start_app`; the server records each `WsCastSession` and softReconfigure decisions

## 1.13.0 - 2026-07-23

- **Multi-app independent virtual display hardening**: the modified scrcpy-server force-rebuilds capture when `start_app` changes; breaks the type 101 ↔ `scrcpy_initial` loop; the encoder joins after stop, avoiding multi-window soft-reconfigure merging onto the same virtual display
- **Default virtual display resolution**: `1920×1080` / `1080×1920` by app landscape/portrait (fixed VD; windows only scale the preview)
- **Default window layout**: new windows dock above the bottom taskbar, default size smaller than the desktop usable area
- **API**: `GET /api/devices/:serial/apps/:pkg/orientation` infers the startup orientation

## 1.12.0 - 2026-07-22

- **Start-menu instant open**: the app list and icons are written to the browser IndexedDB, with the fingerprint in localStorage; the network is only pulled on first run/fingerprint change, and cache hits display instantly
- **First-run forced load**: the first entry into multi-app (no local icon cache) pops up the Icon Helper progress window and force-re-extracts/re-pulls the list, avoiding an empty menu
- **Empty-list fix**: fixed the Start menu `serial` double-Ref causing request failure; app management no longer waits for Icon Helper to finish before pulling the package list
- **Pre-warm writes cache**: entering the multi-app desktop and completing Icon Helper prefills the browser cache; when the fingerprint matches during sync, icon downloads are skipped
- **API**: `GET /launcher-apps` returns `fingerprint`; `icon-helper/ensure|extract?force=1` supports forced re-extraction

## 1.11.0 - 2026-07-22

- **Multi-app per-window virtual display fix**: force-rebuilding the scrcpy session while consumers still exist is forbidden (avoiding killing the first virtual display when opening a second window); each WebSocket is bound to an independent displayId; virtual displays use unique names
- **Cast stability**: web multi-pipelines disable mutually preempting CleanUp; windows `cast/start` after `onMounted`, correctly releasing the consumer on failure; the `cast/start` response carries this window's `new_display`/`start_app` parameters
- **App exit detection**: recognizes Activities on the virtual display (`displayId>0` etc.), reducing mis-closed windows

## 1.10.0 - 2026-07-22

- **Icon Helper**: the progress popup no longer appears after the first authorization/extraction completes; new app icons sync continuously in the background; the Start menu displays the cache directly
- **Multi-app windows**: real-time detection of whether the app still has a visible Activity; the corresponding window closes automatically after exit

## 1.9.0 - 2026-07-22

- **Icon Helper acceleration**: extracts the app list and icons immediately after ensure succeeds; when the fingerprint matches it skips reinstall/re-extraction and displays directly using the host cache
- **Change detection**: the device side listens for install/uninstall/update and auto-re-extracts; the host syncs by `manifest.json` fingerprint, pulling only missing icons
- **Multi-app pre-warm**: entering the multi-app desktop pre-warms Icon Helper in the background; the Start menu prefers the cache when opened, with periodic sync

## 1.8.0 - 2026-07-22

- **Web / multi-app windows**: after launching an app from the Start menu a Win11-style window opens (title bar back/icon/name, minimize/maximize/close, draggable and resizable); the taskbar shows opened apps
- **Per-window independent virtual display**: each window establishes its own scrcpy WebSocket and runs `start_app` on an independent virtual display; resizing syncs `RESIZE_DISPLAY`; closing a window releases that cast, and device-side scrcpy is stopped only after all are closed
- **Backend**: `cast/start` supports multiple consumers reusing the same scrcpy session; `cast/stop` releases by reference count; scrcpy-server creates an independent cast pipeline per WebSocket client
- **Virtual display failure handling**: creating a virtual display automatically downgrades by removing permission flags like TRUSTED; if it still fails it pushes `cast_error` to the frontend, and the multi-app window pops up an explanation (Android 15 / Huawei (华为) etc. missing ADD_TRUSTED_DISPLAY), with the options to close the window, retry, or switch to mirror casting

## 1.7.0 - 2026-07-22

- **Web / app icon service**: the Start menu and app management ask whether to install the tiny Icon Helper on first use; after two refusals it stops popping up; settings → account can change to "ask / always allow / don't install"
- **Android**: new `backend/source/android` Icon Helper (`com.cloudphone.iconhelper`), extracting names/icons to `Android/data`; the precompiled APK is at `backend/bin/android/`
- **Backend**: `/api/devices/:serial/icon-helper/{status,ensure,extract,progress}`; icons are pulled from the helper and cached; when installation is refused only package names are returned

## 1.6.0 - 2026-07-22

- **Web / login**: new "remember password"; on startup and session expiry it automatically tries the remembered password; on password change or validation failure the memory is cleared and it returns to the login page
- **Web / multi-app Start menu**: the "pinned" title and the "back to mirror cast settings" button are removed (change password / exit multi-app still work via the top-bar mode switch)

## 1.5.0 - 2026-07-22

- **Web / multi-app Start menu**: Win11-style Start menu, top search + adaptive app grid (icon/name); search results are a strip list; apps come from the device's LAUNCHER activities
- **Backend**: new `GET /api/devices/:serial/launcher-apps`; the app icon cache is extracted into a shared module

## 1.4.0 - 2026-07-22

- **Web / multi-app quick settings**: the WiFi+volume popover connects to real-time device state (refreshed every second); keeps the Wi‑Fi / Bluetooth / airplane mode tiles, showing toggles and connected SSID/device name; volume and brightness sliders are read-write, greyed out when unsupported; icons unified to Iconify
- **Backend**: new `GET/POST /api/devices/:serial/quick-settings`

## 1.3.1 - 2026-07-22

- **Web / multi-app notifications**: after opening the date-time popover, device notifications refresh in real time every second (stops on close); app icon extraction and cache enhanced, lightweight polling avoids repeated APK pulls

## 1.3.0 - 2026-07-22

- **Web / multi-app casting**: the notification center syncs notifications from the device (`dumpsys notification`), showing app icon, title, and content, with manual refresh
- **Backend**: new `GET /api/devices/:serial/notifications`, parsing notifications and caching app APK launch icons

## 1.2.1 - 2026-07-22

- **Web / multi-app casting**: the date-time popover aligned with the Win11 notification center style (double-rounded panel, lunar calendar in traditional uppercase such as 廿五); the popover outer frame and extra notification-area icons removed, the calendar drops the prev/next month buttons

## 1.2.0 - 2026-07-22

- **Web / multi-app casting**: the mirror cast mode dropdown adds "multi-app cast"; entering hides the left settings bar and shows a full-width Windows-style desktop canvas on the right
- **Web / Win11 taskbar (first version)**: Start menu, WiFi+volume combined quick settings, time/date and calendar notification center; the top can switch back to mirror casting

## 1.1.0 - 2026-07-22

- **Web / add device**: the Android section adds "direct connect"; enter IP + ADB port (e.g. ReDroid 5555) to `adb connect`
- **Web / device gallery**: when there are many devices the gallery area scrolls vertically instead of being clipped
- **Backend / direct connect**: only connects the user-specified port, no longer scanning port ranges, avoiding many offline devices from mis-connections
- **Android companion app**: the add-device dialog supports direct connect in sync
- **CI**: every push to main builds and pushes Docker images

## 1.0.3 - 2026-07-22

- **Web / fix**: on session expiry (401 / Valid session required) it automatically redirects to the login page instead of only popping a Toast
- The API layer uniformly detects unauthorized responses and clears the local session; duplicate error prompts related to session expiry are suppressed

## 1.0.2 - 2026-07-22

- **Web / mobile navigation**: the console becomes a bottom tab bar (devices / group control / logs / settings), removing the side menu
- On mobile, logout moves to settings → account; theme switching stays in settings → appearance (the desktop sidebar is unchanged)

## 1.0.1 - 2026-07-22

- **Web / login page**: after the password has been changed, the "default initial password: admin" and "enter the current password and set a new login password" prompts are no longer shown

## 1.0.0 - 2026-07-22

- **Web / UI 1.0**: site-wide unified Naive UI shell — shared `UiButton`, `ShellSegmentTabs`, `PageHeader`, `HelpHint`, `PanelAlert`
- Login/change-password pages refactored: `NForm` + `NInput`, mobile-friendly layout; `AppShell` / `AppProviders` split, fixing the `useMessage` white screen without a Provider
- Settings page unified: segment tabs + `NSelect` / `NInputNumber` / `NTag`; the log page has segment filters and `NInput` search
- Group control, add device, and other dialog buttons unified to `UiButton`; global Toast feedback (`useAppFeedback`)
- Naive theme extended: Form, Input, Tabs, Tag aligned with Cloud Phone CSS variables

## 0.16.0 - 2026-07-22

- **Web / operation log**: the left tabs add a "logs" page, graded Debug / Info / Warn / Error, categorized by authentication, navigation, device, cast, streaming, settings, interface; supports search, filter, and detail expansion
- Site-wide instrumentation: login/logout, tab switching, opening/closing the device workspace, starting/stopping casting, parameter changes, streaming startup logs, toolbar actions, popups and fullscreen, etc.
- Streaming log bridge: scrcpy / HarmonyOS JPEG / iOS MJPEG startup logs are written to the global event log in sync
- **iOS fix**: `runner.js` adds exports for `getWdaPipelineJob` and `serializeWdaPipelineJob`, fixing the WDA pipeline state API startup error

## 0.15.3 - 2026-07-08

- **Docker**: fixed the `sslpsk-pmd3` build failure on arm64; temporarily added build dependencies like `gcc`/`python3-dev`/`libssl-dev` at the pip install stage

## 0.15.2 - 2026-07-08

- **iOS signing**: IPA re-signing switched to the npm `@lbr77/zsign-wasm-resigner-wrapper` (Node WASM), no manual `zsign.exe` placement needed
- **Docker**: the backend image bundles Python 3, `pymobiledevice3`, and OpenSSL, supporting the in-container iOS WDA USB pipeline

## 0.15.1 - 2026-07-07

- **iOS / Windows USB pipeline**: `backend/bin/wda/wda.ipa` + Apple ID signing (zsign) + pymobiledevice3 install; six-step wizard (prepare → log in → sign → install → search device → connect); supports skipping an already-installed WDA
- New APIs: `GET /api/devices/ios/wda/prepare`, `POST /api/devices/ios/wda/pipeline`, `GET /api/devices/ios/wda/pipeline/:jobId`
- Frontend: `AddDeviceApplePanel` rewritten as a wizard progress bar, with environment checks, error logs, and "WDA installed, connect directly"

## 0.15.0 - 2026-07-07

- **iOS / WDA first version**: add-device supports LAN mDNS scanning (`_cloudphone-wda._tcp`) and manual IP connection; `ios-cast` MJPEG casting + touch/navigation keys; the Mac bridge script `tools/ios-wda-bridge.mjs`
- New APIs: `GET /api/devices/ios/discover`, `POST /api/devices/ios/connect`, `DELETE /api/devices/ios/:serial`; the device list merges registered iOS endpoints
- Frontend: `AddDeviceApplePanel`, `useIosCast`; the gallery screenshots and cast workspace adapt to `platform: ios`

## 0.14.5 - 2026-07-06

- Added the Windows HDC dependency `backend/bin/hdc/windows/libusb_shared.dll`, fixing `hdc.exe` failing to start due to missing libusb when connecting HarmonyOS devices over USB

## 0.14.4 - 2026-07-06

- Vendored [WebDriverAgent](https://github.com/appium/WebDriverAgent) into `backend/source/WebDriverAgent`, preparing for later iOS device control and casting integration (not yet wired into the UI)

## 0.14.3 - 2026-06-27

- Fixed HarmonyOS cast touch coordinates not scaling with the picture: ECHO fit rect + normalized mapping to native resolution
- Fixed click offset after landscape/preview rotation: aligns canvas orientation width/height swap; supports rotator preview rotation

## 0.14.2 - 2026-06-27

- HarmonyOS cast touch aligned with ECHO/hdckit: `Gestures.touchDown` / `touchMove` / `touchUp` real-time dragging; `pointermove` feeds back to the device while sliding

## 0.14.1 - 2026-06-27

- HarmonyOS casting captures at the device's native resolution by default (scale=1); `cast/start` returns the device displaySize
- Fixed the cast picture being CSS-stretched flat: the canvas scales proportionally (contain); touch coordinates adapt to the letterbox

## 0.14.0 - 2026-06-27

- HarmonyOS casting: `cast/start` only does fport; the JPEG pipeline starts after the WebSocket connects (aligned with the scrcpy flow)
- Fixed the false "cannot connect to backend API" on HarmonyOS casting: a type mismatch in `isCastRecordingSupported` caused a TypeError
- Optimized the WebSocket upgrade proxy and API error prompts; HarmonyOS WS failures prompt the Docker version requirement

## 0.13.11 - 2026-06-27

- Docker Compose mounts `docker-cloud-phone/data` to the backend `/data` by default, persisting `auth.key` and `cloud-phone.db`

## 0.13.10 - 2026-06-27

- Fixed the Docker backend startup failure: wrong `api-crypto.js` import path in `app.js`

## 0.13.9 - 2026-06-27

- Fixed the Docker production frontend cast stuck on "WebSocket video pipeline ready": the production `server.mjs` adds a `/api/*` WebSocket proxy; `cast/start` pre-starts the scrcpy-server shell

## 0.13.8 - 2026-06-27

- Fixed wireless pairing failures only showing `Request failed.` / "connection scan not executed": now displays the real ADB output and connection attempt details

## 0.13.7 - 2026-06-27

- Fixed the first password change reporting `INVALID_PASSWORD`: clears the leftover session encryption key; the first password change uses a plaintext request; the backend rejects encrypted password-change requests without a session

## 0.13.6 - 2026-06-27

- Docker Linux defaults to **host network**: front and back share the host NIC, supporting ADB LAN and mDNS; Mac/Windows can layer `docker-compose.bridge.yml`
- New `GET /api/host/networks` and a `network` field in the device list/health, enumerating all host NICs
- The Docker backend image pre-installs `android-tools-adb` (apt); the bundled adb is auto `chmod +x`; `CLOUD_PHONE_PREFER_SYSTEM_ADB` prefers the system adb

## 0.13.5 - 2026-06-27

- The Docker/production frontend enables HTTPS by default (self-signed certificate), fixing `ERR_SSL_PROTOCOL_ERROR` on LAN `https://<IP>:5173`
- Supports the `FRONTEND_HTTPS` and `FRONTEND_TLS_SAN` environment variables; the Web Crypto needed for login works under LAN HTTPS

## 0.13.4 - 2026-06-27

- Fixed the Docker-deployed frontend unable to proxy the API: the Compose frontend container accesses the backend via `BACKEND_ORIGIN=http://backend:3000`, no longer misconnecting to `127.0.0.1`
- `env-loader.js` supports the `BACKEND_ORIGIN` environment variable; LAN access to `http://<host IP>:5173` can log in normally

## 0.13.3 - 2026-06-27

- The Docker backend image upgrades to Node 22, restoring the built-in `node:sqlite`, removing `better-sqlite3` and compile dependencies, significantly speeding up multi-arch builds
- The install script's minimum Node version requirement adjusted to 22

## 0.13.2 - 2026-06-27

- Fixed the Docker backend startup failure: `node:sqlite` is only available on Node 22+, switched to `better-sqlite3` for Node 20 image compatibility
- The backend Dockerfile adds native-module build dependencies (python3, make, g++) to guarantee multi-arch builds

## 0.13.1 - 2026-06-06

- Docker Hub image tags use project semver from `package.json` (e.g. `yiyifred/cloud-phone-backend:0.13.1`); CI and `build-multiarch.sh` no longer tag with git SHA
- `IMAGE_TAG` in `.env.example` aligned with app version for compose pulls

## 0.13.0 - 2026-06-06

- Docker multi-arch image builds: `linux/amd64` + `linux/arm64` in GitHub Actions (`docker/build-push-action` platforms + QEMU/buildx)
- Add `docker-cloud-phone/build-multiarch.sh` for local multi-arch push; `DOCKER_PLATFORMS` in `.env.example`
- Docker Hub tags: `:<version>` from `package.json` (e.g. `0.13.0`) plus `:latest`

## 0.12.41 - 2026-06-06

- Default `DOCKERHUB_NAMESPACE` to `yiyifred` in compose files and `.env.example` (fixed project Docker Hub namespace)

## 0.12.40 - 2026-06-06

- Fix Docker Compose env: default `BACKEND_PORT`/`FRONTEND_PORT` in compose files; add `compose.sh` and `docker-cloud-phone/.env.example` for `--env-file ../.env` / symlink workflow
- Document root `.env` vs `docker-cloud-phone/` compose variable substitution in README

## 0.12.39 - 2026-06-06

- Docker configuration moved to `docker-cloud-phone/`: `docker-compose.yml` (Docker Hub pull) and `docker-compose.build.yml` (local build)

## 0.12.38 - 2026-06-06

- New Docker deployment: `docker-compose.yml`, front/back Dockerfiles; ports read `BACKEND_PORT` / `FRONTEND_PORT` from `.env`
- New GitHub Actions: commit messages containing `docker` automatically build and push Docker Hub images

## 0.12.37 - 2026-06-06

- scrcpy upstream sync tools: `compare-scrcpy-upstream.mjs`, `sync-scrcpy-from-upstream.mjs` (cross-platform, keeping the ws/ modification manifest); `sync-scrcpy-source.mjs` forwards to the new scripts
- Confirmed `projects/scrcpy` v4.0 is aligned with the `backend/source/scrcpy` official baseline

## 0.12.36 - 2026-06-06

- Fixed scrcpy-server reported as not found despite the file existing in Termux and similar environments: multi-path probing (linux first, `.jar` suffix, `CLOUD_PHONE_ROOT` / `cwd` upward search)
- `/health` and cast-failure responses return `scrcpyServer` diagnostic info

## 0.12.35 - 2026-06-06

- Termux skips the scrcpy-server automatic Gradle compile; when missing it prompts to git pull to sync the precompiled jar in the repo

## 0.12.34 - 2026-06-06

- Committed the precompiled modified `scrcpy-server` (windows / linux / macos); Termux and similar environments no longer need local Gradle compilation
- Committed the Windows `scrcpy.exe`; Android app cast startup overlay and connection log overlay

## 0.12.33 - 2026-06-06

- Removed the extra Android (Termux) connection wizard from the add-device dialog; Termux is still supported as a Linux host via the install script

## 0.12.32 - 2026-06-06

- New **Android (Termux)** host support: the backend recognizes `TERMUX_VERSION` and runs as Linux; adb/hdc paths are auto-detected
- Install script `scripts/install-termux.sh` (`pkg` installs nodejs-lts, android-tools); `install.sh` auto-routes on Termux
- `/health` and `/api/devices` return `host` runtime info

## 0.12.31 - 2026-06-11

- HarmonyOS casting aligned with ECHO/hdckit: `cast/start` establishes the RPC + JPEG pipeline immediately; the WebSocket only subscribes to the frame stream; session-level singleton capture broadcast
- uitest frame protocol (`_uitestkit_rpc_message_head_`) and x86_64 agent ABI detection; `startCaptureScreen` only passes scale
- Web-side fixes: API/WS same-origin proxy, HarmonyOS WS failure doesn't kill the backend session, `useDeviceCast` routing and canvas readiness; WS auth rejection logs

## 0.12.30 - 2026-06-11

- Fixed the HarmonyOS uitest agent path: recognizes `v1.1.0` / `v1.1.10` / `agent.so` and matching files in the directory simultaneously
- HarmonyOS cast parameters converged to `scale` + `quality` (no longer passing scrcpy bitrate/framerate/encoder); `startCaptureScreen` passes scale and JPEG quality
- The workspace shows a dedicated settings panel for HarmonyOS devices; group control auto-converts quality; fixed the HarmonyCastSettings import path

## 0.12.29 - 2026-06-06

- New HarmonyOS (鸿蒙) device support: HDC discovery, `hdc list targets` merged into the device gallery
- HarmonyOS casting: uitest agent + `Captures.startCaptureScreen` JPEG stream, WebSocket pushes frames; touch via Hypium RPC
- The add-device dialog opens the HarmonyOS USB/HDC connection guide; the workspace and group control auto-switch scrcpy / HarmonyOS players by `platform`
- Filed the DevEco Hypium 6.1.0.210 API docs into `backend/vendor/deveco-hypium/`

## 0.12.28 - 2026-06-06

- Fixed multi-device screenshots where an ADB failure triggered `unhandledRejection`; normalized offline/connection-closed errors, transient failures return 503
- Backend screenshot concurrency limit (max 4), reducing multi-device wireless ADB pressure
- Fixed the group-control/multi-cast WebSocket proxy still retrying the local port (`ECONNREFUSED`) after stopping; a TCP probe before startup confirms the forward port is ready
- When casting stops or scrcpy-server exits, the proxy connection aborts immediately and closes clients

## 0.12.27 - 2026-06-11

- Fixed the Web device page clipping card info and preventing scroll when there are many devices (the gallery area scrolls internally)
- Device screenshots changed to visible-area lazy loading with limited concurrency (max 4), making multi-device pages smoother; device info updates in real time with list refreshes

## 0.12.26 - 2026-06-11

- Web group control: after selecting devices a batch action bar appears at the top left (power on/off screen, volume mute/up/down, batch app install/uninstall, master-slave batch control)
- Batch apps: install APKs or uninstall by package name; devices without the app are skipped automatically; a summary popup shows per-device results on completion
- Batch control: choose a master device (yellow); the other selected devices (green) mirror the master's touch and keys in real time; coordinates are relayed scaled by resolution

## 0.12.25 - 2026-06-10

- Web group control: restored the **+** device selection popup (preview images, multi-select, select all), coexisting with in-page direct control
- The popup manages the "added devices" list; clicking outside the cast area in-page toggles "control selected", clicking inside touches directly, no workspace jump needed
- By default all online devices join group control and are selected; newly online devices join automatically; the list and selection state persist separately to localStorage

## 0.12.24 - 2026-06-06

- Fixed group-control casting occasionally stuck on "video pipeline ready" with no picture: startup completes only after the first frame, retrying on a 30-second no-first-frame timeout
- Group control limits concurrent cast/start (max 2), avoiding repeated starts interrupting sessions; stream parameters are re-sent after receiving scrcpy_initial
- The backend extends the scrcpy-server shell readiness wait and adds device WebSocket connection retries

## 0.12.23 - 2026-06-06

- Web group-control casting: restored 1080p / 30fps / 4Mbps, multi-device parallel start (staggered delay removed)
- Each cast card shows scrcpy connection logs during the startup phase; card sizes increased for better appearance

## 0.12.22 - 2026-06-06

- Web group-control page: selected devices auto-start multi-way real-time casting (720p / 20fps / 2Mbps), staggered starts to reduce stutter
- Cast cards support touch; resolution degrades by device capability; startup failure automatically tries lower quality

## 0.12.21 - 2026-06-06

- Web group-control page: add device at the top right, a popup selects online devices (supports select all), showing device names and screenshot previews
- Selected devices shown in a grid, individually removable; the selection list persists to the browser localStorage

## 0.12.20 - 2026-06-06

- The Web left navigation adds a **Group Control** tab (between devices and settings), with a placeholder page and five-language copy

## 0.12.19 - 2026-06-02

- The backend ADB lock changed to per-device (serial) grouping: multiple devices can screenshot, cast, and do file/app operations simultaneously; the same device stays serial to avoid ADB conflicts
- When multiple users connect to the same device, WebSocket is concurrent and ADB-type operations queue per device; wireless pairing/connection groups by host

## 0.12.18 - 2026-05-30

- Web / Android device gallery: right-click (Web) / long-press (Android) a device card to view detailed info or disconnect a wireless ADB device
- Backend: `DELETE /api/devices/:serial` runs `adb disconnect`; USB-connected devices return 400 not disconnectable; casting sessions are stopped automatically before disconnect
- The device list adds a `wireless` field identifying wireless connections

## 0.12.17 - 2026-05-31

- Web / Android settings page UI beautification: Hero header, section icons, account stat chip, card-style setting rows
- Web theme color unified to green (`--accent` / `--primary` aligned with `#16a34a`); the settings page removes blue/purple fallbacks

## 0.12.16 - 2026-05-30

- Web device workspace: when not fullscreen the toolbar is fixed at the top of the page, arranged horizontally below the device name; fullscreen still uses the floating toolbar
- Android device workspace: the cast toolbar moves to a full-width bar below the device name, shown during casting; fullscreen mode keeps the bottom floating

## 0.12.15 - 2026-05-30

- Cast startup logs: the backend `cast/start` and `cast/status` return `startupLogs` (adb push scrcpy-server, forward, shell, WebSocket pipeline, etc.)
- Web / Android: after clicking "Start cast", connection logs show on the right cast canvas; they hide automatically after the first frame renders (same canvas whether fullscreen or not)
- Android device workspace: settings left / inline cast canvas right; the fullscreen button can bring an existing session into fullscreen, avoiding repeated `cast/start`

## 0.12.14 - 2026-05-29

- Android fullscreen casting: the toolbox stays resident at the bottom and supports collapse/expand; the canvas letterbox aligns with Web (long edge to long edge, minimizing black bars)
- Android fullscreen casting: fixed touch coordinate mapping after rotation/landscape-portrait switching (back-computed from the TextureView's actual display area and transform)
- Android decoding: reads the crop info from MediaCodec output, using the actual video frame size to update touch/layout

## 0.12.13 - 2026-05-29

- Android settings page aligned with Web: account (password status, session expiry, change password, logout), appearance (language/light-dark theme), refresh interval (1–120 seconds), change server
- The Android device gallery polls the refresh interval from settings; Material3 DayNight and night color scheme
- README Chinese and English: new Android client chapter and Web/Android capability comparison table

## 0.12.12 - 2026-05-29

- Android fullscreen casting: cast parameters aligned with Web/desktop (virtual display presets, `__main__`/`__custom__`, `start_app`, `audioDup` SDK 33+, camera audio buffering, etc.); the camera-mode toolbar supports flashlight and zoom; Material-style UI with enter/fade-out, toolbar auto-hide, live-dot pulse animations
- Android device list: fixed the crash when an async refresh updated the UI after the Fragment was destroyed

## 0.12.11 - 2026-05-29

- Android fullscreen casting: clicking "Start" on the device detail page enters a landscape fullscreen canvas, calling cast/start + WebSocket real-time H.264 decoding; the touch and navigation toolbar aligns with the Web mobile version; the cast UI has rounded panels and an auto-hiding top bar

## 0.12.10 - 2026-05-29

- Android device detail page: top back/device name/start button, cast mode selection and multi-tab cast settings (mirror/camera), parameter structure aligned with Web and persisted per device

## 0.12.9 - 2026-05-29

- Android client icons unified to Community Material (Android-Iconics), aligned with the Web MDI icon style; local vector icon assets removed

## 0.12.8 - 2026-05-29

- The Android device page adds "+" add device: USB listening, pairing code and QR code pairing, aligned with the Web flow

## 0.12.7 - 2026-05-29

- The Android device page aligned with the Web mobile device gallery: horizontal device cards, screenshot polling, pull-to-refresh, and session-encrypted API

## 0.12.6 - 2026-05-29

- Android client: after successful login it enters `ConsoleActivity`; bottom tabs provide "Devices" and "Settings" entries

## 0.12.5 - 2026-05-29

- Android client: the login password is encrypted and stored locally; the next startup auto-verifies and logs in; when the server address changes the old password is cleared

## 0.12.4 - 2026-05-29

- `backend/node/data/` documented as the local key directory (`auth.key`, `cloud-phone.db`), not under version control
- Android client: after the server is online it distinguishes first password change from login by Web logic; fixed the Material input label and placeholder overlap

## 0.12.3 - 2026-05-29

- On first connection the Android client defaults the server address to `.1` of the local subnet (e.g. `192.168.31.32` → `192.168.31.1`), default port `3000`

## 0.11.4 - 2026-05-28

- The device toolbar refactored into the standalone component `DeviceWorkspaceToolbar`, decoupled from the workspace page's cohesive display
- Toolbar positioning made canvas-independent: fixed display by the whole screen's long edge (horizontal long edge → bottom row, vertical long edge → right column)
- Old fullscreen embedded toolbar collapse styles and logic cleaned up; the standalone component now carries all interaction and layout

## 0.11.3 - 2026-05-28

- The fullscreen toolbar adjusted to a fixed vertical layout at the bottom right, with a new bottom-right arrow collapse/expand button
- The `scrcpy` text badge in the cast picture removed, keeping a pure toolbar operation view
- Fixed desktop casting not centered left/right: the player picture restores proportional centered drawing

## 0.11.2 - 2026-05-28

- Fixed touch coordinate offset after rotated preview: pointer coordinates are first inverse-rotated by the rotator angle back to the unrotated coordinate system, then letterbox-cropped and normalized
- Simplified the touch mapping chain: removed duplicate rotation conversions, unified to `mapClientToVideoLocal(..., rotator)` for device coordinates

## 0.11.1 - 2026-05-28

- Fixed the device workspace fullscreen toolbar drag and button press event-handling conflict (avoiding Vite duplicate-declaration errors)
- Fixed top/bottom whitespace in fullscreen: the fullscreen state removes workspace layout spacing and ensures the cast container fills
- Optimized fullscreen preview rotation: 90°/270° swap the rotator width/height to avoid flex shrinkage; the canvas recomputes correctly with the container

## 0.11.0 - 2026-05-28

- The mobile sidebar becomes a collapsible drawer: keeping the desktop vertical arrangement style, devices/settings stacked vertically
- The sidebar bottom area improved: light/dark toggle and logout placed at the bottom, arranged vertically
- Mobile device cards changed to a left/right layout: screenshot on the left, info on the right; the info area becomes one row, two columns (e.g. IP address / product)

## 0.10.7 - 2026-05-28

- New Android "pairing code pairing" flow: guides Developer options -> Wireless debugging -> Pair device with pairing code
- The right side supports entering IP/port/pairing code; after submitting it shows pairing success/failure and connection success/failure
- After pairing it auto-scans and connects to the device port (the connect port may differ from the pairing port)

## 0.10.6 - 2026-05-28

- Widened the bottom button area of the USB connection page, fixing the cramped display caused by insufficient space for the "back" text

## 0.10.5 - 2026-05-28

- Android USB device detection changed to track only new devices: only showing devices newly inserted after opening the USB guide, no longer falling back to showing pre-popup devices

## 0.10.4 - 2026-05-28

- The Android USB guide page layout optimized into left/right columns: plug-in animation on the left, device status list on the right
- The animation adjusted to phone on top + data cable below, aligned to the phone bottom with an up/down movement hint

## 0.10.3 - 2026-05-28

- The "refresh now" button removed from the top right of the device gallery, keeping auto-refresh and error-state retry entries
- The "add device" dialog brand icons changed to Iconify (Android / Huawei / Apple)
- Android device connection entries refined: USB connect / QR code connect / pairing code connect (all unimplemented placeholders)
- Android USB connection changed to an interactive guide: plug-in animation, real-time device status tracking (connected/pending authorization), returning home on completion

## 0.10.2 - 2026-05-28

- Fixed session state inconsistency after backend restart: /api/auth/session returns logged-in only when the session record exists, avoiding false-positive login state causing 401
- The "add device" entry added at the top right of the device gallery; the popup shows Android/HarmonyOS/Apple (greyed out, unimplemented)

## 0.10.1 - 2026-05-27

- All HTTP APIs except login/session/change-password require a valid session cookie; unauthenticated returns 401
- JSON responses uniformly AES-256-GCM encrypted; after successful login the session `encryptionKey` is issued, stored by the frontend in sessionStorage
- The login response is encrypted with a password-derived key; device list, cast, file, app, screenshot, and other endpoint request/response bodies are encrypted
- WebSocket cast/terminal upgrades require the session cookie; large-file PUT uploads still use binary streams (auth only, response JSON encrypted)

### API session auth & encrypted payloads
- Protect all `/api/*` and `/health` except auth bootstrap endpoints
- AES-256-GCM envelopes for JSON; per-session encryption key after login
- WebSocket upgrade requires session cookie; binary upload streams auth-only

## 0.10.0 - 2026-05-27

- The settings page adds an interface language switch, supporting Simplified Chinese, English, Traditional Chinese, Japanese, Korean