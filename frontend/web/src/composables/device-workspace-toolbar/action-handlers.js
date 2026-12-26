import { getErrorMessage } from "../../utils/api.js";
import { logDebug, logInfo } from "../../utils/app-event-logger.js";
import { nextPreviewRotationDeg, normalizeRotationDeg } from "../../utils/canvas-rotation.js";
import { downloadDeviceScreenshot } from "../../utils/device-screenshot-download.js";
import { readExposedBoolean } from "../../utils/read-exposed-ref.js";

export function createToolbarActionHandlers({
  device,
  isCasting,
  castViewportRef,
  castOptions,
  mirrorSettingsRef,
  onHint,
  onOpenFiles,
  onOpenApps,
  onOpenTerminal,
  screenshotBusy,
  recordBusy,
  isCastViewportRecording,
  closeVolumeMenu,
}) {
  async function finalizeRecordingOnCastEnd() {
    const viewport = castViewportRef.value;

    if (!viewport?.stopCastRecording || !isCastViewportRecording()) {
      return;
    }

    recordBusy.value = true;

    try {
      await viewport.stopCastRecording(true);
      const ext = castOptions?.value?.mirror?.video?.disabled === true ? "MP3" : "MP4";
      onHint?.(`Cast ended; ${ext} saved`);
    } catch (error) {
      onHint?.(getErrorMessage(error, "Failed to save the recording"));
    } finally {
      recordBusy.value = false;
    }
  }

  async function handleRecordToggle() {
    const viewport = castViewportRef.value;

    if (!viewport?.toggleCastRecording) {
      onHint?.("Recorder is not ready");
      return;
    }

    const wasRecording = isCastViewportRecording();
    recordBusy.value = true;

    try {
      await viewport.toggleCastRecording(device.displayName ?? device.serial);
      const isAudioOnly = castOptions?.value?.mirror?.video?.disabled === true;

      logInfo("ui", wasRecording ? "toolbar.record.stop" : "toolbar.record.start", wasRecording ? "Stop recording" : "Start recording", {
        deviceSerial: device.serial,
        deviceName: device.displayName ?? device.serial,
        details: { audioOnly: isAudioOnly },
      });

      onHint?.(
        wasRecording
          ? isAudioOnly
            ? "MP3 saved"
            : "MP4 saved"
          : isAudioOnly
            ? "Start recording audio (MP3)"
            : "Start recording video (MP4)",
      );
    } catch (error) {
      onHint?.(getErrorMessage(error, "Recording failed"));
    } finally {
      recordBusy.value = false;
    }
  }

  async function handleScreenshot() {
    if (!device.connected || screenshotBusy.value) {
      return;
    }

    screenshotBusy.value = true;
    onHint?.("");
    castViewportRef.value?.playScreenshotFlash?.();

    try {
      await downloadDeviceScreenshot(device.serial, device.displayName);
      logInfo("ui", "toolbar.screenshot", "Screenshot", {
        deviceSerial: device.serial,
        deviceName: device.displayName ?? device.serial,
      });
    } catch (error) {
      onHint?.(getErrorMessage(error, "Screenshot failed"));
    } finally {
      screenshotBusy.value = false;
    }
  }

  function handleInstantNavigation(actionId) {
    if (!isCasting.value) {
      return;
    }

    const viewport = castViewportRef.value;

    if (actionId === "screen-off") {
      const screenOn = readExposedBoolean(viewport?.displayScreenOn);
      viewport?.sendNavigation?.(screenOn ? "screen-off" : "screen-on");
      return;
    }

    if (actionId === "rotate") {
      handlePreviewRotate();
      return;
    }

    logDebug("ui", "toolbar.navigation", `Sending navigation key: ${actionId}`, {
      deviceSerial: device.serial,
      deviceName: device.displayName ?? device.serial,
      details: { actionId },
    });

    viewport?.sendNavigation?.(actionId);
  }

  function handleVolumeSubAction(subAction) {
    if (!isCasting.value) {
      return;
    }

    logDebug("ui", "toolbar.volume", `Sending volume key: ${subAction.id}`, {
      deviceSerial: device.serial,
      deviceName: device.displayName ?? device.serial,
      details: { actionId: subAction.id },
    });

    castViewportRef.value?.sendNavigation?.(subAction.id);
  }

  function handlePreviewRotate() {
    const settingsVideo = mirrorSettingsRef?.value?.stepPreviewRotationDeg?.();

    let rotationDeg;

    if (settingsVideo !== undefined) {
      rotationDeg = settingsVideo;
    } else {
      const mirror = castOptions?.value?.mirror;

      if (!mirror?.video || mirror.video.disabled) {
        return;
      }

      rotationDeg = nextPreviewRotationDeg(mirror.video.rotationDeg);
      mirror.video.rotationDeg = rotationDeg;
    }

    rotationDeg = normalizeRotationDeg(rotationDeg);

    if (castOptions?.value?.mirror?.video) {
      castOptions.value.mirror.video.rotationDeg = rotationDeg;
    }

    castViewportRef.value?.applyPreviewRotation?.(rotationDeg);
    logDebug("cast", "cast.preview.rotate", `Preview rotation: ${rotationDeg}°`, {
      deviceSerial: device.serial,
      deviceName: device.displayName ?? device.serial,
      details: { rotationDeg },
    });
  }

  async function handlePasteClipboard() {
    if (!isCasting.value) {
      return;
    }

    const viewport = castViewportRef.value;

    if (!viewport?.pasteClipboardToDevice) {
      onHint?.("Paste is not ready");
      return;
    }

    try {
      await viewport.pasteClipboardToDevice();
      onHint?.("Clipboard text pasted to the phone");
      logInfo("ui", "toolbar.paste", "Paste PC clipboard to device", {
        deviceSerial: device.serial,
        deviceName: device.displayName ?? device.serial,
      });
    } catch (error) {
      onHint?.(getErrorMessage(error, "Paste failed"));
    }
  }

  function handleToolbarClick(action, event, { usesPressHold, isActionDisabled, toggleVolumeMenu }) {
    if (usesPressHold(action)) {
      event.preventDefault();
      return;
    }

    if (isActionDisabled(action)) {
      return;
    }

    if (action.kind === "screenshot") {
      void handleScreenshot();
      return;
    }

    if (action.kind === "files") {
      onOpenFiles?.();
      return;
    }

    if (action.kind === "apps") {
      onOpenApps?.();
      return;
    }

    if (action.kind === "terminal") {
      onOpenTerminal?.();
      return;
    }

    if (action.kind === "record") {
      void handleRecordToggle();
      return;
    }

    if (action.kind === "paste-clipboard") {
      void handlePasteClipboard();
      return;
    }

    if (action.kind === "volume-menu") {
      toggleVolumeMenu();
      return;
    }

    if (action.kind === "cast-navigation") {
      handleInstantNavigation(action.id);
    }
  }

  return {
    finalizeRecordingOnCastEnd,
    handleRecordToggle,
    handleScreenshot,
    handlePasteClipboard,
    handleInstantNavigation,
    handleVolumeSubAction,
    handlePreviewRotate,
    handleToolbarClick,
  };
}
