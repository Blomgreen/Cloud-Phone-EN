---
status: frozen
owner: lead
task: T-438
---

# Cast first-frame black screen: decode-config fallback

## 1 Background (≤5 lines)
After clicking "Start cast" in the Web workspace, the browser does receive Annex-B video frames (CDP counted 14 large frames / 154 KB), but the `<canvas>` stays at the default `300x150` and the picture is fully black. Device-side encoding is fine; `ffprobe` can decode.

## 2 Goals (1–3)
- When the browser doesn't support H.264 decoding with `hardwareAcceleration: "prefer-hardware"`, automatically fall back to `prefer-software` / `no-preference` and produce the first frame.

## 3 Non-goals
- No changes to device-side capture/encoding parameters, no changes to the backend WS proxy, no software-decode wasm fallback.

## 4 User path and interface contract
- Path: workspace → Start cast → WS `/api/devices/<serial>/cast/ws` → receive `scrcpy_initial` and the type-101 reply → Annex-B frames.
- Contract: probe with `VideoDecoder.isConfigSupported()` before `VideoDecoder.configure()`; if it fails, move to the next tier; on an async `error` callback, step down one more tier and retry once.

## 5 Data and state model
- `_configAttempt`: index of the current acceleration tier (0 prefer-hardware / 1 prefer-software / 2 no-preference).
- `_configSeq`: config generation; if the generation differs after an async probe returns, discard the result.
- Keyframe guard state: `needIdr` / `hadIdr` (`h264-keyframe-guard.js`).

## 6 Errors and boundaries
- All three tiers unsupported: `lastError` records `H.264 decode config unsupported: <codec>`; no further keyframe requests.
- `isConfigSupported` throws: treated as unsupported; keep stepping down.
- After a decoder error, `state` becomes `closed`; the `VideoDecoder` must be rebuilt before retrying.

## 7 Acceptance assertions
- AC-1: In an environment where `VideoDecoder.isConfigSupported({codec:"avc1.42c029",hardwareAcceleration:"prefer-hardware"})` returns `supported:false`, after starting the cast in the UI the canvas size equals the frame size (1280x768) and the center pixel is not pure black.
- AC-2: `configure ... prefer-software` appears in `window.__dec`, followed by `out 1280x768`.
- AC-3: No new console `error` / `exception`.

## 8 Dependencies and assumptions
- Evidence: `tools/.tmp/T-438/ui-cast-fixed.png` (post-fix screenshot), CDP scripts `/tmp/cdp8.mjs` (decoder instrumentation), `/tmp/cdp9.mjs` (three-tier probe output).
- Assumption: headless Chromium 156 has no hardware H.264 decode, so `prefer-hardware` is necessarily unavailable.

## 9 Open questions
- none