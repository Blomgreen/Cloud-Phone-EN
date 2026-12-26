import { formatRecordingDuration } from "../../utils/cast-recording-utils.js";
import { readExposedBoolean, readExposedNumber } from "../../utils/read-exposed-ref.js";

export function createToolbarActionPresentation({
  device,
  isCasting,
  castViewportRef,
  castOptions,
  recordingLabelTick,
  screenshotBusy,
  recordBusy,
}) {
  const screenOffActionLabel = (screenOn) => {
    if (!isCasting.value) {
      return "Screen off";
    }

    return screenOn ? "Screen off" : "Screen on";
  };

  function isCastViewportRecording() {
    return readExposedBoolean(castViewportRef.value?.isRecording, false);
  }

  function isWebCastSession() {
    return isCasting.value;
  }

  function actionLabel(action) {
    if (action.id === "screen-off") {
      const screenOn = readExposedBoolean(castViewportRef.value?.displayScreenOn);
      return screenOffActionLabel(screenOn);
    }

    if (action.id === "record" && isCastViewportRecording()) {
      void recordingLabelTick.value;
      const elapsed = readExposedNumber(castViewportRef.value?.recordingElapsedMs, 0);
      return `Recording ${formatRecordingDuration(elapsed)}`;
    }

    return action.label;
  }

  function actionIcon(action) {
    if (action.id === "screen-off") {
      const screenOn = readExposedBoolean(castViewportRef.value?.displayScreenOn);
      return screenOn ? "screen-off" : "screen-on";
    }

    if (action.id === "record" && isCastViewportRecording()) {
      return "record-active";
    }

    return action.icon;
  }

  function isActionRecording(action) {
    return action.id === "record" && isCastViewportRecording();
  }

  function isActionDisabled(action) {
    if (action.kind === "screenshot") {
      return !device.connected || screenshotBusy.value;
    }

    if (action.kind === "apps" || action.kind === "files" || action.kind === "terminal") {
      return !device.connected;
    }

    if (action.kind === "volume-menu") {
      return !isWebCastSession();
    }

    if (action.kind === "paste-clipboard") {
      return !isWebCastSession();
    }

    if (action.kind === "record") {
      if (!isWebCastSession() || recordBusy.value) {
        return true;
      }

      const supported = castViewportRef.value?.isCastRecordingSupported?.(castOptions?.value);

      if (supported === false) {
        return true;
      }

      return false;
    }

    if (action.kind === "cast-navigation") {
      if (!isWebCastSession()) {
        return true;
      }

      if (action.id === "rotate") {
        return castOptions?.value?.mirror?.video?.disabled === true;
      }

      return false;
    }

    return true;
  }

  function actionTitle(action) {
    if (action.kind === "apps") {
      if (!device.connected) {
        return "Device offline";
      }

      return action.title ?? "Manage installed apps";
    }

    if (action.kind === "files") {
      if (!device.connected) {
        return "Device offline";
      }

      return action.title ?? "Browse device files";
    }

    if (action.kind === "terminal") {
      if (!device.connected) {
        return "Device offline";
      }

      return action.title ?? "Open ADB Shell terminal";
    }

    if (action.kind === "record") {
      if (!isCasting.value) {
        return "Start casting first";
      }

      if (castViewportRef.value?.isCastRecordingSupported?.(castOptions?.value) === false) {
        return castOptions?.value?.mirror?.video?.disabled === true
          ? "This browser does not support MP3 recording"
          : "This browser does not support MP4 screen recording";
      }

      if (isCastViewportRecording()) {
        const ext = castOptions?.value?.mirror?.video?.disabled === true ? "MP3" : "MP4";
        return `Click to stop recording and save as ${ext}`;
      }

      if (castOptions?.value?.mirror?.video?.disabled === true) {
        return "Start recording device audio (save as MP3)";
      }

      return action.title ?? "Start recording the cast (save as MP4)";
    }

    return action.title ?? "";
  }

  return {
    isCastViewportRecording,
    actionLabel,
    actionIcon,
    isActionRecording,
    isActionDisabled,
    actionTitle,
  };
}
