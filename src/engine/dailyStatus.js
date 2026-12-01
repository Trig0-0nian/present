/**
 * @module engine/dailyStatus
 * Collapses raw records (one per student, per day, per period) into a single
 * status per student per school day:
 *
 *   absent   missed more than half the day's periods (or a daily "A" code)
 *   partial  missed some periods but was there most of the day
 *   tardy    arrived late, missed nothing
 *   present  everything else
 *
 * Partial days keep the list of missed periods so the pattern detectors can
 * spot "always misses 1st period" or "skips one class".
 */
import { FULL_DAY_PERIOD_SHARE } from './config.js';

/**
 * @typedef {Object} SchoolDay
 * @property {string} date
 * @property {'present'|'absent'|'partial'|'tardy'} status
 * @property {boolean} excused        every missed period was excused
 * @property {string[]} missedPeriods
 */

/**
 * @param {import('./ingest/normalizeRows.js').AttendanceRecord[]} records
 * @param {{ hasPeriods: boolean }} options
 * @returns {Map<string, Map<string, SchoolDay>>} studentId -> date -> day
 */
export function buildDailyStatus(records, { hasPeriods }) {
  // Accumulate per student/day first.
  const buckets = new Map();
  for (const r of records) {
    let byDate = buckets.get(r.studentId);
    if (!byDate) { byDate = new Map(); buckets.set(r.studentId, byDate); }
    let b = byDate.get(r.date);
    if (!b) { b = { recorded: 0, missed: [], tardy: false, allExcused: true }; byDate.set(r.date, b); }
    b.recorded += 1;
    if (r.kind === 'absent') {
      b.missed.push(r.period ?? 'day');
      if (!r.excused) b.allExcused = false;
    } else if (r.kind === 'tardy') {
      b.tardy = true;
    }
  }

  const result = new Map();
  for (const [studentId, byDate] of buckets) {
    const days = new Map();
    for (const [date, b] of byDate) {
      let status = 'present';
      if (b.missed.length > 0) {
        const share = hasPeriods ? b.missed.length / b.recorded : 1;
        status = share > FULL_DAY_PERIOD_SHARE ? 'absent' : 'partial';
      } else if (b.tardy) {
        status = 'tardy';
      }
      days.set(date, {
        date,
        status,
        excused: b.missed.length > 0 && b.allExcused,
        missedPeriods: hasPeriods && status === 'partial' ? b.missed : [],
      });
    }
    result.set(studentId, days);
  }
  return result;
}

/**
 * Turns a student's day map into an ordered list over the school calendar.
 * If the export lists present days, a missing date means "not enrolled yet"
 * and is skipped. If the export only lists absences, a missing date means
 * "present".
 * @param {Map<string, SchoolDay>|undefined} dayMap
 * @param {string[]} calendar
 * @param {boolean} hasPresentRows
 * @returns {SchoolDay[]}
 */
export function toDayList(dayMap, calendar, hasPresentRows) {
  const list = [];
  for (const date of calendar) {
    const day = dayMap?.get(date);
    if (day) list.push(day);
    else if (!hasPresentRows) list.push({ date, status: 'present', excused: false, missedPeriods: [] });
  }
  return list;
}
