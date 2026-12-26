/**
 * Frame size and first-frame state (extracted from useDeviceScrcpyCast in T-433).
 *
 * Why separate from connection and UI: these three functions are called from two paths at once —
 * (1) player callbacks (first frame rendered, video frame size changes); (2) the interaction layer (attachCastInteraction
 * asks for the current frame size on every touch). Keeping them here lets both sides share one screenSize
 * without making player callbacks depend on the session module, avoiding a circular dependency.
 */
export function createCastFrameState({ ctx, startup }) {
  function markFirstFrameRendered() {
    // openWebSocketReady is the soft-ready signal that "the first frame arrived": beginCast returns only after it resolves,
    // but later frames keep arriving (see the fallback note in openWebSocket).
    ctx.openWebSocketReady?.();

    if (!ctx.showStartupLogs.value) {
      return;
    }
    const size = ctx.screenSize.value;
    if (size.width > 0 && size.height > 0) {
      startup.append(`Video size ${size.width} × ${size.height}`);
    }
    startup.append("First frame rendered");
    startup.hide();
  }

  function applyControlVideoSize(size) {
    if (!size?.width || !size?.height) {
      return;
    }

    // Do not write the ref when the size is unchanged: the interaction layer watches it, and a pointless assignment makes it recompute the touch mapping.
    if (
      ctx.screenSize.value.width === size.width &&
      ctx.screenSize.value.height === size.height
    ) {
      return;
    }

    ctx.screenSize.value = { width: size.width, height: size.height };
  }

  function getEffectiveScreenSize() {
    if (ctx.screenSize.value.width > 0 && ctx.screenSize.value.height > 0) {
      return ctx.screenSize.value;
    }

    return { width: 0, height: 0 };
  }

  return { markFirstFrameRendered, applyControlVideoSize, getEffectiveScreenSize };
}
