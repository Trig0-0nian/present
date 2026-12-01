/**
 * @module engine/text
 * Small, dependency-free formatters shared by the engine's plain-English
 * findings and the UI. Dates are formatted in UTC to match engine math.
 */

const shortFmt = new Intl.DateTimeFormat('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
const longFmt = new Intl.DateTimeFormat('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' });
const monthFmt = new Intl.DateTimeFormat('en-US', { month: 'long', timeZone: 'UTC' });

const toDate = (iso) => new Date(`${iso}T00:00:00Z`);

/** "Oct 14" */
export const shortDate = (iso) => shortFmt.format(toDate(iso));
/** "Wed, Oct 14" */
export const longDate = (iso) => longFmt.format(toDate(iso));

/** "early January", "mid-March", "late May" */
export function roughDate(iso) {
  const d = toDate(iso);
  const day = d.getUTCDate();
  const part = day <= 10 ? 'early' : day <= 20 ? 'mid-' : 'late';
  const month = monthFmt.format(d);
  return part === 'mid-' ? `mid-${month}` : `${part} ${month}`;
}

/** "Oct 13 to 16" or "Oct 29 to Nov 2" */
export function dateRange(a, b) {
  const [da, db] = [toDate(a), toDate(b)];
  if (da.getUTCMonth() === db.getUTCMonth()) return `${shortDate(a)} to ${db.getUTCDate()}`;
  return `${shortDate(a)} to ${shortDate(b)}`;
}

/** 1 -> "1st", 2 -> "2nd", 11 -> "11th" */
export function ordinal(n) {
  const v = n % 100;
  if (v >= 11 && v <= 13) return `${n}th`;
  return `${n}${({ 1: 'st', 2: 'nd', 3: 'rd' })[n % 10] ?? 'th'}`;
}

/** Period labels can be "1", "P1", "Period 1", "A". Numeric ones become "1st period". */
export function periodName(label) {
  const m = /(\d+)/.exec(String(label));
  return m ? `${ordinal(Number(m[1]))} period` : `period ${label}`;
}

export const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

export const percent = (rate, digits = 0) => `${(rate * 100).toFixed(digits)}%`;
