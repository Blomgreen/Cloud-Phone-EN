/**
 * Session orchestration: start / stop / rotation / recording linkage (extracted from useDeviceScrcpyCast in T-433).
 *
 * Why this layer must exist: beginCast is "sequence" itself — write logs and state first, then open the socket,
 * then attach interaction and keyboard, and only then set streaming. Swapping any step makes the UI flash a transient state
 * (e.g. streaming while touch is not yet bound). So even though it calls several modules, it stays one sequentially-executed function.
 *
 * The dependency direction is deliberately one-way: session → socket / transport / frameState / startup / control,
 * the only reverse edge is transport notifying the first frame via the injected frameState callback, never referencing session, to avoid circular dependencies.
 */
import { nextTick, onBeforeUnmount, unref, watch } from "vue";

import { startDeviceCast, stopDeviceCast } from "../../utils/cast-api.js";
import { applyStagePreviewRotation } from "../../utils/canvas-rotation.js";
import { attachCastInteraction } from "../../utils/scrcpy-cast-interaction.js";
import { attachCastKeyboard } from "../../utils/scrcpy-cast-keyboard.js";
import { isAudioOnlyCast } from "../../utils/scrcpy-cast-helpers.js";
import { WsScrcpyAnnexBPlayer } from "../../utils/ws-scrcpy-annexb-player.js";
import { WsScrcpyAudioCanvas } from "../../utils/ws-scrcpy-audio-canvas.js";
import { useScrcpyCastRecording } from "../useScrcpyCastRecording.js";
import { openScrcpyServerSetup } from "../../utils/scrcpy-server-setup-state.js";

export function createCastSession({
  ctx,
  serialRef,
  canvasRef,
  castOptionsRef,
  rotatorRef,
  viewportRef,
  castHooks,
  socketApi,
  startup,
  transport,
  frameState,
}) {
  const isCastActive = castHooks.isCastActive ?? (() => true);
  const getInteractionEnabled = castHooks.getInteractionEnabled ?? (() => true);
  const sendControl = socketApi.sendControl;

  const recording = useScrcpyCastRecording({
    castOptionsRef,
    canvasRef,
    player: ctx.player,
    getAudioPlayback: () => ctx.audioPlayback,
    status: ctx.status,
    serialRef,
  });

  async function beginCast(payload) {
    const serial = serialRef.value;

    if (!serial) {
      throw new Error("Invalid device serial; cannot start casting.");
    }

    if (!payload?.success) {
      throw new Error("Invalid cast session.");
    }

    ctx.errorMessage.value = "";
    ctx.status.value = "starting";
    ctx.screenSize.value = { width: 0, height: 0 };
    ctx.showStartupLogs.value = true;
    startup.reset();
    startup.append("User clicked start cast");
    startup.append("Requesting the backend to start the cast…");
    startup.ingest(payload?.startupLogs);
    startup.append("Frontend: scrcpy started successfully");

    const audioOnly = isAudioOnlyCast(unref(castOptionsRef));

    // Check browser capability before connecting: otherwise the socket is open and the backend is streaming, but the frontend cannot decode,
    // leaving the user with a startup log that never moves.
    if (audioOnly) {
      if (!WsScrcpyAudioCanvas.isSupported()) {
        ctx.status.value = "error";
        ctx.errorMessage.value = "This browser does not support Web Audio; audio-only mode is unavailable.";
        throw new Error(ctx.errorMessage.value);
      }
    } else if (!WsScrcpyAnnexBPlayer.isSupported()) {
      ctx.status.value = "error";
      ctx.errorMessage.value = "This browser does not support WebCodecs H.264 decoding (use Chrome / Edge).";
      throw new Error(ctx.errorMessage.value);
    }

    ctx.sessionMeta.value = payload;
    ctx.backendSessionActive = true;
    ctx.logPollConsumed = Array.isArray(payload?.startupLogs) ? payload.startupLogs.length : 0;
    startup.startPolling(serial);

    await nextTick();
    startup.append("Connecting to the WebSocket video stream…");
    await transport.openWebSocket(serial);
    const castOptions = unref(castOptionsRef) ?? {};
    ctx.unbindCanvas?.();

    const interactionEnabled = castOptions.castMode !== "camera" && getInteractionEnabled();

    ctx.unbindCanvas = attachCastInteraction({
      canvas: canvasRef.value,
      getScreenSize: frameState.getEffectiveScreenSize,
      getRotator: () => rotatorRef?.value ?? null,
      hasScreenInfo: () => frameState.getEffectiveScreenSize().width > 0,
      sendControl,
      interactionEnabled,
    });

    ctx.unbindKeyboard?.();
    const keyboardRoot = viewportRef?.value ?? canvasRef.value;
    ctx.unbindKeyboard =
      interactionEnabled && keyboardRoot
        ? attachCastKeyboard({
            root: keyboardRoot,
            sendControl,
          })
        : null;
    applyPreviewRotation(unref(castOptionsRef)?.mirror?.video?.rotationDeg ?? 0);
    ctx.status.value = "streaming";

    if (audioOnly && typeof ctx.player.value?.resumeForUserPlayback === "function") {
      void ctx.player.value.resumeForUserPlayback();
    }
  }

  /** @deprecated Prefer workspace calling cast-api then beginCast(payload). */
  async function startCast() {
    const serial = serialRef.value;

    if (!serial) {
      throw new Error("Invalid device serial; cannot start casting.");
    }

    try {
      const options = unref(castOptionsRef) ?? { maxSize: 1024 };
      const payload = await startDeviceCast(serial, options);

      if (payload?.error === "scrcpy_server_missing") {
        ctx.status.value = "error";
        ctx.errorMessage.value = payload.message ?? "scrcpy-server is not installed on the device";
        openScrcpyServerSetup({ reason: "Device-side scrcpy-server not found when starting the cast", detail: payload.install ?? null });
        throw new Error(ctx.errorMessage.value);
      }

      await beginCast(payload);
    } catch (error) {
      ctx.status.value = "error";
      ctx.errorMessage.value = error instanceof Error ? error.message : "Failed to start the cast";
      await stopCast({ backend: ctx.backendSessionActive });
      throw error;
    }
  }

  async function resumeCastAudio() {
    const currentPlayer = ctx.player.value;

    if (typeof currentPlayer?.resumeForUserPlayback === "function") {
      await currentPlayer.resumeForUserPlayback();
      return;
    }

    await ctx.audioPlayback?.resumeForUserPlayback?.();
  }

  function applyPreviewRotation(degrees) {
    applyStagePreviewRotation(
      rotatorRef?.value ?? null,
      degrees,
      viewportRef?.value ?? null,
    );

    // When the canvas size changes the touch mapping must be recomputed; the interaction layer listens for window resize, so trigger it once here,
    // because it is attached to window and rotation does not change the window size.
    if (typeof window !== "undefined") {
      requestAnimationFrame(() => {
        window.dispatchEvent(new Event("resize"));
      });
    }
  }

  async function stopCast(options = {}) {
    const serial = serialRef.value;
    const shouldStopBackend = options.backend ?? ctx.backendSessionActive;
    const sessionKey = ctx.sessionMeta.value?.sessionKey;

    await recording.stopCastRecording(true);
    socketApi.close();
    startup.hide();
    startup.reset();
    ctx.screenSize.value = { width: 0, height: 0 };
    ctx.status.value = "idle";
    ctx.errorMessage.value = "";
    ctx.sessionMeta.value = null;
    ctx.backendSessionActive = false;

    // When the component has switched away (e.g. back from the cast page to the list), do not send stop: isCastActive being false means
    // the current tab has been taken over by another session, and a POST now would wrongly stop someone else's stream.
    if (!serial || !shouldStopBackend || !isCastActive()) {
      return;
    }

    ctx.stopRequest?.abort();
    ctx.stopRequest = new AbortController();

    try {
      await stopDeviceCast(serial, {
        signal: ctx.stopRequest.signal,
        sessionKey: sessionKey || undefined,
      });
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") {
        return;
      }
    } finally {
      ctx.stopRequest = null;
    }
  }

  watch(
    () => unref(castOptionsRef)?.mirror?.video?.rotationDeg,
    (degrees) => {
      applyPreviewRotation(degrees ?? 0);
    },
  );

  watch(ctx.status, (next, prev) => {
    // Recording depends on the stream being established: flush to disk as soon as it leaves streaming, otherwise the file length drags on until the next start.
    if (prev === "streaming" && next !== "streaming" && recording.isRecording.value) {
      void recording.stopCastRecording(true);
    }
  });

  onBeforeUnmount(() => {
    if (isCastActive()) {
      void stopCast();
    }
  });

  return { beginCast, startCast, stopCast, resumeCastAudio, applyPreviewRotation, recording };
}
