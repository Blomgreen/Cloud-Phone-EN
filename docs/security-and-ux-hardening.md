# Cloud Phone Security and UX Hardening Plan

| Item | Content |
|---|---|
| Document version | 1.0 |
| Audit baseline | Cloud Phone v1.22.5 (git 6b95ed8) |
| Scope | backend/node/src, frontend/web, frontend/android, docker-cloud-phone, tools, scripts |
| Audit method | Full-repo static reading + keyword forensics + frontend contrast measurement + three-way parallel audit cross-check |
| Conclusion | Feature density has reached mid-size product level; security and the visual system are two structural fault lines |
| Follow-up maintenance | After each Phase is completed, backfill the "Status" column and write acceptance evidence into CHANGELOG |

## 0. Reading guide

- If you only want to know what to do: see Chapter 7 "Roadmap and WBS".
- If you want to know why: see Chapter 2 trust boundaries + the Chapter 3/4 registers.
- To change code: see the "fix card" with the matching ID (plan + acceptance + files involved).
- Acceptance: tick off the items in Chapter 10 one by one.

## 1. Executive summary

1. **Security**: 6 P0 items can be chained into a single complete attack chain — LAN → default password admin (unlimited attempts) → sniffing 150-day sessions on plaintext port 3000 → or directly reading the 0666 auth.key to forge sessions → possession equals root on every connected phone (terminal adb shell, filesystem root /, install/uninstall packages).
2. **The encryption narrative does not hold**: the application-layer AES-GCM uses the hardcoded shared key "cloud-phone"; capturing packets can decrypt the login password; it counts as obfuscation at best, not a control. The real fix is TLS + default loopback binding, not swapping a constant.
3. **Interface**: not "bad aesthetics" but three **functional-level defects** (undefined --radius-sm causing 11 square corners, canvas force-stretched by inline 100%/100% causing picture distortion and touch offset, form focus rings removed by outline:none); plus "no scale tokens" (26 font sizes / 22 radii / 1 shadow) and "dark mode is only variable overrides".
4. **Benchmarking**: the casting base lags upstream by 3 versions; H.265 is fake support; group control lacks task-ification; no multi-user/reservations/audit actor/performance collection/logcat/observability. Differentiating assets are three-platform isomorphism (Android + HarmonyOS + iOS), device-side WebSocket multi-client, multi-app virtual display desktop, Termux host.
5. **Recommended pace**: v1.23 does only "security base + cast authenticity + visual tokens", v1.24 does "batch ops + observability", v2.0 does "multi-user device farm".

## 2. System architecture and trust boundaries

### 2.1 Components

| Component | Entry | Responsibility | Trust level |
|---|---|---|---|
| Web frontend (Vite build output + server.mjs static serving/reverse proxy) | 5173 (default HTTPS self-signed) | Pages, cast decoding, /api reverse proxy, WS reverse proxy | Semi-trusted (browser) |
| Node backend | 3000 (default 0.0.0.0, no TLS) | Auth, ADB/HDC scheduling, cast sessions, persistence | Trusted |
| ADB / HDC subprocesses | backend/bin/* | Device channels | High privilege (equivalent to device root) |
| SQLite (cloud-phone.db) | backend/node/data (measured 0777/0666) | Password records, sessions, preferences, logs | Highly sensitive |
| auth.key | backend/node/data (measured 0666) | Session HMAC derivation, in-DB field encryption | Highly sensitive |
| Android companion app | LAN | Device list / full-screen casting | Semi-trusted |

### 2.2 Trust boundaries

    [Browser] --HTTPS(self-signed)--> [5173 frontend/reverse proxy] --HTTP--> [3000 backend] --> [adb/hdc] --> [phone]
         \                                                      |
          \--(LAN direct to 3000, no TLS, can bypass 5173)---> [3000] ----+--> [SQLite + auth.key]

Conclusions:
- There is only one boundary layer (the frontend); the backend port is open to all NICs by default with no TLS, so "frontend HTTPS" does not constitute an effective boundary.
- A local process holding auth.key or database write permission is equivalent to an administrator.
- Any authenticated session is equivalent to root on the device side.

### 2.3 Assets and threats

| Asset | Leak/tamper consequence | Main threats |
|---|---|---|
| Admin password | Full device takeover | Brute force (no rate limit), plaintext sniffing, plaintext in localStorage |
| Session token | Full device takeover (150 days) | Plaintext sniffing, forgery via leaked auth.key, CSWSH |
| Device content (SMS/photos/app data) | Privacy leak | No roles, no audit, unrestricted terminal |
| Device credentials (iOS Apple ID) | Account theft | Apple credentials transmitted over plaintext HTTP |
| Host (Node process) | Host compromise | OOM with no body limit, no concurrency limit, upload temp files |

## 3. Security defect register

Severity definitions: P0 = directly takeover-able or remotely crash-able; P1 = structural defect or amplifiable upstream/downstream; P2 = hardening item.

### 3.1 Register

| ID | Severity | CWE | Location (evidence) | Trigger path | Impact |
|---|---|---|---|---|---|
| S-01 | P0 | CWE-1393 / 307 | backend/node/src/config/auth.js:5; services/auth-service.js:41-74 | Password submitted directly; no failure count, no backoff, no lockout, no global rate limit | Zero-cost login on default deployment; 6-char minimum + scrypt at hundreds of ms still cannot stop sustained guessing |
| S-02 | P0 | CWE-732 | services/auth-store.js:11 (mkdirSync without mode), :131-139 (writeFileSync without mode); measured ls -la backend/node/data: directory 0777, auth.key 0666, cloud-phone.db 0666 | Read auth.key → sha256("cloud-phone-session"+key) → forge any session; or directly INSERT auth_sessions | Any local user / in-container process can take over without a password |
| S-03 | P0 | CWE-321 | utils/protected-http.js:9-14 (LOGIN_WIRE_SECRET="cloud-phone"); utils/api-crypto.js:5-7 (fixed PBKDF2 salt); frontend/web/src/utils/api-crypto.js same constant | Capture packets → PBKDF2("cloud-phone","cloud-phone:login-request-wire-v1") → recover the plaintext password | Login password is equivalent to plaintext transmission; "application-layer encryption" does not hold |
| S-04 | P0 | CWE-319 / 614 | tools/env-loader.js:8 (DEFAULT_HOST=0.0.0.0); backend/node/src/index.js:22; services/auth-service.js:139-147 (cookie without Secure, SameSite=Lax, 150 days) | Connect directly to http://<LAN_IP>:3000 bypassing 5173's HTTPS, sniff the cookie | One sniff = half a year of full-privilege session |
| S-05 | P0 | CWE-770 | utils/http.js:30-43 (readJsonBody without limit, no Content-Length validation); index.js sets no requestTimeout/headersTimeout | Send an oversized body or slow upload unauthenticated | Node heap OOM / connection exhaustion |
| S-06 | P0 | CWE-269 | services/device-terminal/spawn-shell.js:9-17 (adb shell -tt); services/device-file-path.js:2 (DEVICE_FS_ROOT="/"); routes/device-apps-routes.js:40-58 | Any logged-in session | No roles, no secondary confirmation, no actor audit; password leak equals full-device root |
| S-07 | P1 | CWE-1385 / 400 | middleware/ws-auth.js:5-10 (cookie check only); ws/device-websocket-server.js:16-43 (no Origin, no maxPayload, no concurrency cap) | Any site initiates a connection to ws://host:3000/api/devices/X/terminal/ws | CSWSH; unlimited terminal processes drag down the host |
| S-08 | P1 | CWE-942 | utils/http.js:59-85 (isAllowedOrigin allows any host by port + Allow-Credentials:true) | Same-site different-port pages read the API | Same-origin model fails |
| S-09 | P1 | CWE-306 | routes/local-persistence-routes.js:33-57 (POST /api/public/preferences unauthenticated); middleware/api-auth.js:9 | Any request rewrites global theme/locale | Publicly writable state |
| S-10 | P1 | CWE-770 / 400 | routes/device-files-routes.js:46-93; services/device-files-transfer.js:51-52 (whole-file readFile + base64 after pull) | Pull large files / upload with no limit | Authenticated OOM, tmp disk filled |
| S-11 | P1 | CWE-78 (device side) | services/device-apps-mutate.js:13-15 (pm path + packageName passed straight through); routes/device-apps-routes.js:106,139 | packageName="com.x; reboot" | Bypasses UI semantics to execute device commands; audit cannot distinguish |
| S-12 | P1 | CWE-256 / 522 | frontend/web/src/utils/remembered-password.js:26-27 (plaintext password in localStorage) | Local processes / backups / future XSS | Password resides in the browser long-term |
| S-13 | P1 | CWE-319 / 312 | frontend/android/app/src/main/AndroidManifest.xml:10-11 (usesCleartextTraffic, allowBackup) | LAN sniffing; adb backup | Credentials/sessions leak out |
| S-14 | P1 | CWE-250 | docker-cloud-phone/docker/backend.Dockerfile (no USER); docker-compose.yml:12 (network_mode: host) | In-container process is root, 3000 goes straight to LAN | Low escape cost, TLS only at the frontend layer |
| S-15 | P1 | CWE-693 | frontend/web/server.mjs:93-97 (Content-Type only, no security headers); tls-self-signed.mjs:10-23 (certificate regenerated on every start) | Clickjacking; trust cannot be pinned | No CSP fallback, HTTPS cannot prevent MITM |
| S-16 | P1 | CWE-770 / 778 | services/local-persistence-logs.js:9-22 (no actor column), :83-96 (details with no length cap); MAX_LOG_ENTRIES=5000 trimmed by line | Single huge details entry | Audit cannot attribute; one entry can bloat the DB |
| S-17 | P1 | CWE-248 | utils/cookies.js:13 (decodeURIComponent without try/catch); app.js:42-49 | Stuff %E0%A4%A into a cookie | Exception thrown on the first line of the async handler, connection hangs + log spam |
| S-18 | P1 | CWE-1104 | .gitignore:40 (package-lock.json ignored); docker-cloud-phone/docker/backend.Dockerfile:16 (npm ci) | Build after a clean clone | Build fails, dependencies not reproducible |
| S-19 | P2 | CWE-208 | services/auth-service.js:211 (token comparison not constant-time) | Remote timing | Hard to exploit in practice; switching to timingSafeEqual suffices |
| S-20 | P2 | CWE-22 (low) | frontend/web/server.mjs:80 (startsWith prefix check) | Sibling directory dist-xxx | Current URL parsing is already normalized; this is a defensive-coding issue |
| S-21 | P2 | CWE-200 | routes/auth-routes.js:23-41 (returns passwordConfigured/passwordUpdatedAt unauthenticated) | Direct GET | Leaks whether the password is still the default |
| S-22 | P2 | CWE-426 | services/adb-path.js:88-101 (resolves adb from PATH) | Inject PATH | Privileged runtime equals command execution |
| S-23 | P2 | CWE-377 | routes/device-apps-routes.js:42 (predictable temp file name 0644) | Multi-user host | Symlink/pre-creation |
| S-24 | P2 | CWE-778 | Repo-wide, only services/device-screenshot-queue.js has a 4-concurrency limit | Batch concurrency | A single session can saturate adb/cast |

### 3.2 Fix cards (12 items within Phase 1 scope)

S-01 Login rate limiting
- Plan: add services/login-throttle.js. Two buckets: per IP (default 5 attempts / 5 minutes, 15-minute lockout after a hit, exponential backoff 15m→30m→60m), global (20 attempts / 10 minutes). Return retryAfterSeconds. auth-routes.js checks the buckets before calling loginWithPassword; both failures and successes are recorded; success clears that IP's bucket. Rate-limit state is memory-only (cleared on restart, acceptable).
- Files involved: backend/node/src/services/login-throttle.js (new), routes/auth-routes.js, config/auth.js (threshold constants).
- Acceptance: 6 consecutive wrong passwords return 429 with Retry-After; a correct password is also rejected inside the lockout window; recovers after restart.

S-02 Data directory and key permissions
- Plan: add mode 0o700 to auth-store.js's mkdirSync; chmod 0o600 auth.key and db after creation/open (including existing files, corrected at startup). config/paths.js unchanged.
- Acceptance: after deleting backend/node/data and starting, stat shows drwx------ / -rw-------; existing 0666 files are corrected.

S-03 Encryption narrative correction (no constant swap)
- Plan: no protocol rework this round. (1) State at the protected-http.js constant that it is "obfuscation only; security is provided by TLS"; (2) change the default listen address to loopback (S-04); (3) require HTTPS in all LAN deployment docs and .env.example; (4) list "the real fix (ECDH or enforced TLS)" as a Phase 3 task and stop claiming AES-GCM equals transport security.
- Acceptance: code comments + README security section wording consistent; .env.example defaults to HOST=127.0.0.1 and notes that LAN requires explicit enabling + HTTPS.

S-04 Listen address and cookies
- Plan: change env-loader.js DEFAULT_HOST to 127.0.0.1; add AUTH_SESSION_DAYS (default 30); append Secure to the cookie when https is detected (req.socket.encrypted or x-forwarded-proto=https); keep SameSite Lax, Path=/; the frontend reverse proxy adds x-forwarded-proto.
- Files involved: tools/env-loader.js, config/auth.js, services/auth-service.js (getSessionCookie receives req context), routes/auth-routes.js, frontend/web/server.mjs (proxyToBackend appends the header).
- Acceptance: default start at http://127.0.0.1:3000 can log in locally; accessing via 5173 HTTPS yields a Set-Cookie containing Secure; cookie TTL 30 days.

S-05 Request body and timeouts
- Plan: add MAX_JSON_BODY_BYTES to http.js (default 8 MiB, overridable via MAX_JSON_BODY_BYTES), 413 + drain when exceeded; dual validation of Content-Length and accumulated bytes; set server.requestTimeout=120000, headersTimeout=30000, keepAliveTimeout=5000 in index.js. Upload endpoints (APK/files) get a separate 512 MiB limit decided by the route itself.
- Acceptance: a 14 MiB body returns 413 and the connection can continue; a slow upload is disconnected at 30s.

S-06 Permission tightening (Phase 1 does the minimal surface only)
- Plan: add settings toggles for terminal/install/delete endpoints (default on, preserving the existing experience), but all destructive operations are written to the audit log (with an actor placeholder, see S-16); the real role model goes to Phase 3.
- Acceptance: after force-stop/uninstall/file delete, a category=audit record appears in the log.

S-07 WS hardening
- Plan: add an Origin allowlist to ws-auth.js (same allowed set as utils/http.js; CLI clients without Origin pass via CORS_ALLOW_ORIGINS="*"); add maxPayload to WebSocketServer (default 4 MiB); per-session terminal connection cap 4, global 32, close with 1008 when exceeded.
- Acceptance: a handshake with Origin: https://evil.example returns 401/403; new connections beyond the cap are rejected.

S-08 CORS
- Plan: remove the "same port means allow" heuristic; allow only an explicit origin allowlist (frontendOrigin, localhost/127.0.0.1/::1 + FRONTEND_PORT, CORS_ALLOW_ORIGINS).
- Acceptance: Origin: http://192.168.1.50:5173 returns no ACAO when unconfigured.

S-09 Preference writes
- Plan: keep GET public (the login page theme needs it); require a session for POST. The frontend login page theme continues to use localStorage (index.html already has an inline script).
- Acceptance: unauthenticated POST returns 401; works normally after login.

S-16 Logs
- Plan: message ≤ 4 KiB, details ≤ 16 KiB (truncate overlong values and record a truncated flag); add an actor column (default "local", roles later); keep line-based trimming.
- Acceptance: an overlong single log entry is truncated; the list returns the actor field.

S-17 Cookie parsing
- Plan: wrap decodeURIComponent in try/catch; set an empty string on failure.
- Acceptance: a Cookie: a=%E0%A4%A request returns 200/401 instead of hanging.

S-18 Dependency locking
- Plan: remove package-lock.json from .gitignore; keep the root lockfile in the repo (requires user confirmation to commit).
- Acceptance: npm ci works after a clean clone.

## 4. UI/interaction defect register

### 4.1 Visual

| ID | Severity | Location | Current state | Impact |
|---|---|---|---|---|
| U-01 | P0 | frontend/web/src/utils/ws-scrcpy-annexb-player.js:41-45 | canvas with inline width/height=100% and objectFit="contain" (canvas does not support object-fit) | Picture stretched to the pane ratio; canvas-rotation.js crops touches by letterbox → click offset can reach 30% of the picture width |
| U-02 | P0 | assets/add-device-modal.css:114,142,357,366,407,426,439,705,727; assets/group-control.css:517,669 | --radius-sm undefined repo-wide (11 var uses) | Elements render as square corners inside rounded parent containers |
| U-03 | P0 | assets/main.css:19-25; utils/naive-theme.js:4-13 | Primary button text 3.15:1; naive primary button 2.28:1; sidebar active 2.89:1 (measured) | Two greens coexist + washed-out text, unreadable in light mode |
| U-04 | P0 | assets/main.css:1601,1840 (outline:none); 0 focus-within hits repo-wide | Form focus rings removed with no replacement | Keyboard users tabbing the login form get no visual feedback |
| U-05 | P0 | components/AppShell.vue:213-218; components/DevicesPanel.vue:171-174; 0 skeleton hits repo-wide | No skeleton screens; empty states are two lines of text with no entry point | First paint blank → sudden appearance; new users do not know where to click |
| U-06 | P0 | assets/main.css:551-559 (grid minmax 260px), :592-596 (preview 9/16) | Large blank area on the right when few devices; tablet screenshots cropped to portrait | The gallery's first impression of "ugly" |
| U-07 | P1 | assets/main.css:1-70 | 26 font-sizes, 22 border-radii, 1 shadow, 1 blur; 12 sizes crammed into 11.5–15.2px | No hierarchical rhythm |
| U-08 | P1 | assets/main.css:579,896; assets/windows-desktop.css (80 hex values) | Dark mode is token overrides only, 0 component-level dark rules | Shadows invisible in dark mode; multi-app desktop still bright white |
| U-09 | P1 | assets/main.css:1216,1285 | Light-gray stage + pure-black picture | "Black screen on gray paper", opposite of escrcpy's dark stage |
| U-10 | P1 | assets/main.css:1888,1520; ui/UiButton.vue:33 | Three primary button forms, three radii | Primary actions look inconsistent |
| U-11 | P1 | frontend/web/index.html:15-20 | Fonts depend on fonts.googleapis.com | Intranet/offline falls back to Segoe UI, heading character lost, first paint stalls on fonts |
| U-12 | P1 | components/DeviceCard.vue:214-235 | Card has 10 fields; device.state rendered as raw English (stateLabel already exists in the same file) | Too dense, mixed Chinese/English |
| U-13 | P2 | assets/main.css:357-419; assets/ui-shell.css:1-50 | Two page-header CSS sets coexist; the panel-header series is dead code | Three title size tiers, messy maintenance |
| U-14 | P2 | AppIcon.vue:128; multi-app/Win11TaskbarIcon.vue:31 | Three icon systems, 8 size tiers, stroke 0.6–2 | Inconsistent visual weight |
| U-15 | P2 | assets/logs-page.css:52,91,101 | --warning undefined, relies on fallback; two other places hardcoded | Color does not change in dark mode |

### 4.2 Interaction

| ID | Severity | Location | Current state | Impact |
|---|---|---|---|---|
| U-16 | P0 | utils/device-workspace-actions.js:2-47; assets/main.css:1049-1066 | 12 equal-weight buttons, required width ≈794px | Wraps to two rows at a 1024 viewport, header 130px, eats 60px of the picture |
| U-17 | P0 | DeviceWorkspaceToolbar.vue:80-116; multi-app/WindowsTaskbar.vue:113-204 etc. | Workspace/multi-app Chinese strings hardcoded, no t() | 4 of 5 languages still show Chinese in the core UI |
| U-18 | P0 | i18n/messages/* (measured zh-CN 305 keys, ja/ko/zh-TW 249 keys) | ≈56 keys missing | Japanese UI pops long Simplified Chinese sentences; help bubbles blank |
| U-19 | P0 | assets/main.css:2893,1150,385; ui-shell.css:70; group-control.css:70 | Touch targets 21.6–36px | Mobile mis-taps |
| U-20 | P0 | assets/add-device-modal.css:1-8; assets/main.css:1668 | Modals have no max-height, layer has no overflow | Buttons off-screen on small screens and cannot scroll |
| U-21 | P0 | DeviceCastViewport.vue:169-190; main.css:1250; DeviceGalleryContextMenu.vue:72 | Canvas not Tab-able, focus outline erased; context menu mouse-only, no edge flipping | Keyboard/screen-reader unusable |
| U-22 | P1 | composables/useMobileLayout.js:3 vs DeviceWorkspace.vue:381 | Breakpoint 560 hardcoded in two places | Changing one causes drift |
| U-23 | P1 | main.css:1910,2733,2741 | 3 breakpoints, 561–900 unowned | At 600px width the top bar is cramped, cards compressed to 300px |
| U-24 | P2 | utils/theme-store.js:14-18 | Theme switch hard-jumps | Weight inverted versus the settings entrance animation |
| U-25 | P2 | DevicesPanel.vue:109-115 | Native window.confirm dialog | Outside the design system |
| U-26 | P2 | index.html:2 | html lang fixed to zh-CN | Screen reader pronunciation wrong |

## 5. Design system specification v2

### 5.1 Full token table (write into assets/main.css :root, keep old variable names)

| Group | Token | Light | Dark | Notes |
|---|---|---|---|---|
| Colors | --bg | #eef2f7 | #0f172a | Page background |
| | --bg-stage | #0b0f14 | #0b0f14 | Cast stage, does not follow theme |
| | --text / --muted | #0f172a / #475569 | #f8fafc / #94a3b8 | 15.9:1 / 6.7:1 |
| | --primary | #15803d | #22c55e | White text 5.02:1 |
| | --primary-strong | #166534 | #16a34a | hover |
| | --primary-text | #ffffff | #052e16 | Primary button text |
| | --success / --success-text | #16a34a / #166534 | #22c55e / #4ade80 | Separate shape color from text color |
| | --success-soft | rgba(22,163,74,.10) | rgba(34,197,94,.16) | Pill background |
| | --warning / --warning-soft | #b45309 / rgba(180,83,9,.12) | #fbbf24 / rgba(251,191,36,.16) | New |
| | --danger | #e11d48 | #fb7185 | Unchanged |
| | --line / --line-strong | rgba(15,23,42,.10) / rgba(22,163,74,.35) | Structure unchanged | Strokes |
| | --overlay / --overlay-strong | rgba(15,23,42,.42) / rgba(8,12,20,.72) | Deeper | Overlays / full-screen button |
| Font sizes | --fs-2xs…--fs-xl | 11 / 12 / 13 / 14 / 16 / 18 / 22 px | Same | 7 tiers; 0.82–0.92rem all fold into --fs-base |
| Line heights | --lh-tight / --lh-base / --lh-relaxed | 1.25 / 1.5 / 1.6 | Same | |
| Spacing | --sp-1…--sp-12 | 4/8/12/16/20/24/32/40/48 px | Same | 4px base |
| Radii | --radius-xs/sm/md/lg/xl/pill | 4/8/10/14/20/999 px | Same | lg reduced from 20 to 14, modals use xl |
| Shadows | --shadow-1/2/3 | color-mix(in srgb, var(--text) 8/10/16%, transparent) | Auto-invert | Old --shadow = --shadow-3 |
| Motion | --dur-fast/base/slow | 120/180/260 ms | | |
| | --ease-out | cubic-bezier(.2,.8,.25,1) | | |
| Focus | --focus-ring | 0 0 0 3px color-mix(in srgb, var(--accent) 40%, transparent) | | Replaces outline:none |
| Icons | --icon-sm/md/lg | 14/18/22 px | | Stroke unified at 1.75, toolbar 2 |
| Fonts | --font-body / --font-heading / --font-mono | DM Sans / Space Grotesk / ui-monospace… | | Self-host to public/fonts |

### 5.2 Component specification

- Buttons: single primary button component ui/UiButton.vue, variant=primary/secondary/ghost/danger; heights 32/36/44 in three tiers; radius --radius-sm.
- Cards: radius --radius-lg, 1px --line stroke, --bg-elevated background + blur 12px; hover changes only the stroke and --shadow-2, no translation.
- Modals: radius --radius-xl, max-height calc(100dvh - 32px), internal scrolling; on small screens become a bottom sheet (radius 20 20 0 0 + top handle).
- Page headers: ui/PageHeader.vue as the single implementation; page title --fs-xl, section titles --fs-lg, card titles --fs-md.
- Empty states/skeletons: ui/EmptyState.vue (icon + title + primary button), ui/SkeletonCard.vue (shimmer 1.4s).
- Status colors: only --success-text / --warning / --danger allowed as text colors; using --success directly as a text color is forbidden.

### 5.3 Layout and breakpoints

| Breakpoint | Layout | Rules |
|---|---|---|
| ≥1440 | Sidebar 192 + adaptive content, gallery minmax(240,320) centered | Content max width 1600 centered |
| 1024–1440 | Same as left | Toolbar 5 + more |
| 768–1024 | Sidebar narrows to icons 72 | Toolbar scrolls horizontally |
| 560–768 | Top horizontal tabs, single-column gallery | Disable multi-column |
| ≤560 | Bottom tab navigation | Touch targets ≥44px, safe-area on all sides |

Breakpoint constants may only come from composables/useMobileLayout.js; templates and CSS must not hardcode pixel values.

## 6. Competitive benchmark matrix

| Capability | Cloud Phone | ws-scrcpy | escrcpy/QtScrcpy | STF | Cloud phone vendors | Conclusion |
|---|---|---|---|---|---|---|
| Cast base | scrcpy 4.0 self-modified + device-side WS | 0.9.0-dev four players | Follows upstream closely | minicap+minitouch | In-house/WebRTC | 3 versions behind |
| Player fallback | WebCodecs only | WebCodecs/MSE/TinyH264/Broadway | No such issue on desktop | Server-side rendering | WebRTC | Safari/old Chromium unusable |
| H.265/AV1 | Parameters can be sent but only avc1.* is constructed | Same | Supported | None | — | Fake support, selecting it gives a black screen |
| Non-Android platforms | HarmonyOS + iOS both | iOS experimental | None | iOS experimental | Some | Unique advantage |
| Multi-app virtual display desktop | Win11 desktop + independent VD per window | None | None | None | None | Unique form factor |
| Group control | Frontend grid + broadcast + 4 batch types | None | Multi-device sync + automation | Groups + reservations | Batch control | Lacks task-ification |
| Multi-user/roles | Single password | None | None | Users/groups/quotas | IAM | Structural gap |
| Audit | Logs exist but no actor | None | None | Has occupancy tracking | Cloud audit | Logs ≠ audit |
| Performance collection | None | None | None | Battery/health | Yes | Blank |
| logcat | No user panel | devtools | None | Yes | Cloud logs | Blank |
| Device discovery | mDNS publish only | None | Has ADB-over-mDNS | None | — | Lacks auto-discovery |
| Observability | No /metrics | None | None | Prometheus | Cloud monitoring | Missing |
| Collaboration | No observer/control rights | None | None | Has occupancy semantics | Vysor Share | Blank |

## 7. Roadmap and WBS

### v1.23 Steady (this round's goal)

| Task | Content | Files involved | Acceptance |
|---|---|---|---|
| T1.1 | Login rate limiting + 429/Retry-After | services/login-throttle.js (new), routes/auth-routes.js, config/auth.js | 6th failure returns 429 |
| T1.2 | data directory 0700 / files 0600 + startup correction | services/auth-store.js | stat verification |
| T1.3 | Default HOST=127.0.0.1, 30-day sessions, Secure cookies | tools/env-loader.js, config/auth.js, auth-service.js, routes/auth-routes.js | Set-Cookie contains Secure (downstream HTTPS) |
| T1.4 | Body limit + 413 + server timeouts | utils/http.js, index.js | 14 MiB returns 413 |
| T1.5 | CORS allowlist | utils/http.js | Non-allowlisted Origin gets no ACAO |
| T1.6 | WS Origin + maxPayload + concurrency caps | middleware/ws-auth.js, ws/device-websocket-server.js | Malicious Origin rejected |
| T1.7 | Preference writes require a session | routes/local-persistence-routes.js, middleware/api-auth.js | Unauthenticated POST 401 |
| T1.8 | Cookie parsing tolerance | utils/cookies.js | Malformed cookie does not hang |
| T1.9 | Log length limits + actor column | services/local-persistence-logs.js | Overlong truncated, actor returned |
| T1.10 | Package name/path allowlisting (device-side command injection) | services/device-apps-mutate.js | Invalid package name returns 400 |
| T1.11 | Security response headers + certificate persistence + x-forwarded-proto | frontend/web/server.mjs, tls-self-signed.mjs | Responses contain CSP/XFO/HSTS; certificate unchanged after restart |
| T1.12 | Design tokens + contrast + --radius-sm + focus ring + dark shadows | assets/main.css, utils/naive-theme.js | Chapter 10 UI acceptance all green |
| T1.13 | Canvas ratio fix + dark stage | utils/ws-scrcpy-annexb-player.js, assets/main.css | Picture undistorted, touch aligned |
| T1.14 | Skeleton screens + empty states + gallery grid + modal height | components/ui/SkeletonCard.vue (new), EmptyState.vue (new), DevicesPanel.vue, AppShell.vue, main.css | First paint has skeletons, empty states have buttons |

### v1.24 Fast

Group control task-ification (task objects/progress/retry/archive) · multi-device command console · logcat panel + ANR/tombstone · performance collection (CPU/memory/traffic/temperature/battery + CSV) · audit actor end-to-end + export · /metrics · read-only observers + control leases · ADB-over-mDNS auto-discovery · i18n fill 56 keys + de-hardcode workspace · toolbar 5 + more · real h265 decoding or explicit rejection · player fallback chain (MSE) · mirror session auto-reconnect.

### v2.0 Big

Users/roles/device ownership + quotas · OIDC/LDAP · control-plane/data-plane split + scheduling queue + concurrency budget · share links (short-lived token/read-only/revocable) · reverse proxy and certificate templates (ACME) · backup/restore packages · desktop shell (Tauri) · real transport security (enforced TLS or ECDH handshake, replacing the hardcoded wire key).

## 8. Implementation and verification specification

### 8.1 Commit cadence (AGENTS.md)

After each small task, stop and ask whether to commit; a commit must: bump the version with tools/version_manager.py → update CHANGELOG.md → write feature notes into README.md/README.EN.md → commit message carries the version number and type(scope).

### 8.2 Local verification commands

    # Syntax
    node --check backend/node/src/index.js
    for f in $(find backend/node/src -name '*.js'); do node --check "$f" || echo "FAIL $f"; done

    # Backend smoke test (separate port, loopback)
    HOST=127.0.0.1 BACKEND_PORT=3999 node backend/node/src/index.js &
    curl -s http://127.0.0.1:3999/api/ping
    curl -s http://127.0.0.1:3999/api/auth/session
    curl -si -X POST http://127.0.0.1:3999/api/auth/login -d '{"encrypted":true,"payload":""}' | head -1

    # Frontend build
    npm --prefix frontend/web run build

    # Size/line-count red line (AGENTS.md 300 lines)
    find backend/node/src frontend/web/src -name '*.js' -o -name '*.vue' | xargs wc -l | sort -rn | head

### 8.3 Rollback

None of the changes break the database structure (new columns use ALTER TABLE ... ADD COLUMN with defaults); rollback only needs git checkout of the affected files + deleting new tables/columns in backend/node/data (if any). TLS certificate persistence adds two files on disk; deleting them returns to per-startup regeneration.

## 9. Risk register

| Risk | Probability | Impact | Mitigation |
|---|---|---|---|
| Default loopback breaks LAN access for existing users | High | Medium | Write HOST=0.0.0.0 and the HTTPS requirement explicitly in .env.example; README migration notes; startup log prints the current listen address |
| Cookies gain Secure and HTTP direct connections lose sessions | Medium | Medium | Append only when https/x-forwarded-proto=https; HTTP direct still works |
| Session TTL drops from 150 to 30 days, requiring re-login | High | Low | Explain in CHANGELOG; AUTH_SESSION_DAYS adjustable |
| Login rate limiting false-positives on automation scripts | Medium | Medium | Thresholds adjustable via env vars; successful logins clear the bucket |
| Adding an actor column to logs makes old DBs incompatible | Low | Medium | Keep CREATE TABLE as-is + at startup detect via PRAGMA table_info then ALTER TABLE ADD COLUMN |
| Visual token changes cause local regressions | Medium | Low | Change only tokens and a few selectors, not structure; page-by-page screenshot comparison |
| Reverse proxy appending x-forwarded-proto affects third-party proxies | Low | Low | Append only inside the frontend's own proxyToBackend; external deployments unchanged |

## 10. Acceptance checklist

Security
- [ ] 6 consecutive wrong passwords → 429 + Retry-After; a correct password inside the lockout window is also rejected
- [ ] backend/node/data permissions drwx------, auth.key/db -rw-------
- [ ] Default HOST is 127.0.0.1; startup log prints the actual listen address
- [ ] Accessed via 5173 HTTPS: Set-Cookie contains Secure, HttpOnly, SameSite=Lax, Max-Age=30d
- [ ] 14 MiB JSON body → 413; slow upload disconnected at 30s
- [ ] WS handshake with Origin: https://evil.example rejected; the 5th terminal connection rejected
- [ ] Unauthenticated POST /api/public/preferences → 401
- [ ] Cookie: a=%E0%A4%A request returns normally, does not hang
- [ ] A single 1 MiB log details truncated to 16 KiB and queryable
- [ ] packageName="com.x; reboot" rejected with 400

UI
- [ ] Light-mode primary button text contrast ≥ 4.5:1 (measured 5.02)
- [ ] Sidebar active state, online status pill text ≥ 4.5:1
- [ ] No square corners on any modal/card/button (--radius-sm in effect)
- [ ] Tabbing the login form shows a visible focus ring
- [ ] Cast picture keeps 9:20 proportions with a dark stage around it; touch points match the picture
- [ ] Device wall first paint shows 6 skeleton cards; with no devices, shows an icon + "Add device" button
- [ ] In dark mode, card shadows are visible and the multi-app desktop is dark
- [ ] On small screens (375×667) the "Add device" modal is scrollable and the bottom button is tappable
- [ ] Toolbar does not wrap at a 1024 viewport (completed in v1.24)

## Appendix A Evidence index

Auth: backend/node/src/config/auth.js:2-6 · services/auth-service.js:41-74,139-147,211 · services/auth-store.js:11,131-139 · middleware/api-auth.js:6-19 · middleware/ws-auth.js:5-10
Transport: utils/api-crypto.js:5-7 · utils/protected-http.js:9-14 · utils/http.js:30-43,45-85 · utils/cookies.js:13
Routes: routes/auth-routes.js:23-41,50-95 · routes/local-persistence-routes.js:33-57 · routes/device-files-routes.js:46-93 · routes/device-apps-routes.js:40-58,106,139
Services: services/device-terminal/spawn-shell.js:9-17 · services/device-file-path.js:2,10-12 · services/device-apps-mutate.js:13-15 · services/device-files-transfer.js:51 · services/local-persistence-logs.js:9-22,83-96
Frontend: frontend/web/src/utils/ws-scrcpy-annexb-player.js:41-45,181 · utils/canvas-rotation.js:138-150 · utils/remembered-password.js:26-27 · utils/naive-theme.js:4-13 · assets/main.css:1-70,551-596,1049-1066,1216,1285,1601,1840 · components/DeviceCard.vue:214-235 · components/AppShell.vue:213-218
Deployment: tools/env-loader.js:8,37 · backend/node/src/index.js:22 · frontend/web/server.mjs:80,93-97 · tls-self-signed.mjs:10-23 · docker-cloud-phone/docker/backend.Dockerfile · docker-cloud-phone/docker-compose.yml:12
Android: frontend/android/app/src/main/AndroidManifest.xml:10-11

## Appendix B References

- OWASP Top 10 2021 (A01 Broken Access Control, A02 Cryptographic Failures, A05 Security Misconfiguration, A07 Identification and Authentication Failures)
- WCAG 2.1 AA: body text 4.5:1, large text 3:1, touch targets 44×44
- scrcpy releases (4.1 / 5.0 increments), ws-scrcpy, escrcpy, DeviceFarmer STF, Genymobile scrcpy

## 11. Implementation progress (v1.23.0)

### 11.1 What landed

| Item | Result | Key locations |
|---|---|---|
| S-01 Login rate limiting | 5 failures lock 15 minutes, exponential backoff to 60 minutes, global 20 per 10 minutes; 429 + Retry-After | services/login-throttle.js (new), routes/auth-routes.js:53-80 |
| S-02 Data permissions | Directory 0700, db and auth.key 0600, existing files corrected at startup | services/auth-store.js:23-48 |
| S-03 Narrative correction | wire key comment changed to "obfuscation only"; security carried by TLS | utils/protected-http.js:8-16, utils/api-crypto.js:5-9 |
| S-04 Listen address and cookies | Default HOST=127.0.0.1; 30-day sessions configurable; cookies carry Secure under https; logout clears both variants | tools/env-loader.js:8-11, config/auth.js, services/auth-service.js:130-168 |
| S-05 Size and timeouts | JSON 1 MiB, upload 256 MiB, declared over-limit gets 413 directly; server 120s/30s/5s | utils/http.js:10-70, index.js:10-17, app.js:49-53 |
| S-07 WS | Origin allowlist + maxPayload 4 MiB + terminals 4/device, 32 global, casts 64 global | middleware/ws-auth.js, ws/device-websocket-server.js |
| S-08 CORS | Removed "same port means allow", switched to an explicit allowlist | utils/http.js:150-185 |
| S-09 Preference writes | GET public, POST requires a session | middleware/api-auth.js:12-24 |
| S-16 Logs | message ≤4096, details ≤16384 with guaranteed valid JSON; added an actor column and migrated old DBs | services/local-persistence-logs.js |
| S-11 Package names | Allowlist validation, invalid gets 400; install temp packages get random names + 0600 | services/device-apps-mutate.js:9-30, routes/device-apps-routes.js:42 |
| S-17/18/19/23 | Cookie parsing tolerance, lockfile committed, constant-time comparison, random temp names | utils/cookies.js, .gitignore, services/auth-service.js |
| S-15 Response headers and certificates | CSP/XFO/nosniff/Referrer/Permissions/COOP + https HSTS; certificate persisted and reused; reverse proxy adds x-forwarded-proto/for | frontend/web/server.mjs, frontend/web/tls-self-signed.mjs |
| U-02/03/04/07/08/09/10 | Full token table, --radius-sm in effect, green text contrast ≥4.5, focus rings, dark shadows, dark stage | assets/main.css:14-135, utils/naive-theme.js |
| U-01 Picture distortion | Canvas box set precisely to the source aspect ratio and centered; touch conversion degenerates to a 0 correction | utils/canvas-fit.js (new), utils/ws-scrcpy-annexb-player.js:41-43,146,294 |
| U-05 Skeletons and empty states | SkeletonCard / EmptyState + 1.4s shimmer | components/ui/*.vue, assets/skeleton.css |
| U-06/U-20 | Gallery minmax(240,320) centered, preview 3/4; modal max-height + small-screen bottom sheet | assets/main.css:622,666,1757,2944 |
| U-11 Tablet breakpoint | Sidebar 425px → 140px (measured at 768 width), buttons no longer wrap per character, four tiers with no horizontal overflow | assets/main.css @media (max-width: 900px) |
| S-15b CSP compatibility | Enabled vue-i18n JIT; messages no longer use new Function at runtime; CSP keeps no 'unsafe-eval' | frontend/web/vite.config.js |

### 11.2 Verification records (run locally)

- Backend: all JS files pass node --check; smoke test on temporary port 3999 — ping 200, malformed cookie 200 without hanging, 5 consecutive wrong passwords 401 then the 6th 429 (Retry-After 900), unauthenticated POST preferences 401 / GET 200, Content-Length 99999999 returns 413, WS handshake with Origin: https://evil.example 403.
- Data permissions: measured directory drwx------, auth.key and cloud-phone.db both -rw------- (previously 0777/0666).
- Cookies: Secure variant Max-Age=2592000 (30 days), HttpOnly, SameSite=Lax; no Secure when not https.
- Frontend: npx vite build passes (4691 modules, CSS 118.78 kB / JS 1.70 MB); all tokens such as --radius-sm=8px land in dist; undefined CSS variables down from 5 to 2 (both injected by JS at runtime).
- Contrast recomputation: white/#15803d 5.02, #166534/#eef2f7 6.34, #166534/#e3f4e9 6.24, #4ade80/#0f172a 10.25, #052e16/#22c55e 6.54.
- Response headers: http mode has all six headers and no HSTS; https mode adds HSTS; certificate fingerprint unchanged after restart with the same SAN.

### 11.3 Outstanding items and observations

1. Visual regression not done: only build-level and arithmetic-level verification, no page-by-page screenshot comparison; before committing, it is recommended to go through the 1440/1024/768/375 four tiers.
2. ~~SPA white screen under static hosting~~ **Located and fixed (within v1.23.0)**: the true cause was that the CSP added by T-405 blocked `new Function` in vue-i18n's non-JIT branch; it was not a pre-existing defect. The fix is to turn on `__INTLIFY_JIT_COMPILATION__` in vite's top-level `define` (JIT assembles render functions from the AST without eval), keeping CSP without `'unsafe-eval'`.
3. H.265 fake support remains (the frontend only constructs avc1.* decoder configs); belongs to v1.24.
4. main.css at 3027 lines, GroupControlPanel.vue at 738 lines, etc. exceed the 300-line red line; historical legacy, to be split in the same batch as the visual regression.
5. Touch targets ≥44px, workspace toolbar 5+more, i18n fill 56 keys, audit actor end-to-end are all in v1.24.
6. ~~Version/CHANGELOG/README per AGENTS required before commit~~ **Done**: v1.23.0 and v1.24.0 both bumped via tools/version_manager.py, CHANGELOG and both Chinese/English READMEs synced, task tickets T-400–T-416 committed.

## 12. v1.24.0 progress (file streaming / platform hardening / visual convergence)

### 12.1 What landed

| Item | Result | Key locations |
|---|---|---|
| S-10 File transfer | Download via createReadStream chunks, upload via pipeline streaming to disk; a 100 MiB download peaks at 1.10× the file size under `--max-old-space-size=256`, five failure paths leave zero /tmp residue | services/device-files-transfer.js, utils/protected-http.js, routes/device-files-routes.js |
| S-10b Limit fix | `UPLOAD_PATH_PATTERN` adds `/files/upload` (the old 1 MiB default would wrongly block 5 MiB uploads); measured resolveBodyLimit returns 268435456 | utils/http.js |
| S-10c Error semantics | parent_missing 404, parent_not_dir/path_required/upload_empty_body 400, over-limit 413, the rest 500 | routes/device-files-routes.js |
| S-13 Android | `allowBackup=false` + backup rules fully excluded; NSC trusts only system CA (debug variant allows user CA); cleartext kept with the reason stated (5 hardcoded http on the client, backend is http only) | AndroidManifest.xml, res/xml/*, src/debug/res/xml/network_security_config.xml |
| S-14 Docker | Image uid 10001 non-root; `CLOUD_PHONE_DATA_DIR=/data` volume; compose and build variants both add `no-new-privileges` + `cap_drop: ALL`; new root `.dockerignore` (no longer bakes .env and the 1.8G reference repo into the image) | docker/backend.Dockerfile, frontend.Dockerfile, docker-compose*.yml, .dockerignore |
| Self-hosted fonts | Removed Google Fonts external links for a system stack; CSP narrows `style-src`/`font-src`; measured `document.fonts` empty, 0 external requests | index.html, main.css, server.mjs |
| i18n completeness | ja/ko/zh-TW each +35 keys, en +1 key; all five languages at 326 keys with identical sets; 0 runtime `Not found` | i18n/messages/*/devices.js |
| Visual convergence | Primary button single source (token height/radius/font size/transition/focus ring); ghost buttons aligned to pill; offline cards 16/10; ADB status localized to Chinese | main.css, components/DeviceCard.vue |

### 12.2 Still outstanding (v1.25 candidates)

1. **Control leases and multi-user roles**: still not done; the item with the largest gap versus STF (who is controlling, read-only observers, preemption prompts).
2. **HTTPS for the Android release**: both client and backend are http only; currently mitigated by "trusting system CA only" against MITM; NSC cleartext can only be turned off once the backend has TLS.
3. **Host directory ownership**: the Docker data directory needs a one-time `chown -R 10001:10001 docker-cloud-phone/data`; no automatic migration yet.
4. **Image build verification**: local apt rate limiting prevented a full image build; `docker build --check`, compose config, and permission probes passed.
5. **Android build verification**: no SDK locally; only XML parse validation was done.
6. H.265 fake support, splitting files over 300 lines, touch targets ≥44px remain backlog.

## 13. v1.25.0 progress (device control lease)

### 13.1 Why this

The item with the largest gap versus STF in the audit is not feature count but "who is controlling".

- When multiple sessions watch one device, the server forwards every control frame to the device: A's taps and B's swipes fight each other;
- Logs contain only serial and events; you cannot tell which session acted;
- There is no "read-only observer" concept; anyone opening it effectively gets control.

### 13.2 What landed

| Layer | Content | Location |
|---|---|---|
| Lease service | In-memory Map<serial, lease>; TTL 45s, heartbeat renewal, 15s sweep; session key = sha256(token)[:12]; force preemption records previousHolder | services/device-control-lease.js |
| API | GET `/api/devices/:serial/control`, POST `.../control/{acquire,release,heartbeat}`; 409 carries holder and enforced | routes/device-control-routes.js |
| Enforcement mode | Only `CLOUD_PHONE_CONTROL_ENFORCE=1` (strict) rejects; default advisory does not change single-user behavior | services/device-control-lease.js |
| Wiring | Cast control frames dropped + `control-denied` (RESET_VIDEO and video frames pass), terminal `close 4403`, install/freeze/uninstall/upload/stop-app get 409 before execution | services/control-guard.js |
| Frontend | Auto-acquire lease on entering the workspace, 20s heartbeat, release on leave/beacon; card badges, toolbar four-state button, two-step confirm preemption, read-only graying | composables/useDeviceControl.js, DeviceControlLeaseButton.vue |

### 13.3 Test records

- Heartbeat: three GETs on the same lease each move `expiresAt` +20s, `acquiredAt` unchanged, still held past TTL;
- Conflict: a second session's acquire returns `409 control_lease_held` with holder (label is "device name · browser");
- Preemption: after two-step confirmation the switch succeeds; the original session immediately becomes read-only (`mine:false`, holder.label becomes the new holder);
- Release: after returning to the list and a full-page reload (sendBeacon), both show `held:false`;
- Strict backend: non-holder upload/install/uninstall/stop-app/terminal all rejected; the holder proceeds normally to the adb layer;
- Cast frame gate: in strict mode a non-holder's touch/key frames reach the listener 0 times, only one `control-denied` reply within 2s; video frames and RESET_VIDEO pass;
- Fixed defect: `ws.close(4403, <Chinese>)` exceeding the 123-byte reason limit threw `RangeError`; the swallowed exception left the connection in the open state — now trimmed by UTF-8 code points with a `terminate` fallback.

### 13.4 Known boundaries

1. HarmonyOS / iOS casting uses JSON text control frames, not in the scrcpy control type table; currently not intercepted.
2. `CHANGE_STREAM_PARAMETERS` passes for observers (otherwise they get no picture); the start_app extras inside can still launch apps indirectly.
3. Gallery badges rely on 20s polling (no list endpoint); at dozens of devices the backend needs `GET /api/devices/control`.
4. `DeviceWorkspace.vue` at 663 lines (609 before), splitting is v1.26 debt.
5. Preemption still uses `window.confirm`, consistent with the repo's existing "disconnect device"; not switched to in-page confirmation.

## 14. v1.26.0 progress (read-only share links)

### 14.1 Why

Auth has always been "one password = all permissions". To let a colleague glance at a device screen, you hand over the admin password, which also hands over install, uninstall, and terminal. On top of the 1.25 control lease, add a second credential: time-limited read-only sharing.

### 14.2 What landed

| Layer | Content | Location |
|---|---|---|
| Share tokens | In-memory, stores only sha256, TTL default 24h (max 30 days), revocable, plaintext returned once | services/share-tokens.js |
| Admin endpoints | POST /api/share, GET /api/share, DELETE /api/share/:id (admin session required) | routes/share-routes.js |
| Access gate | Falls back to the cloud_phone_share cookie when there is no session; viewer allows only GET/HEAD, excluding /api/share* and /api/auth* | app.js isViewerAllowed |
| Landing page | GET /api/share/redeem?token= returns 302 + HttpOnly/SameSite=Lax/Max-Age cookie; invalid links go to /?share=invalid | app.js |
| Viewing channel | Viewer allowlist is only POST cast/start and DELETE cast/stop; the viewer branch uses the login-wire key for envelopes | app.js VIEWER_ALLOWED_WRITE |
| WebSocket | Viewers can connect to casts; control frames dropped with control-denied(reason=viewer); terminal close 4403; video frames and RESET_VIDEO pass | middleware/ws-auth.js, services/control-guard.js |
| UI | Settings page "Share" tab (generate/copy one-time link/list/revoke); viewer top banner, group control entry hidden, write operations disabled | components/settings/SettingsShareSection.vue, ReadOnlyBanner.vue |

### 14.3 Test records

- redeem: a valid token returns 302 to /?share=1 with Set-Cookie containing HttpOnly + SameSite=Lax + Max-Age; an invalid token goes to /?share=invalid;
- Roles: a viewer accessing /api/access gets {role:viewer, readOnly:true}; an admin gets admin;
- Interception: viewer force-stop, install, upload, /api/share all 403 viewer_forbidden; GET /api/devices 200; POST cast/start reaches the cast layer (500 with no device), DELETE cast/stop 200;
- WS: cast handshake with only the share cookie gets 101 (1008 when there is no cast session), terminal 4403 "read-only sharing cannot use the terminal", control frames reach the listener 0 times, forged/missing cookie 401;
- Revocation: after revocation the same cookie immediately gets 401; refreshing the page returns to the login page;
- UI: under viewer, group control disappears, add-device and settings-save are disabled, the workspace keeps only screenshots; all five languages have 378 keys with none missing.

### 14.4 Known boundaries

1. When the same browser is already logged in as admin, clicking a share link does not enter viewer (session wins, and the session key is in sessionStorage); use an incognito window or another device for acceptance.
2. Viewer responses use the login-wire key (constant is public, so it is obfuscation); confidentiality still relies on TLS and read-only authorization.
3. Share tokens are in-memory: a process restart invalidates all of them, intentionally (to avoid leftover access cards).
4. When a viewer starts a cast, the scrcpy server is still pushed to the device; for stricter control, a "watchable device allowlist" could be added (not done).

## 15. v1.26.1 progress (H.265 "fake support" convergence)

### 15.1 Root cause (overturning the surface explanation "the encoder list offered a few extra items")

- Both the backend and UI allow `video_codec` to be h264/h265/av1 (`services/scrcpy-cast/server-args.js:61`, `video-stream-config.js:68`, `cast-options.js:23`, `capabilities-data.js:33`), and the device side does produce the corresponding streams;
- But the web player only does H.264: `codecFromAvcC` in `utils/h264-config.js:24` returns `avc1.<profile>…`, and `utils/ws-scrcpy-annexb-player.js:181` feeds `VideoDecoder` with only that one config;
- So h265/av1 streams entering `decode()` necessarily error/no frames → black screen; what users see is "selected it, nothing happens".

### 15.2 What landed

| Item | Result | Key locations |
|---|---|---|
| Capability probing | `VideoDecoder.isConfigSupported` probes avc1.42E01E / hvc1.1.6.L93.B0 / av01.0.05M.08, results cached, concurrency reuses the same Promise, exceptions treated as unsupported | utils/webcodecs-support.js (new, ~120 lines) |
| Two-layer decision | `PLAYER_DECODABLE_CODECS={h264}` decides "the player does not implement it", the probe decides "the browser cannot decode it"; the two reasons are prompted separately | utils/webcodecs-support.js `getEncoderBlockReason` |
| Dropdown graying | Unavailable entries get `disabled` + suffixes "(web only supports H.264)" / "(browser cannot decode)"; help text switches in sync | utils/mirror-encoder-utils.js `markUnsupportedEncoderOptions` |
| Auto fallback | h265 selections from historical settings/share links fall back to the first available encoder after probing completes, with one warning; when the device only has undecodable encoders, prompt "casting will be a black screen" | composables/useVideoEncoderOptions.js (new, ~90 lines) |
| Coverage | The mirror-cast and camera-cast encoder selectors share the same gate | components/mirror/MirrorCastVideoSection.vue, MirrorCastSettings.vue, CameraCastSettings.vue |

### 15.3 Test records

- Pure functions: under `{supported:{h264}}`, h265/av1 → disabled (reason=player), h264 stays selectable; `firstSelectableEncoderOption` returns h264, null when all are unavailable;
- Combined logic (driving real Vue ref/watch inside Node): initial encoder=c2.android.hevc.encoder → automatically becomes OMX.google.h264.encoder, codec changes from h265 to h264, the warning callback receives h265→h264;
- Local Chromium probe: `hasVideoDecoder=true`, h264=true, h265=false, av1=true — showing "the browser can decode AV1" but the player does not implement it; browser-only probing would miss AV1, so the two-layer decision is necessary;
- Build: `npx vite build` passes (4710 modules).

### 15.4 What remains undone

- Real H.265/AV1 decoding (requires parsing hvcC/av1C and building configs from SPS/VPS/PPS); belongs to the cast base upgrade, to be done after aligning with scrcpy 4.1+'s `--video-codec` capability;
- Desktop (scrcpy/escrcpy) is unaffected by this gate and can still use H.265.

## 16. v1.27.0 progress (audit identity / confirm dialog / engineering convergence)

### 16.1 What landed

| Item | Result | Key locations |
|---|---|---|
| Audit identity (S-16 wrap-up) | `actor` decided server-side: admin `admin`, share visitor `viewer:<label>`; client-reported values overwritten; length cap 64 | backend/node/src/app.js `accessActor`, routes/local-persistence-routes.js, services/local-persistence-logs.js |
| Log identity badges | Log lines append "Administrator" / "Read-only share (label)" badges after severity/category; `local` and empty values show nothing | components/LogsPanel.vue, utils/app-event-logger.js `decorateServerEntry` |
| Unified confirm dialog | `requestConfirm()` returns a Promise, global NModal; danger state in red, default focus on "Cancel", Esc closes, mobile ≥44px | utils/confirm-dialog.js, components/ui/ConfirmDialog.vue, AppShell.vue |
| Three window.confirm replacements | Disconnect device, preempt control, revoke share link | DevicesPanel.vue, DeviceControlLeaseButton.vue, settings/SettingsShareSection.vue |
| main.css split | 3380 lines → 16 modules (base/shell-sidebar/layout/devices/workspace/workspace-actions/cast-viewport/workspace-controls/modals-auth/responsive-900/device-files/device-apps/device-apps-detail/device-terminal/responsive/share) + index.css entry | frontend/web/src/assets/*.css |
| Touch targets | 44px under `@media (max-width:900px), (pointer:coarse)`; desktop unchanged | assets/touch-targets.css |
| Component splits | GroupControlPanel 738→232, AddDeviceModal 653→276 | components/group-control/*, components/add-device/* |

### 16.2 Test records

- Equivalence: the 16 shards concatenated in index.css order `diff` empty against the pre-split main.css (3380 lines each side); temporarily removing touch-targets and rebuilding, the dist CSS is byte-identical to before the split (125103 B);
- Size: CSS 125103 → 126080 B (+0.78%);
- Responsive: at the 1440/768/390 tiers `documentElement.scrollWidth === innerWidth`;
- Touch: at 390/768, primary/ghost/sidebar tab/workspace actions/file actions/bottom nav are all 44px; at 1440 still 38/32/24.2 (`(pointer:coarse)=false`, no leakage);
- Audit actor: `appendStoredLog` measured admin / viewer:Team A / default local / a 200-char value truncated to 64;
- Confirm dialog (real build + real backend): Settings → Share → generate link → revoke pops up "Please confirm / After revocation, 'Acceptance Test' becomes invalid immediately. Revoke? / Cancel / Revoke", default focus on Cancel; after cancel the list still has the item; Esc closes; after confirming the list returns to "No share links generated yet"; screenshot /tmp/t432-confirm.png.

### 16.3 Still not done

1. `AddDeviceApplePanel.vue` at 383 lines, `useDeviceScrcpyCast.js` at 868, `windows-desktop.css` at 1094, `add-device-modal.css` at 997 are still files over 300 lines;
2. The touch rules also apply to desktop touch-screen devices with `pointer: coarse` (the either/or option allowed by the task ticket);
3. Log identity currently has only admin/viewer tiers; there is no third role class until multi-user arrives.

## 17. v1.28.0 progress (backend TLS / metrics / dark mode / file convergence)

### 17.1 Backend TLS (T-436, completing the other half of S-13)

- `BACKEND_TLS=1` → `index.js` serves the same `createRequestHandler()` via `https.createServer` (split out of `app.js` to avoid duplicating route dispatch);
- Certificates: `BACKEND_TLS_CERT/KEY` > openssl self-signed (persisted to `backend/node/data/.tls`, directory 0700, key/cert 0600, re-signed only when the SAN fingerprint changes or remaining validity < 7 days);
- Reverse proxy: `server.mjs`/`ws-proxy.mjs` choose the client by the backendOrigin protocol; loopback backends accept self-signed by default, remote backends are enforced unless `BACKEND_TLS_INSECURE=1`;
- Client: added `ServerUrl.java`; 7 hardcoded `http://`/`ws://` sites unified through the scheme (https→wss); the address field supports `https://host`; the protocol is stored in `server_scheme`;
- Tested: `https://127.0.0.1:3998/api/ping` 200, http on the same port fails; the certificate fingerprint is identical across two starts (`sha256=9273638441a49efb…`); accessing the https backend through the 5298 reverse proxy returns a 200 encrypted envelope; TLS and metrics coexisting on one instance tested OK (3997).

### 17.2 Prometheus metrics (T-435)

| Metric | Labels | Notes |
|---|---|---|
| `cloud_phone_http_requests_total` | method, route, status | route templated (`:serial`/`:param`), no serial numbers exposed |
| `cloud_phone_http_request_duration_seconds` | method, route, status | histogram, buckets 0.005–5 |
| `cloud_phone_ws_connections` | kind | counts only successfully upgraded connections |
| `cloud_phone_cast_sessions` | — | scrcpy reads the true value at collection; harmony/ios bookkeep by before/after deltas |
| `cloud_phone_login_failures_total` | reason | bad_password / ip_lockout / global_lockout |

- Access control: loopback only without a token; `METRICS_TOKEN` allows Bearer (timingSafeEqual); the diff between a rejection and a random 404 with the Date header removed is 0;
- Cardinality: per-metric series cap 500; excess dropped and counted in `cloud_phone_metrics_dropped_series_total`.

### 17.3 Dark mode (T-434)

- `win-tokens.css` with 54 `--win-*` tokens × light/dark; all 80 hex values in `windows-desktop.css` replaced (grep count 0);
- `theme-dark.css` uses `html[data-theme="dark"]` to raise specificity, independent of import order;
- Measured dark: taskbar 15.27:1, window body 13.32:1, title bar 10.06:1, tertiary text 6.56:1, tiles 5.82:1; light mode reverts to the original literals (no regression).

### 17.4 File convergence (T-433)

- `useDeviceScrcpyCast.js` 868→98: `scrcpy-cast/cast-context.js` keeps the "single-instance state", the rest split by startup log / socket / frames / control channel; all 31 outward fields diff-checked identical;
- `AddDeviceApplePanel.vue` 383→112; `add-device-modal.css` 997 → 16-line entry + 5 contiguous shards (concatenation diff empty).

### 17.5 Still not done

1. Android device/emulator build not verified (no Android SDK locally); `ServerUrl` only got a single-file `javac` check;
2. Dark screenshots come from a probe page (the environment password was changed, so the real workspace cannot be logged into) — a manual visual confirmation with a session is needed;
3. WS and cast session metric gauges not verified end-to-end on a real device (no device);
4. `app.js` is at 298 lines, close to the 300 cap; the next backend route change needs to split dispatch first.