/**
 * Shared state container for the cast (scrcpy) session (extracted from useDeviceScrcpyCast in T-433).
 *
 * Why one mutable object written by several modules instead of a ref per module:
 * The original implementation was a single function closure; `socket` / `player` / `audioPlayback` / `openWebSocketReady`
 * exist once per session and every function reads/writes the same variable. If each split module
 * declared its own, frames sent by the control channel would never reach the real socket, and a dropped stream could not clear the real player.
 * So this keeps the "one instance, many references" semantics, with field names matching the original one-to-one for easy comparison.
 *
 * Note: only state that drives the view uses a ref; pure connection-phase handles (socket / timer) stay plain fields
 * to avoid pointlessly triggering reactive tracking.
 */
import { ref, shallowRef } from "vue";

import { createCastStartupLog } from "../../utils/cast-startup-log.js";

export function createCastContext() {
  return {
    // ---- View state ----
    status: ref("idle"),
    errorMessage: ref(""),
    startupLogText: ref("Waiting for connection logs…"),
    showStartupLogs: ref(false),
    // The player internally holds decoder and canvas bindings; it must not be deeply proxied, or the WebCodecs objects get hijacked.
    player: shallowRef(null),
    screenSize: ref({ width: 0, height: 0 }),
    sessionMeta: ref(null),
    displayScreenOn: ref(true),

    // ---- Startup logs ----
    startupLog: createCastStartupLog(),
    logPollTimer: null,
    logPollConsumed: 0,

    // ---- Connection-phase handles (non-reactive) ----
    socket: null,
    stopRequest: null,
    unbindCanvas: null,
    unbindKeyboard: null,
    /** True after POST /cast/start succeeded (backend has a session). */
    backendSessionActive: false,
    audioPlayback: null,
    startAppTimer: null,
    startAppSent: false,
    openWebSocketReady: null,
    clipboardSequence: 0n,
    lastOutboundClipboard: "",
  };
}
