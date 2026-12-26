/**
 * Startup log channel (extracted from useDeviceScrcpyCast in T-433).
 *
 * Why a separate module: startup log write points are scattered across three paths — connection, stream parameters, errors —
 * and it serves two roles at once: (1) the scrolling text on the panel; (2) forwarding each line via bridgeCastStreamLog
 * to the "Logs" page. Keeping it in one place guarantees the two stay consistent forever.
 * Backend log polling lives here too, because its only consumer is this text.
 */
import { bridgeCastStreamLog } from "../../utils/cast-stream-log-bridge.js";
import { getDeviceCastStatus } from "../../utils/cast-api.js";

export function createCastStartupLogChannel({ ctx, serialRef }) {
  function sync() {
    ctx.startupLogText.value = ctx.startupLog.textValue();
  }

  function append(message) {
    ctx.startupLog.append(message);
    bridgeCastStreamLog(message, {
      castType: "scrcpy",
      deviceSerial: serialRef.value,
      source: "scrcpy-startup-log",
    });
    sync();
  }

  /** Forward only "newly appeared" lines to the Logs page, so each poll does not rewrite the whole history. */
  function ingest(entries) {
    const before = ctx.startupLog.lines.length;
    ctx.startupLog.ingest(entries);
    if (ctx.startupLog.lines.length !== before) {
      for (const line of ctx.startupLog.lines.slice(before)) {
        const message = line.replace(/^\d{1,2}:\d{2}:\d{2}\s+/, "");
        bridgeCastStreamLog(message, {
          castType: "scrcpy",
          deviceSerial: serialRef.value,
          source: "scrcpy-backend-log",
        });
      }
      sync();
    }
  }

  function reset() {
    ctx.startupLog.reset();
    sync();
  }

  function stopPolling() {
    if (ctx.logPollTimer) {
      clearInterval(ctx.logPollTimer);
      ctx.logPollTimer = null;
    }
    ctx.logPollConsumed = 0;
  }

  function startPolling(serial) {
    stopPolling();
    ctx.logPollTimer = window.setInterval(async () => {
      try {
        const payload = await getDeviceCastStatus(serial);
        const entries = payload?.startupLogs;
        if (!Array.isArray(entries) || entries.length <= ctx.logPollConsumed) {
          return;
        }
        ingest(entries.slice(ctx.logPollConsumed));
        ctx.logPollConsumed = entries.length;
      } catch {
        // A failed poll does not interrupt the cast: backend 404s/timeouts land here, and the next round retries naturally.
      }
    }, 600);
  }

  function hide() {
    ctx.showStartupLogs.value = false;
    stopPolling();
  }

  return { sync, append, ingest, reset, stopPolling, startPolling, hide };
}
