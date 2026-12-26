import { DatabaseSync } from "node:sqlite";
import path from "node:path";

import { BACKEND_DATA_PATH } from "../config/paths.js";

const DATABASE_PATH = path.resolve(BACKEND_DATA_PATH, "cloud-phone.db");
const MAX_LOG_ENTRIES = 5000;
const DEFAULT_LOG_PAGE_SIZE = 50;
const MAX_LOG_PAGE_SIZE = 200;
/** Per-entry message cap; logs are loaded page by page in the frontend, so one huge entry must not drag down rendering and transfer. */
const MAX_LOG_MESSAGE_LENGTH = 4096;
/** Cap after serializing details; oversized objects also inflate storage and response size. */
const MAX_LOG_DETAILS_LENGTH = 16384;
const DEFAULT_LOG_ACTOR = "local";
/** actor is an identity label (admin / viewer:<share label>); it needs no long text. */
const MAX_LOG_ACTOR_LENGTH = 64;

const database = new DatabaseSync(DATABASE_PATH);
database.exec(`
  CREATE TABLE IF NOT EXISTS app_event_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    timestamp TEXT NOT NULL,
    level TEXT NOT NULL,
    category TEXT NOT NULL,
    event TEXT NOT NULL,
    message TEXT NOT NULL,
    details TEXT,
    actor TEXT DEFAULT 'local',
    device_serial TEXT,
    device_name TEXT
  );
`);

/**
 * Upgrading an existing database: CREATE TABLE IF NOT EXISTS does not add columns to an existing table,
 * so PRAGMA probes first and ALTER follows. DEFAULT 'local' keeps historical behavior explicable.
 */
function ensureActorColumn() {
  const columns = database.prepare("PRAGMA table_info(app_event_logs)").all();
  const hasActor = columns.some((column) => String(column.name) === "actor");

  if (hasActor) {
    return;
  }

  database.exec("ALTER TABLE app_event_logs ADD COLUMN actor TEXT DEFAULT 'local'");
}

ensureActorColumn();

const insertLogStatement = database.prepare(`
  INSERT INTO app_event_logs (
    timestamp, level, category, event, message, details, actor, device_serial, device_name
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
`);
const selectLogsStatement = database.prepare(`
  SELECT id, timestamp, level, category, event, message, details, actor, device_serial, device_name
  FROM app_event_logs
  ORDER BY id DESC
  LIMIT ?
`);
const selectLogsBeforeStatement = database.prepare(`
  SELECT id, timestamp, level, category, event, message, details, actor, device_serial, device_name
  FROM app_event_logs
  WHERE id < ?
  ORDER BY id DESC
  LIMIT ?
`);
const clearLogsStatement = database.prepare("DELETE FROM app_event_logs");
const trimLogsStatement = database.prepare(`
  DELETE FROM app_event_logs
  WHERE id NOT IN (
    SELECT id FROM app_event_logs ORDER BY id DESC LIMIT ?
  )
`);

function safeParseJson(value, fallback) {
  try {
    return JSON.parse(String(value));
  } catch {
    return fallback;
  }
}

function normalizeString(value, fallback) {
  const text = String(value ?? "").trim();
  return text || fallback;
}

/** Truncate oversized text by characters (without splitting surrogate pairs, avoiding invalid UTF-8 fragments). */
function truncateText(value, maxLength) {
  const text = String(value ?? "");
  if (text.length <= maxLength) {
    return text;
  }

  let end = maxLength;
  const lastCode = text.charCodeAt(end - 1);

  if (lastCode >= 0xd800 && lastCode <= 0xdbff) {
    end -= 1;
  }

  return text.slice(0, end);
}

/**
 * Serialize + truncate details.
 *
 * Why truncation wraps a { truncated: true, excerpt } object: cutting a JSON string directly yields invalid JSON
 * and the frontend’s JSON.parse would fail for the whole page; wrapping keeps details always valid, with the
 * truncated flag telling consumers the content is incomplete.
 */
function serializeDetails(value) {
  if (value == null) {
    return null;
  }

  let serialized;

  try {
    serialized = JSON.stringify(value);
  } catch {
    // Unserializable input such as circular references / BigInt: keep a marker instead of throwing and losing the whole log entry.
    return JSON.stringify({ truncated: true, reason: "unserializable" });
  }

  if (typeof serialized !== "string") {
    return null;
  }

  if (serialized.length <= MAX_LOG_DETAILS_LENGTH) {
    return serialized;
  }

  const overhead = JSON.stringify({ truncated: true, excerpt: "" }).length;
  let budget = Math.max(0, MAX_LOG_DETAILS_LENGTH - overhead);
  let result = JSON.stringify({ truncated: true, excerpt: serialized.slice(0, budget) });

  // Re-escaping inflates the length (quotes, backslashes); shrink further if needed so the result never exceeds the cap.
  while (result.length > MAX_LOG_DETAILS_LENGTH && budget > 0) {
    budget = Math.floor(budget / 2);
    result = JSON.stringify({ truncated: true, excerpt: serialized.slice(0, budget) });
  }

  return result;
}

function mapLogRow(row) {
  return {
    id: row.id,
    timestamp: row.timestamp,
    level: row.level,
    category: row.category,
    event: row.event,
    message: row.message,
    details: row.details ? safeParseJson(row.details, null) : null,
    actor: row.actor ? String(row.actor) : DEFAULT_LOG_ACTOR,
    deviceSerial: row.device_serial,
    deviceName: row.device_name,
  };
}

function trimLogsIfNeeded() {
  trimLogsStatement.run(MAX_LOG_ENTRIES);
}

export function appendStoredLog(entry = {}) {
  const timestamp = String(entry.timestamp || new Date().toISOString());
  insertLogStatement.run(
    timestamp,
    normalizeString(entry.level, "info"),
    normalizeString(entry.category, "ui"),
    normalizeString(entry.event, "event"),
    truncateText(normalizeString(entry.message, ""), MAX_LOG_MESSAGE_LENGTH),
    serializeDetails(entry.details),
    truncateText(normalizeString(entry.actor, DEFAULT_LOG_ACTOR), MAX_LOG_ACTOR_LENGTH),
    entry.deviceSerial ? String(entry.deviceSerial) : null,
    entry.deviceName ? String(entry.deviceName) : null,
  );
  trimLogsIfNeeded();
}

/** @param {number} [limit] */
export function listStoredLogs(limit = 2000) {
  const rows = selectLogsStatement.all(Math.min(MAX_LOG_ENTRIES, Math.max(1, Number(limit) || 2000)));
  return rows.map(mapLogRow);
}

/**
 * Newest-first cursor page.
 * @param {{ limit?: number, beforeId?: number|null }} [options]
 */
export function listStoredLogsPage(options = {}) {
  const safeLimit = Math.min(
    MAX_LOG_PAGE_SIZE,
    Math.max(1, Math.round(Number(options.limit) || DEFAULT_LOG_PAGE_SIZE)),
  );
  const beforeRaw = options.beforeId;
  const beforeId = beforeRaw == null || beforeRaw === "" ? null : Number(beforeRaw);
  const fetchLimit = safeLimit + 1;

  const rows =
    beforeId != null && Number.isFinite(beforeId) && beforeId > 0
      ? selectLogsBeforeStatement.all(beforeId, fetchLimit)
      : selectLogsStatement.all(fetchLimit);

  const hasMore = rows.length > safeLimit;
  const page = hasMore ? rows.slice(0, safeLimit) : rows;
  const logs = page.map(mapLogRow);
  const nextBeforeId = hasMore && logs.length > 0 ? logs[logs.length - 1].id : null;

  return { logs, nextBeforeId, hasMore, limit: safeLimit };
}

export function clearStoredLogs() {
  clearLogsStatement.run();
}

export { DEFAULT_LOG_PAGE_SIZE, MAX_LOG_PAGE_SIZE };
