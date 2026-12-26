/**
 * Control channel (extracted from useDeviceScrcpyCast in T-433).
 *
 * Why these live together: they are all thin wrappers around "one control frame -> one device action"
 * (navigation keys, text injection, two-way clipboard, camera control, start app, change resolution, stream-parameter resend),
 * whose only shared dependencies are sendControl and castOptions. Centralizing them spares the upper layer from caring how each frame is serialized.
 *
 * Clipboard needs special care: lastOutboundClipboard / clipboardSequence live in ctx,
 * because they deduplicate when "the device syncs back the text it was just written", otherwise it echoes back and forth.
 */
import { unref } from "vue";

import {
  COPY_KEY,
  KEY_ACTION,
  serializeCameraControl,
  serializeDisplayWakeActions,
  serializeGetClipboard,
  serializeInjectText,
  serializeNavigationActions,
  serializeNavigationPress,
  serializeResetVideo,
  serializeResizeDisplay,
  serializeSetClipboard,
  serializeStartApp,
} from "../../utils/ws-scrcpy-control.js";
import { readSystemClipboard, writeSystemClipboard } from "../../utils/cast-clipboard.js";
import {
  serializeChangeStreamParameters,
  videoSettingsFromCastOptions,
} from "../../utils/ws-scrcpy-video-settings.js";

export function createCastControlChannel({ ctx, castOptionsRef, socketApi, startup }) {
  const sendControl = socketApi.sendControl;

  /** Re-send type-101 from current castOptions (e.g. maxFps change). */
  function resendStreamParameters(reason = "options-update") {
    if (!ctx.socket || ctx.socket.readyState !== WebSocket.OPEN) {
      return false;
    }
    try {
      const body = serializeChangeStreamParameters(
        videoSettingsFromCastOptions(unref(castOptionsRef) ?? {}, ctx.sessionMeta.value),
      );
      const copy = new Uint8Array(body.byteLength);
      copy.set(body);
      sendControl(copy);
      return true;
    } catch (error) {
      startup.append(
        `Stream parameters resend failed (${reason}): ${error instanceof Error ? error.message : String(error)}`,
      );
      return false;
    }
  }

  function sendInjectText(text) {
    const value = String(text ?? "");

    if (!value) {
      return;
    }

    // A single INJECT_TEXT over 300 characters gets truncated by the backend IME channel, so slice at 300.
    for (let offset = 0; offset < value.length; offset += 300) {
      const chunk = value.slice(offset, offset + 300);
      const buffer = serializeInjectText(chunk);

      if (buffer) {
        sendControl(buffer);
      }
    }
  }

  function sendSetClipboardToDevice(text, paste = true) {
    const value = String(text ?? "");
    ctx.lastOutboundClipboard = value;
    ctx.clipboardSequence += 1n;
    const buffer = serializeSetClipboard(value, paste, ctx.clipboardSequence);

    if (buffer) {
      sendControl(buffer);
    }
  }

  async function handleDeviceClipboard(text) {
    const value = String(text ?? "");

    // Identical to the text just written means it is an echo sync; discard it.
    if (!value || value === ctx.lastOutboundClipboard) {
      return;
    }

    await writeSystemClipboard(value);
  }

  async function pasteClipboardToDevice() {
    const text = await readSystemClipboard();

    if (text == null) {
      throw new Error("Unable to read the system clipboard; please allow the browser clipboard permission.");
    }

    sendSetClipboardToDevice(text, true);
  }

  function copyClipboardFromDevice(copyKey = COPY_KEY.COPY) {
    sendControl(serializeGetClipboard(copyKey));
  }

  function sendCameraControl(payload) {
    const buffer = serializeCameraControl(payload);

    if (buffer) {
      sendControl(buffer);
    }
  }

  function sendStartApp(packageName) {
    const buffer = serializeStartApp(packageName);

    if (buffer) {
      sendControl(buffer);
    }
  }

  function sendResizeDisplay(width, height) {
    sendControl(serializeResizeDisplay(width, height));
  }

  function sendNavigationPress(actionId, phase) {
    const keyAction = phase === "down" ? KEY_ACTION.DOWN : KEY_ACTION.UP;
    const buffer = serializeNavigationPress(actionId, keyAction);

    if (buffer) {
      sendControl(buffer);
    }
  }

  function sendNavigation(actionId) {
    if (actionId === "screen-off" || actionId === "screen-on") {
      const turnOn = actionId === "screen-on";
      ctx.displayScreenOn.value = turnOn;

      if (turnOn) {
        for (const buffer of serializeDisplayWakeActions()) {
          sendControl(buffer);
        }
        // After waking the screen the decoder needs a keyframe, otherwise the picture stays on the last frame from before it went off.
        window.setTimeout(() => {
          sendControl(serializeResetVideo());
        }, 450);
      } else {
        for (const buffer of serializeNavigationActions("screen-off")) {
          sendControl(buffer);
        }
      }

      return;
    }

    for (const buffer of serializeNavigationActions(actionId)) {
      sendControl(buffer);
    }
  }

  return {
    resendStreamParameters,
    sendInjectText,
    handleDeviceClipboard,
    pasteClipboardToDevice,
    copyClipboardFromDevice,
    sendCameraControl,
    sendStartApp,
    sendResizeDisplay,
    sendNavigationPress,
    sendNavigation,
  };
}
