/**
 * harmony / ios cast sessions are created and destroyed only at the route layer, and their session stores only offer
 * "get session by serial" with no enumeration, so the total cannot be computed at scrape time. Accounting here reads the
 * same source of truth before and after the operation instead of hand-writing +1/-1 in every branch: duplicate starts,
 * starts that throw, and stops of sessions that never existed all leave the count correct.
 */

import { getHarmonyCastSession } from "../services/harmony-cast/session-store.js";
import { getIosCastSession } from "../services/ios-cast/session-store.js";
import { noteNonScrcpyCastSession } from "./definitions.js";

const SESSION_READERS = {
  harmony: getHarmonyCastSession,
  ios: getIosCastSession,
};

/**
 * @template T
 * @param {"harmony" | "ios"} platform
 * @param {string} serial
 * @param {() => Promise<T>} operation
 * @returns {Promise<T>}
 */
export async function withCastSessionTracking(platform, serial, operation) {
  const read = SESSION_READERS[platform];

  if (!read) {
    return operation();
  }

  const existedBefore = Boolean(read(serial));

  try {
    return await operation();
  } finally {
    // Account in finally: a session that throws after start still counts as "created", otherwise the count stays permanently low
    const existsAfter = Boolean(read(serial));
    noteNonScrcpyCastSession(Number(existsAfter) - Number(existedBefore));
  }
}
