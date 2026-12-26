import { MIRROR_AUDIO_SOURCES } from "./mirror-audio-constants.js";

export const MIRROR_CAPTURE_ORIENTATIONS = [
  { value: "0", label: "0°" },
  { value: "90", label: "90°" },
  { value: "180", label: "180°" },
  { value: "270", label: "270°" },
  { value: "flip0", label: "0° flip" },
  { value: "flip90", label: "90° flip" },
  { value: "flip180", label: "180° flip" },
  { value: "flip270", label: "270° flip" },
];

export const MIRROR_RESOLUTIONS = [
  { value: "original", label: "Original (device native)", maxSize: 0 },
  { value: "4k", label: "4K (long side 2160)", maxSize: 2160 },
  { value: "1440p", label: "1440p (long side 1440)", maxSize: 1440 },
  { value: "1080p", label: "1080p (long side 1920)", maxSize: 1920 },
  { value: "720p", label: "720p (long side 1280)", maxSize: 1280 },
  { value: "540p", label: "540p (long side 960)", maxSize: 960 },
];

export {
  DISPLAY_IME_POLICIES,
  NEW_DISPLAY_PRESET_GROUPS,
  NEW_DISPLAY_PRESETS,
} from "./mirror-screen-constants.js";

export const FALLBACK_AUDIO_SOURCES = MIRROR_AUDIO_SOURCES;

export const FALLBACK_VIDEO_ENCODERS = [
  { codec: "h264", value: "c2.android.avc.encoder", label: "c2.android.avc.encoder" },
  { codec: "h264", value: "OMX.google.h264.encoder", label: "OMX.google.h264.encoder" },
];

export function suggestDpi(width, height) {
  const w = Number(width) || 1920;
  const h = Number(height) || 1080;
  const diagonal = Math.hypot(w, h);
  const reference = Math.hypot(1920, 1080);
  return Math.max(120, Math.min(640, Math.round((diagonal / reference) * 420)));
}
