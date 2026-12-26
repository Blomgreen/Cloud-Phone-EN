/**
 * Keyframe wait guard: tracks the "must wait for an IDR now" state and, when the IDR is slow to arrive,
 * throttles keyframe requests to the host (avoiding interrupting the encoder on every dropped frame).
 *
 * Extracted from ws-scrcpy-annexb-player.js (T-438), preserving the original 2s throttle and timer semantics.
 */
export function createKeyframeGuard({ requestKeyframe, now = () => performance.now() }) {
  let waitTimer = 0;
  let lastRequestAt = 0;
  let needIdr = true;
  let hadIdr = false;

  const clear = () => {
    if (waitTimer) {
      clearTimeout(waitTimer);
      waitTimer = 0;
    }
  };

  const request = (immediate) => {
    needIdr = true;
    if (!immediate) {
      return;
    }
    const at = now();
    if (at - lastRequestAt < 2000) {
      return;
    }
    lastRequestAt = at;
    clear();
    try {
      requestKeyframe?.();
    } catch {
      // ignore
    }
  };

  const schedule = (delayMs = 1500) => {
    needIdr = true;
    if (waitTimer || hadIdr) {
      return;
    }
    waitTimer = setTimeout(() => {
      waitTimer = 0;
      if (!hadIdr) {
        request(true);
      }
    }, delayMs);
  };

  return {
    clear,
    request,
    schedule,
    resetOnReconfigure() {
      hadIdr = false;
      request(true);
    },
    get needIdr() {
      return needIdr;
    },
    set needIdr(value) {
      needIdr = value;
    },
    get hadIdr() {
      return hadIdr;
    },
    set hadIdr(value) {
      hadIdr = value;
    },
    onKeyframeDecoded() {
      needIdr = false;
      hadIdr = true;
      clear();
    },
  };
}
