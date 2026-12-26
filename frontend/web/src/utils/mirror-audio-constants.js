/** Aligned with escrcpy desktop/src/models/preference/audio/index.js + scrcpy doc/audio.md */

export const DEFAULT_AUDIO_CODEC = "opus";

export const AUDIO_BITRATE_PRESETS_KBPS = [
  { value: 64, label: "64 Kbps" },
  { value: 128, label: "128 Kbps (default)" },
  { value: 192, label: "192 Kbps" },
  { value: 256, label: "256 Kbps" },
];

/** escrcpy `audioSource.options` order */
export const MIRROR_AUDIO_SOURCES = [
  { value: "output", label: "Device output (default, REMOTE_SUBMIX)" },
  { value: "playback", label: "Playback capture (playback)" },
  { value: "mic", label: "Microphone (mic)" },
  { value: "mic-unprocessed", label: "Microphone unprocessed (mic-unprocessed)" },
  { value: "mic-camcorder", label: "Microphone camcorder (mic-camcorder)" },
  { value: "mic-voice-recognition", label: "Voice recognition (mic-voice-recognition)" },
  { value: "mic-voice-communication", label: "Voice communication microphone (mic-voice-communication)" },
  { value: "voice-call", label: "Voice call (voice-call)" },
  { value: "voice-call-uplink", label: "Voice call uplink (voice-call-uplink)" },
  { value: "voice-call-downlink", label: "Voice call downlink (voice-call-downlink)" },
  { value: "voice-performance", label: "Voice performance / karaoke (voice-performance)" },
];

/** escrcpy static `audioCode.options` when device list unavailable */
export const FALLBACK_AUDIO_CODE_OPTIONS = [
  { value: "opus", label: "opus (default codec)", codec: "opus", encoder: "" },
  { value: "aac", label: "aac (default codec)", codec: "aac", encoder: "" },
  { value: "flac", label: "flac", codec: "flac", encoder: "" },
  { value: "raw", label: "raw (PCM 16-bit LE)", codec: "raw", encoder: "" },
  {
    value: "opus & c2.android.opus.encoder",
    label: "opus - c2.android.opus.encoder",
    codec: "opus",
    encoder: "c2.android.opus.encoder",
  },
  {
    value: "aac & c2.android.aac.encoder",
    label: "aac - c2.android.aac.encoder",
    codec: "aac",
    encoder: "c2.android.aac.encoder",
  },
  {
    value: "aac & OMX.google.aac.encoder",
    label: "aac - OMX.google.aac.encoder",
    codec: "aac",
    encoder: "OMX.google.aac.encoder",
  },
];
