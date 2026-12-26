/**
 * WebSocket connection handle + control frame sending + delayed START_APP (extracted from useDeviceScrcpyCast in T-433).
 *
 * Why sendControl sits at the bottom layer: it is the single exit for all control channels (navigation, text injection, clipboard, camera,
 * stream parameters). Binary frames must stay "one self-contained frame"; if upper layers each wrap them,
 * ArrayBuffer/Uint8Array view-offset problems appear (see the copy below).
 * close() is responsible for cleaning up all side resources of a session (player, audio, canvas/keyboard unbinding),
 * so it must also stay in this module that holds the socket.
 */
import { unref } from "vue";

import {
  isNewDisplayEnabled,
  resolveStartAppPackage,
} from "../../utils/mirror-screen-utils.js";
import { serializeStartApp } from "../../utils/ws-scrcpy-control.js";

export function createCastSocket({ ctx, castOptionsRef, onControlSent }) {
  function sendControl(buffer) {
    if (!ctx.socket || ctx.socket.readyState !== WebSocket.OPEN) {
      return;
    }

    // ws.send only accepts a complete frame: a TypedArray with an offset must be copied again,
    // otherwise the browser sends the whole underlying ArrayBuffer and the backend decodes misaligned commands.
    if (buffer instanceof ArrayBuffer) {
      ctx.socket.send(buffer);
    } else if (ArrayBuffer.isView(buffer)) {
      const copy = new Uint8Array(buffer.byteLength);
      copy.set(new Uint8Array(buffer.buffer, buffer.byteOffset, buffer.byteLength));
      ctx.socket.send(copy);
    } else {
      ctx.socket.send(buffer);
    }
    onControlSent?.(buffer);
  }

  function clearStartAppTimer() {
    if (ctx.startAppTimer) {
      clearTimeout(ctx.startAppTimer);
      ctx.startAppTimer = null;
    }
  }

  function queueStartAppAfterConnect(delayMs) {
    const screen = unref(castOptionsRef)?.mirror?.screen ?? {};
    const packageName = resolveStartAppPackage(screen);

    if (!packageName || ctx.startAppSent) {
      return;
    }

    // Official/web path: start_app in type-101 extras launches when the VD is ready.
    // Do not send a delayed START_APP control — it only adds 2–4s of empty wait.
    if (isNewDisplayEnabled(screen) && String(screen.newDisplayApp || "").trim()) {
      ctx.startAppSent = true;
      return;
    }

    const baseDelay = delayMs ?? 400;

    const sendOnce = () => {
      if (!ctx.socket || ctx.socket.readyState !== WebSocket.OPEN) {
        return;
      }

      const buffer = serializeStartApp(packageName);

      if (buffer) {
        sendControl(buffer);
      }
    };

    clearStartAppTimer();
    ctx.startAppTimer = setTimeout(() => {
      ctx.startAppTimer = null;
      ctx.startAppSent = true;
      sendOnce();
    }, baseDelay);
  }

  function close() {
    clearStartAppTimer();
    ctx.startAppSent = false;
    ctx.openWebSocketReady = null;
    ctx.unbindCanvas?.();
    ctx.unbindCanvas = null;
    ctx.unbindKeyboard?.();
    ctx.unbindKeyboard = null;
    ctx.lastOutboundClipboard = "";

    if (ctx.socket) {
      ctx.socket.close();
      ctx.socket = null;
    }

    ctx.player.value?.destroy();
    ctx.player.value = null;
    ctx.audioPlayback?.destroy();
    ctx.audioPlayback = null;
    ctx.sessionMeta.value = null;
    ctx.displayScreenOn.value = true;
  }

  return { sendControl, clearStartAppTimer, queueStartAppAfterConnect, close };
}
