import { WebSocketServer } from "ws";

import {
  handleCastControlWebSocket,
  handleCastWebSocket,
  parseCastWebSocketPath,
} from "../routes/device-cast-ws.js";
import {
  handleDeviceTerminalWebSocket,
  parseTerminalWebSocketPath,
} from "../routes/device-terminal-routes.js";
import { isAllowedWsOrigin, resolveWebSocketPrincipal } from "../middleware/ws-auth.js";
import {
  CONTROL_DENIED_CLOSE_CODE,
  clampCloseReason,
  describeTerminalDenial,
  installCastControlFrameGate,
} from "../services/control-guard.js";
import { logCastInfo, logCastWarn } from "../services/scrcpy-cast/cast-logger.js";
import { wsConnections } from "../metrics/definitions.js";

/** Terminal sockets spawn an adb shell each: a single session must not be able to fork-bomb the host. */
const TERMINAL_MAX_PER_DEVICE = 4;
const TERMINAL_MAX_TOTAL = 32;
const CAST_MAX_TOTAL = 64;
/** Client frames are control messages (touch/key/clipboard); 4 MiB is generous. */
const WS_MAX_PAYLOAD_BYTES = 4 * 1024 * 1024;

/** @type {Map<string, number>} */
const terminalByDevice = new Map();
let terminalTotal = 0;
let castTotal = 0;

function acquireTerminalSlot(serial) {
  const current = terminalByDevice.get(serial) ?? 0;

  if (current >= TERMINAL_MAX_PER_DEVICE || terminalTotal >= TERMINAL_MAX_TOTAL) {
    return null;
  }

  terminalByDevice.set(serial, current + 1);
  terminalTotal += 1;

  return () => {
    const remaining = (terminalByDevice.get(serial) ?? 1) - 1;
    if (remaining <= 0) {
      terminalByDevice.delete(serial);
    } else {
      terminalByDevice.set(serial, remaining);
    }
    terminalTotal = Math.max(0, terminalTotal - 1);
  };
}

function acquireCastSlot() {
  if (castTotal >= CAST_MAX_TOTAL) {
    return null;
  }

  castTotal += 1;

  return () => {
    castTotal = Math.max(0, castTotal - 1);
  };
}

export function setupDeviceWebSocket(server) {
  const wss = new WebSocketServer({
    noServer: true,
    // H.264 is already compressed; deflate adds CPU and latency on the hot path.
    perMessageDeflate: false,
    maxPayload: WS_MAX_PAYLOAD_BYTES,
  });

  server.on("upgrade", async (request, socket, head) => {
    const requestUrl = new URL(request.url ?? "/", "http://127.0.0.1");
    const castRoute = parseCastWebSocketPath(requestUrl.pathname);
    const terminalRoute = parseTerminalWebSocketPath(requestUrl.pathname);

    if (!castRoute && !terminalRoute) {
      socket.destroy();
      return;
    }

    const serial = castRoute?.serial ?? terminalRoute?.serial ?? "unknown";

    if (!isAllowedWsOrigin(request)) {
      logCastWarn(serial, "ws.rejected", {
        reason: "origin_not_allowed",
        origin: request.headers.origin ?? null,
        path: requestUrl.pathname,
      });
      socket.write("HTTP/1.1 403 Forbidden\r\n\r\n");
      socket.destroy();
      return;
    }

    // Admin session first, then the read-only share token (viewer); 401 only when neither exists
    const principal = await resolveWebSocketPrincipal(request);

    if (!principal) {
      logCastWarn(serial, "ws.rejected", {
        reason: "unauthorized",
        path: requestUrl.pathname,
      });
      socket.write("HTTP/1.1 401 Unauthorized\r\n\r\n");
      socket.destroy();
      return;
    }

    // The control lease needs to know which session this connection belongs to; viewers have no session token (share credentials never hold a lease)
    const role = principal.role;
    const sessionToken = principal.sessionToken ?? null;

    const release = terminalRoute ? acquireTerminalSlot(serial) : acquireCastSlot();

    if (!release) {
      logCastWarn(serial, "ws.rejected", { reason: "connection_limit", path: requestUrl.pathname });
      socket.write("HTTP/1.1 429 Too Many Requests\r\n\r\n");
      socket.destroy();
      return;
    }

    const channel = castRoute?.channel ?? "terminal";

    logCastInfo(serial, "ws.upgrade", { path: requestUrl.pathname, channel, role });

    wss.handleUpgrade(request, socket, head, (ws) => {
      ws.once("close", release);
      // Track how many concurrent slots are occupied with a gauge so the acquire*Slot limits above can be seen approaching exhaustion;
      // kind is only ever video/control/terminal, so the series count is bounded
      wsConnections.inc({ kind: channel });
      ws.once("close", () => wsConnections.dec({ kind: channel }));

      if (terminalRoute) {
        // Under strict, non-holders may not open a shell: close immediately with a reason after the upgrade, instead of starting adb shell and cutting it.
        // Viewers may never open a shell regardless of lease state: a terminal is arbitrary command execution on the device
        const denial = describeTerminalDenial(terminalRoute.serial, sessionToken, { role });

        if (denial) {
          logCastWarn(serial, "ws.terminal.denied", {
            code: denial.code,
            holder: denial.holder?.reference ?? null,
          });

          try {
            // reason must be <=123 bytes, otherwise ws throws RangeError and the connection stays open
            ws.close(CONTROL_DENIED_CLOSE_CODE, clampCloseReason(denial.message));
          } catch (error) {
            console.warn("[ws] Terminal denial close failed, forcing termination: ", error?.message ?? error);
            ws.terminate();
          }

          return;
        }

        handleDeviceTerminalWebSocket(ws, terminalRoute.serial);
        return;
      }

      // The control-frame gate must be installed before any message listener (admin+advisory installs no patch).
      // Viewers still receive video but all control frames are dropped; admins go through the T-421 lease check
      installCastControlFrameGate(ws, { serial: castRoute.serial, sessionToken, role });

      if (castRoute.channel === "control") {
        void handleCastControlWebSocket(ws, castRoute.serial);
        return;
      }

      // Buffer client frames IMMEDIATELY — browser may send type 101 on open
      // before async handleCastWebSocket attaches its own listener.
      const earlyClientMessages = [];
      const onEarlyMessage = (data) => {
        earlyClientMessages.push(data);
      };
      ws.on("message", onEarlyMessage);

      void handleCastWebSocket(ws, castRoute.serial, {
        earlyClientMessages,
        detachEarlyMessage: () => ws.off("message", onEarlyMessage),
        sessionKey: requestUrl.searchParams.get("sessionKey") || castRoute.serial,
        sessionToken,
      });
    });
  });

  return wss;
}
