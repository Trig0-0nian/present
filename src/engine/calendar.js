/**
 * @module engine/calendar
 * School-day calendar helpers. All math is done in UTC on ISO date strings
 * so results never shift with the viewer's time zone.
 */

export const WEEKDAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const WEEKDAY_PLURALS = ['Sundays', 'Mondays', 'Tuesdays', 'Wednesdays', 'Thursdays', 'Fridays', 'Saturdays'];

const toDate = (iso) => new Date(`${iso}T00:00:00Z`);
const toIso = (date) => date.toISOString().slice(0, 10);

/** 0 = Sunday ... 6 = Saturday */
export const weekdayOf = (iso) => toDate(iso).getUTCDay();

/**
 * The school calendar is every date that appears in the attendance data.
 * Holidays and snow days are simply absent from the export, so they drop out.
 * @param {{date: string}[]} records
 * @returns {string[]} sorted ISO dates
 */
export function buildCalendar(records) {
  const dates = new Set();
  for (const r of records) dates.add(r.date);
  return [...dates].sort();
}

/** Monday of the week containing `iso`, used to lay out register grids. */
export function weekStart(iso) {
  const d = toDate(iso);
  const offset = (d.getUTCDay() + 6) % 7; // days since Monday
  d.setUTCDate(d.getUTCDate() - offset);
  return toIso(d);
}

/**
 * Steps forward `n` weekdays from `iso`. Future holidays are unknown, so this
 * is an estimate and the UI always says "around".
 */
export function addSchoolDays(iso, n) {
  const d = toDate(iso);
  let left = n;
  while (left > 0) {
    d.setUTCDate(d.getUTCDate() + 1);
    const wd = d.getUTCDay();
    if (wd !== 0 && wd !== 6) left -= 1;
  }
  return toIso(d);
}

/** Adds `n` calendar days (weekends included). */
export function addDays(iso, n) {
  const d = toDate(iso);
  d.setUTCDate(d.getUTCDate() + n);
  return toIso(d);
}

/** Whole calendar days from a to b (b later = positive). */
export function daysBetween(a, b) {
  return Math.round((toDate(b) - toDate(a)) / 86400000);
}
