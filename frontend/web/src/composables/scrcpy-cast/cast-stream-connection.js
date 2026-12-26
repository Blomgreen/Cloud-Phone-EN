/**
 * WebSocket video stream connection lifecycle (extracted from useDeviceScrcpyCast in T-433).
 *
 * Why this whole section cannot be split further: it arbitrates around three local variables (settled / videoPipeLive /
 * streamParametersSent) with "soft-ready on whichever arrives first, otherwise hard-fail on timeout"; splitting it would require
 * hoisting this state into module-level fields, which is more prone to cross-contamination between connections. This keeps a single function +
 * inline closures, moving only the connection-independent checks (first-frame sniff, error wording) to cast-stream-probe.js.
 */
import { unref } from "vue";

import { buildCastWebSocketUrl, handleWsScrcpyBinary, isAudioOnlyCast, isCastAudioEnabled } from "../../utils/scrcpy-cast-helpers.js";
import { parseCastErrorMessage } from "../../utils/cast-error-message.js";
import { serializeChangeStreamParameters, videoSettingsFromCastOptions } from "../../utils/ws-scrcpy-video-settings.js";
import { serializeResetVideo } from "../../utils/ws-scrcpy-control.js";
import { WsScrcpyAnnexBPlayer } from "../../utils/ws-scrcpy-annexb-player.js";
import { WsScrcpyAudioCanvas, isScrcpyAudioPacket } from "../../utils/ws-scrcpy-audio-canvas.js";
import { WsScrcpyAudioPlayback } from "../../utils/ws-scrcpy-audio-playback.js";

import { formatCastErrorForUser, isVideoStreamStart } from "./cast-stream-probe.js";

export function createCastStreamConnection({ ctx, canvasRef, castOptionsRef, socketApi, startup, frameState, control }) {
  const appendStartupLog = startup.append;

  function openWebSocket(serial) {
    return new Promise((resolve, reject) => {
      socketApi.close();

      const castOptions = unref(castOptionsRef) ?? {};
      const canvas = canvasRef.value;

      if (!canvas) {
        reject(new Error("Cast canvas not ready"));
        return;
      }

      const audioOnly = isAudioOnlyCast(castOptions);
      const nextPlayer = audioOnly ? new WsScrcpyAudioCanvas(canvas) : new WsScrcpyAnnexBPlayer(canvas);
      ctx.player.value = nextPlayer;
      nextPlayer.onFirstFrameRendered = frameState.markFirstFrameRendered;
      if (!audioOnly && typeof nextPlayer.onNeedKeyframe !== "undefined") {
        // Rate-limit keyframe requests after packet loss: each RESET_VIDEO makes the device truly re-encode a frame,
        // and firing them back-to-back turns a weak network into repeated stutter.
        let lastResetAt = 0;
        nextPlayer.onNeedKeyframe = () => {
          const now = Date.now();
          if (now - lastResetAt < 2000) {
            return;
          }
          lastResetAt = now;
          try {
            socketApi.sendControl(serializeResetVideo());
          } catch {
            // Keyframe requests are best-effort: stay silent when the socket is already down; the close event handles cleanup.
          }
        };
      }

      if (!audioOnly && typeof nextPlayer.onVideoFrameSize !== "undefined") {
        nextPlayer.onVideoFrameSize = frameState.applyControlVideoSize;
      }

      ctx.audioPlayback?.destroy();
      ctx.audioPlayback =
        !audioOnly && isCastAudioEnabled(castOptions) && WsScrcpyAudioPlayback.isSupported()
          ? new WsScrcpyAudioPlayback()
          : null;

      ctx.socket = new WebSocket(buildCastWebSocketUrl(serial, ctx.sessionMeta.value));
      ctx.socket.binaryType = "arraybuffer";

      let settled = false;
      let videoPipeLive = false;

      const settleReady = () => {
        if (settled) {
          return;
        }

        settled = true;
        clearTimeout(readyTimeout);
        clearStreamParamRetry?.();
        clearSettleFallback?.();
        ctx.openWebSocketReady = null;
        resolve();
      };

      const failReady = (error) => {
        if (settled) {
          return;
        }

        settled = true;
        clearTimeout(readyTimeout);
        clearStreamParamRetry?.();
        clearSettleFallback?.();
        ctx.openWebSocketReady = null;
        reject(error instanceof Error ? error : new Error(String(error)));
      };

      ctx.openWebSocketReady = settleReady;

      let streamParametersSent = false;
      let streamParamRecovered = false;
      let streamParamRetryTimer = null;
      let streamParamRetryCount = 0;
      let settleFallbackTimer = null;

      const clearStreamParamRetry = () => {
        if (streamParamRetryTimer) {
          clearTimeout(streamParamRetryTimer);
          streamParamRetryTimer = null;
        }
      };

      const clearSettleFallback = () => {
        if (settleFallbackTimer) {
          clearTimeout(settleFallbackTimer);
          settleFallbackTimer = null;
        }
      };

      // Fail fast — 30s left the multi-app window stuck on a loading overlay.
      const readyTimeout = setTimeout(() => {
        if (audioOnly) {
          settleReady();
          return;
        }
        // Prefer soft-ready over hard-fail: VD may exist while decode still warms up.
        if (streamParametersSent) {
          appendStartupLog("First frame is slow; ending the wait early (keeping the stream)");
          settleReady();
          return;
        }
        failReady(new Error("Timed out waiting for video; please retry"));
      }, 8_000);

      const sendStreamParameters = (reason) => {
        if (!ctx.socket || ctx.socket.readyState !== WebSocket.OPEN) {
          appendStartupLog(`Stream parameters not sent (socket not ready, ${reason})`);
          return false;
        }

        try {
          const options = unref(castOptionsRef) ?? {};
          const body = serializeChangeStreamParameters(
            videoSettingsFromCastOptions(options, ctx.sessionMeta.value),
          );
          const copy = new Uint8Array(body.byteLength);
          copy.set(body);
          socketApi.sendControl(copy);
          streamParametersSent = true;
          appendStartupLog(`Stream parameters sent (${reason}, ${copy.byteLength}B)`);
          return true;
        } catch (error) {
          appendStartupLog(
            `Stream parameters send failed (${reason}): ${error instanceof Error ? error.message : String(error)}`,
          );
          return false;
        }
      };

      const scheduleStreamParamRetries = () => {
        clearStreamParamRetry();
        streamParamRetryCount = 0;
        streamParamRetryTimer = setTimeout(() => {
          streamParamRetryTimer = null;
          if (settled || videoPipeLive || !ctx.socket || ctx.socket.readyState !== WebSocket.OPEN) {
            return;
          }
          streamParamRetryCount += 1;
          sendStreamParameters("retry-1");
        }, 1200);
      };

      ctx.socket.addEventListener("open", () => {
        appendStartupLog("WebSocket connected");
        sendStreamParameters("ws-open");
        scheduleStreamParamRetries();
        socketApi.queueStartAppAfterConnect(400);
        // Fallback: never leave callers blocked if video NALs are delayed.
        clearSettleFallback();
        settleFallbackTimer = setTimeout(() => {
          settleFallbackTimer = null;
          if (!settled && streamParametersSent) {
            appendStartupLog("Stream parameters sent; ending the connection wait");
            settleReady();
          }
        }, 700);
      });

      ctx.socket.addEventListener("message", (event) => {
        if (typeof event.data === "string") {
          const castError = parseCastErrorMessage(event.data);
          if (castError) {
            const friendly = formatCastErrorForUser(castError);
            ctx.status.value = "error";
            ctx.errorMessage.value = friendly;
            appendStartupLog(`Device error: ${castError.code} ${castError.message || ""}`.trim());
            clearStreamParamRetry();
            clearSettleFallback();
            failReady(new Error(friendly));
          }
          return;
        }

        if (!videoPipeLive && isVideoStreamStart(event.data)) {
          videoPipeLive = true;
          clearStreamParamRetry();
          clearSettleFallback();
          appendStartupLog("Video stream received");
          if (!settled && !audioOnly) {
            settleReady();
          }
          // Do not RESET_VIDEO here — first IDR usually arrives with the stream;
          // forcing a reset mid-start causes a visible hitch on multi-app VD.
        }

        handleWsScrcpyBinary(
          {
            player: ctx.player.value,
            audioPlayback: ctx.audioPlayback,
            status: ctx.status,
            errorMessage: ctx.errorMessage,
            onInitialInfo: () => {
              if (!streamParametersSent) {
                appendStartupLog("Device responded; sending stream parameters");
                sendStreamParameters("scrcpy-initial");
              } else {
                appendStartupLog("Device responded; stream parameters already sent");
                clearStreamParamRetry();
              }
              streamParamRecovered = true;
              socketApi.queueStartAppAfterConnect(400);
              // Server is alive — enough to unblock beginCast for multi-app UI.
              if (!settled && streamParametersSent) {
                clearSettleFallback();
                settleReady();
              }
            },
            onDeviceMessage: (message) => {
              if (message.type === "clipboard" && message.text != null) {
                void control.handleDeviceClipboard(message.text);
              }
            },
          },
          event.data,
        );

        if (!settled && audioOnly) {
          const bytes = new Uint8Array(event.data);

          if (isScrcpyAudioPacket(bytes)) {
            clearStreamParamRetry();
            settleReady();
          }
        }
      });

      ctx.socket.addEventListener("error", () => {
        failReady(new Error("Cast WebSocket connection failed"));
      });

      ctx.socket.addEventListener("close", (event) => {
        clearTimeout(readyTimeout);

        if (!settled) {
          const reason = typeof event.reason === "string" && event.reason.trim()
            ? event.reason.trim()
            : "Cast WebSocket connection closed";
          failReady(new Error(reason));
          return;
        }

        if (ctx.status.value === "streaming") {
          ctx.status.value = "error";
          ctx.errorMessage.value = "Cast connection lost";
        }
      });
    });
  }

  return { openWebSocket };
}
