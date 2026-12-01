/**
 * Test helpers: build small attendance datasets by hand.
 */

/** Weekday ISO dates starting Monday 2026-09-14, skipping weekends. */
export function schoolDays(count, start = '2026-09-14') {
  const out = [];
  const d = new Date(`${start}T00:00:00Z`);
  while (out.length < count) {
    const wd = d.getUTCDay();
    if (wd !== 0 && wd !== 6) out.push(d.toISOString().slice(0, 10));
    d.setUTCDate(d.getUTCDate() + 1);
  }
  return out;
}

/**
 * Day list in the shape the engine uses after dailyStatus.
 * @param {string[]} dates
 * @param {(date: string, i: number) => string|{status:string, missedPeriods?:string[], excused?:boolean}} fn
 */
export function dayList(dates, fn = () => 'present') {
  return dates.map((date, i) => {
    const r = fn(date, i);
    const o = typeof r === 'string' ? { status: r } : r;
    return { date, status: o.status, excused: Boolean(o.excused), missedPeriods: o.missedPeriods ?? [] };
  });
}

/** Raw CSV-style rows for analyzeSchool(). */
export function rows(students, dates, statusFn) {
  const out = [];
  for (const id of students) {
    dates.forEach((date, i) => out.push({ ID: id, Date: date, Code: statusFn(id, date, i) }));
  }
  return out;
}
