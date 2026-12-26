/**
 * H.264 WebCodecs configuration profile selection.
 *
 * Why a separate file: browsers without hardware H.264 (headless Chromium, some Linux desktops,
 * older Safari) report **asynchronously** for `hardwareAcceleration: "prefer-hardware"`:
 * "Unsupported configuration. Check isConfigSupported() prior to calling configure().".
 * When the player side only catches synchronous exceptions, a failed configure leaves the decoder stuck frame-less forever;
 * and the canvas stays at the default 300x150 (T-438 black screen). Probe first, then configure, falling back profile by profile.
 */

export const ACCEL_CANDIDATES = ["prefer-hardware", "prefer-software", "no-preference"];

/**
 * From startIndex, find the first configuration that passes isConfigSupported().
 * @param {{ codec: string, optimizeForLatency?: boolean }} base
 * @param {number} startIndex
 * @returns {Promise<{ config: object, index: number } | null>}
 */
export async function pickSupportedConfig(base, startIndex = 0) {
  for (let index = startIndex; index < ACCEL_CANDIDATES.length; index += 1) {
    const config = { ...base, hardwareAcceleration: ACCEL_CANDIDATES[index] };
    let supported = true;
    if (typeof VideoDecoder !== "undefined" && typeof VideoDecoder.isConfigSupported === "function") {
      try {
        const result = await VideoDecoder.isConfigSupported(config);
        supported = result?.supported === true;
      } catch {
        supported = false;
      }
    }
    if (supported) {
      return { config, index };
    }
  }
  return null;
}
