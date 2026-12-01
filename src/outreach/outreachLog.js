/**
 * @module outreach/outreachLog
 * Remembers which families were sent a letter, so staff do not send the
 * same family two letters in a week. Stored in this browser's localStorage
 * as student IDs and dates only: no names, no attendance data.
 */

const KEY = 'present.outreach.v1';

/** @returns {Record<string, {date: string, type: string}[]>} */
export function loadLog() {
  try {
    return JSON.parse(localStorage.getItem(KEY) ?? '{}');
  } catch {
    return {};
  }
}

function saveLog(log) {
  try {
    localStorage.setItem(KEY, JSON.stringify(log));
  } catch {
    // Storage can be full or blocked (private mode). The log is a convenience,
    // so the app keeps working without it.
  }
}

/**
 * @param {Record<string, {date: string, type: string}[]>} log
 * @param {{ id: string, type: string }[]} entries
 * @param {string} date ISO date
 * @returns new log object (also persisted)
 */
export function recordSent(log, entries, date) {
  const next = { ...log };
  for (const { id, type } of entries) next[id] = [...(next[id] ?? []), { date, type }];
  saveLog(next);
  return next;
}

export function clearLog() {
  try { localStorage.removeItem(KEY); } catch { /* ignore */ }
  return {};
}

export const lastContact = (log, id) => log[id]?.at(-1) ?? null;
