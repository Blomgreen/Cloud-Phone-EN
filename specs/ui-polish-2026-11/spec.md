---
status: frozen
owner: lead
task: T-439
---

# Console UI convergence: gallery cards / setting rows / action buttons / screenshot thumbnails

## 1 Background
After Waydroid ran end-to-end on a real device, the gallery thumbnails and settings panel exposed a batch of hard defects: broken thumbnails (`exec-out screencap -p` doesn't return PNG), card heights stretched vertically with long fields pushing to three lines, setting-row labels wrapping and squeezing the help question mark onto the next line, and "Start cast" occupying its spot in a disabled state while casting.

## 2 Goals
- Unified gallery card heights; thumbnail failure degrades to a placeholder instead of a broken-image alt text; device screenshots actually produce images.
- Setting rows: label/control/question mark aligned in three columns; Chinese labels not truncated.
- While casting, keep only "Cancel cast"; while not casting, keep only "Start cast".

## 3 Non-goals
- No changes to the color system or dark theme, no changes to the cast protocol, no changes to the Android side.

## 4 User path and interface contract
- Gallery: `GET /api/devices/<serial>/screenshot` must return a PNG starting with `89 50 4E 47`.
- Device side: if `adb exec-out screencap -p` returns non-PNG, the server automatically falls back to `shell screencap` + `pull`.

## 5 Data and state model
- `DeviceCard`: `displaySrc` / `screenshotFailed`; on `@error` release the object URL and set the failed state.
- Setting-row CSS: `grid-template-columns: 8rem minmax(0,1fr) auto`.

## 6 Errors and boundaries
- Neither screenshot path yields PNG → throw `screenshot_not_png`; the frontend shows a "Screenshot failed" placeholder.
- Over-long labels: wrap instead of ellipsis; over-long controls: ellipsis.

## 7 Acceptance assertions
- AC-1 Gallery online cards show device thumbnails (not broken images, not "waiting for screenshot"); see `tools/.tmp/T-439/21-gallery.png`.
- AC-2 Two cards on the same screen have equal-height 13rem preview areas; long product names ellipsized to at most two lines.
- AC-3 While casting, the bottom bar shows only "Cancel cast" (red); while not casting, only "Start cast".
- AC-4 The setting row "Display orientation (capture)" shows in full; the question mark is on the same line as the control.
- AC-5 Text contrast: primary button white-on-green 5.02:1, online badge 6.49:1, secondary text 4.76:1.
- AC-6 `npx vite build` passes; 0 console errors on the page.

## 8 Dependencies and assumptions
- Evidence: before/after screenshots under `docs`/`tools/.tmp/T-439/`; `/tmp/contrast.mjs` output.
- Assumption: Waydroid's adbd treats exec-out as a text stream, so the pull fallback must be kept.

## 9 Open questions
- none