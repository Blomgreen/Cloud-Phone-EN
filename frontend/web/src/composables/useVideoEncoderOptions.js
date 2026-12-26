import { computed, onMounted, ref, watch } from "vue";

import {
  applyVideoEncoderSelection,
  buildEncoderSelectOptions,
  ensureDefaultVideoEncoder,
  markUnsupportedEncoderOptions,
} from "../utils/mirror-encoder-utils.js";
import { getVideoCodecSupport, probeVideoCodecSupport } from "../utils/webcodecs-support.js";

/**
 * The "can the browser decode it" gate for the encoder dropdown.
 *
 * The backend/device can set video_codec to h265/av1, but the web page only decodes with avc1.* configurations,
 * so selecting one just blacks out the screen. Unsupported entries are greyed out here, and a selected one automatically falls back to H.264.
 *
 * @param {import("vue").Ref<Array<{ codec?: string, value: string, label?: string }>>} encodersRef
 * @param {(() => { video: { encoder?: string, codec?: string } }) | null} getHolder resolves the encoder write-back target (settings / { video: settings.camera })
 * @param {((result: { from: object, to: object }) => void) | null} onFallback callback notified on fallback
 */
export function useVideoEncoderOptions(encodersRef, getHolder = null, onFallback = null) {
  const support = ref(getVideoCodecSupport());

  const options = computed(() =>
    markUnsupportedEncoderOptions(buildEncoderSelectOptions(encodersRef.value), support.value),
  );

  async function refreshSupport() {
    support.value = await probeVideoCodecSupport();
  }

  function reconcile() {
    const holder = getHolder?.();

    if (!holder?.video) {
      return null;
    }

    ensureDefaultVideoEncoder(holder, encodersRef.value);

    const current = options.value.find((item) => item.value === holder.video.encoder);

    if (!current?.unsupported) {
      return null;
    }

    const fallback = options.value.find((item) => !item.disabled);

    if (!fallback) {
      // The device only offers encoders the browser cannot decode: there is no fallback, so prompt the user to switch device/browser.
      onFallback?.({ from: current, to: null });
      return null;
    }

    applyVideoEncoderSelection(holder, fallback);
    const result = { from: current, to: fallback };
    onFallback?.(result);
    return result;
  }

  watch([encodersRef, support], reconcile, { immediate: true });

  onMounted(refreshSupport);

  if (!support.value.checked) {
    // The first paint before onMounted also needs results ASAP (the component may be cached/lazily mounted).
    refreshSupport();
  }

  return { support, options, reconcile, refreshSupport };
}
