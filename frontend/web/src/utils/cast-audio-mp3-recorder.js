import { encodeInterleavedPcmToMp3 } from "./encode-pcm-mp3.js";
import { formatRecordingDuration } from "./cast-recording-utils.js";

export { formatRecordingDuration };

export function isCastAudioRecordingSupported() {
  return typeof window !== "undefined" && typeof AudioContext !== "undefined";
}

export class CastAudioMp3Recorder {
  constructor() {
    this.capture = null;
    this.startedAt = 0;
    this.timerId = null;
    this.onElapsed = null;
    this.recordingName = "";
  }

  get isActive() {
    return Boolean(this.capture?.isPcmRecordingActive?.());
  }

  async start(capture, { displayName = "recording", onElapsed } = {}) {
    if (!capture || this.isActive) {
      return false;
    }

    if (!isCastAudioRecordingSupported()) {
      throw new Error("This browser does not support audio recording.");
    }

    await capture.resumeForUserPlayback?.();
    capture.beginPcmRecording();
    this.capture = capture;
    this.recordingName = displayName;
    this.startedAt = Date.now();
    this.onElapsed = onElapsed;
    this.timerId = window.setInterval(() => {
      this.onElapsed?.(Date.now() - this.startedAt);
    }, 200);
    return true;
  }

  async stop() {
    window.clearInterval(this.timerId);
    this.timerId = null;
    this.onElapsed = null;

    const capture = this.capture;
    this.capture = null;

    if (!capture) {
      return null;
    }

    const pcm = capture.endPcmRecording();

    if (!pcm?.length) {
      throw new Error(
        "No audio data was captured. Make sure the audio-only cast is connected, the device is producing sound, and you record for at least a few seconds.",
      );
    }

    const blob = encodeInterleavedPcmToMp3(pcm);

    if (!blob?.size) {
      throw new Error("MP3 encoding failed; please retry.");
    }

    return blob;
  }
}
