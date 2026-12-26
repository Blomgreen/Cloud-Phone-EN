/**
 * Video stream binary frame detection and device error wording normalization (extracted from useDeviceScrcpyCast in T-433).
 *
 * Why kept separate: both are "pure checks" with no connection state, so extracting them makes them independently verifiable —
 * if the first-frame sniff is wrong, beginCast never returns (multi-app windows stuck on the loading overlay),
 * which is hard to locate during integration, so it stays small and testable.
 */
import {
  formatVirtualDisplayUserMessage,
  isVirtualDisplayError,
} from "../../utils/cast-error-message.js";

/**
 * Decide whether a binary frame is already the video stream (rather than a control reply during the handshake).
 *
 * Rationale: scrcpy video packets start with a 12-byte frame header whose first 4 bytes are the high 32 bits of the PTS;
 * new-protocol video packets start with 0x00 0x00 0x01, the old protocol uses 0x00 0x00 0x00 0x01.
 * Looking at the first 4 bytes is enough — real decoding is left to the player; this only establishes that "the stream is alive".
 */
export function isVideoStreamStart(data) {
  if (!(data instanceof ArrayBuffer || ArrayBuffer.isView(data))) {
    return false;
  }

  const head = new Uint8Array(
    data instanceof ArrayBuffer ? data : data.buffer,
    data instanceof ArrayBuffer ? 0 : data.byteOffset,
    Math.min(8, data.byteLength),
  );

  return (
    head.length >= 4 &&
    head[0] === 0x00 &&
    head[1] === 0x00 &&
    (head[2] === 0x01 || (head[2] === 0x00 && head[3] === 0x01))
  );
}

/**
 * Translate the error code/message reported by the device into one user-readable sentence.
 * The backend wording for virtual-display (multi-app) failures is written for developers and must be replaced with an actionable version.
 */
export function formatCastErrorForUser(castError) {
  const raw = castError?.message || castError?.code;
  return isVirtualDisplayError(raw)
    ? formatVirtualDisplayUserMessage(castError?.message)
    : castError?.message || "Cast failed";
}
