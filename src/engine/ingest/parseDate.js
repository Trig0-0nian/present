/**
 * @module engine/ingest/parseDate
 * Parses the date formats SIS exports commonly use into ISO "YYYY-MM-DD".
 * US exports are month-first; detectDateOrder() switches to day-first when
 * the data proves it (a first number above 12).
 */

const ISO = /^(\d{4})[-/](\d{1,2})[-/](\d{1,2})/;
const SLASHED = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{2,4})/;

const pad = (n) => String(n).padStart(2, '0');

function valid(y, m, d) {
  if (m < 1 || m > 12 || d < 1 || d > 31) return null;
  const date = new Date(Date.UTC(y, m - 1, d));
  if (date.getUTCMonth() !== m - 1) return null; // e.g. Feb 30
  return `${y}-${pad(m)}-${pad(d)}`;
}

/**
 * Looks at a sample of raw date strings and decides month-first or day-first.
 * @param {string[]} samples
 * @returns {'MDY'|'DMY'}
 */
export function detectDateOrder(samples) {
  for (const s of samples) {
    const m = SLASHED.exec(String(s).trim());
    if (m && Number(m[1]) > 12) return 'DMY';
  }
  return 'MDY';
}

/**
 * @param {string} raw
 * @param {'MDY'|'DMY'} order
 * @returns {string|null} ISO date, or null when unparseable.
 */
export function parseDate(raw, order = 'MDY') {
  const s = String(raw ?? '').trim();
  let m = ISO.exec(s);
  if (m) return valid(Number(m[1]), Number(m[2]), Number(m[3]));
  m = SLASHED.exec(s);
  if (m) {
    let year = Number(m[3]);
    if (year < 100) year += 2000;
    const [a, b] = [Number(m[1]), Number(m[2])];
    return order === 'DMY' ? valid(year, b, a) : valid(year, a, b);
  }
  return null;
}
