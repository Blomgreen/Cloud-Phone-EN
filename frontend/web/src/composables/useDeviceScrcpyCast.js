/**
 * Frontend orchestration entry point for device casting (scrcpy over WebSocket).
 *
 * T-433 extracted 6 modules from here (composables/scrcpy-cast/):
 *   cast-context.js           shared state container (one per session)
 *   cast-startup-log.js       startup logs + backend log polling
 *   cast-socket.js            socket handle / sendControl / START_APP / cleanup
 *   cast-frame-state.js       first-frame readiness and frame size
 *   cast-stream-connection.js WebSocket connection and "soft-ready on whichever arrives first" arbitration
 *   cast-control-channel.js   wrappers for the various control frames
 *   cast-session.js           beginCast / stopCast / rotation / recording linkage
 *
 * Why keep this layer instead of letting callers assemble directly: the returned object (33 fields) is
 * the stable contract DeviceCastViewport / DeviceWorkspace depend on, and the assembly order determines
 * the dependency direction (socket → frameState → control → transport → session); changes are concentrated here.
 */
import { createCastContext } from "./scrcpy-cast/cast-context.js";
import { createCastControlChannel } from "./scrcpy-cast/cast-control-channel.js";
import { createCastFrameState } from "./scrcpy-cast/cast-frame-state.js";
import { createCastSession } from "./scrcpy-cast/cast-session.js";
import { createCastSocket } from "./scrcpy-cast/cast-socket.js";
import { createCastStartupLogChannel } from "./scrcpy-cast/cast-startup-log.js";
import { createCastStreamConnection } from "./scrcpy-cast/cast-stream-connection.js";

export function useDeviceScrcpyCast(
  serialRef,
  canvasRef,
  castOptionsRef,
  rotatorRef,
  viewportRef,
  castHooks = {},
) {
  const ctx = createCastContext();
  const startup = createCastStartupLogChannel({ ctx, serialRef });
  const socketApi = createCastSocket({
    ctx,
    castOptionsRef,
    onControlSent: castHooks.onControlSent,
  });
  const frameState = createCastFrameState({ ctx, startup });
  const control = createCastControlChannel({ ctx, castOptionsRef, socketApi, startup });
  const transport = createCastStreamConnection({
    ctx,
    canvasRef,
    castOptionsRef,
    socketApi,
    startup,
    frameState,
    control,
  });
  const session = createCastSession({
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
  });

  return {
    status: ctx.status,
    errorMessage: ctx.errorMessage,
    startupLogText: ctx.startupLogText,
    showStartupLogs: ctx.showStartupLogs,
    screenSize: ctx.screenSize,
    sessionMeta: ctx.sessionMeta,
    beginCast: session.beginCast,
    startCast: session.startCast,
    stopCast: session.stopCast,
    sendNavigationPress: control.sendNavigationPress,
    sendNavigation: control.sendNavigation,
    displayScreenOn: ctx.displayScreenOn,
    applyPreviewRotation: session.applyPreviewRotation,
    isRecording: session.recording.isRecording,
    recordingElapsedMs: session.recording.recordingElapsedMs,
    castVideoRecordingSupported: session.recording.castVideoRecordingSupported,
    castAudioRecordingSupported: session.recording.castAudioRecordingSupported,
    isCastRecordingSupported: session.recording.isCastRecordingSupported,
    startCastRecording: session.recording.startCastRecording,
    stopCastRecording: session.recording.stopCastRecording,
    toggleCastRecording: session.recording.toggleCastRecording,
    resumeCastAudio: session.resumeCastAudio,
    sendCameraControl: control.sendCameraControl,
    sendControl: socketApi.sendControl,
    resendStreamParameters: control.resendStreamParameters,
    sendInjectText: control.sendInjectText,
    pasteClipboardToDevice: control.pasteClipboardToDevice,
    copyClipboardFromDevice: control.copyClipboardFromDevice,
    getEffectiveScreenSize: frameState.getEffectiveScreenSize,
    sendStartApp: control.sendStartApp,
    sendResizeDisplay: control.sendResizeDisplay,
  };
}
