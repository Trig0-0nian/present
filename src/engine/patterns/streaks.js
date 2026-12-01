/**
 * @module engine/patterns/streaks
 * Consecutive school days absent. An ongoing streak (still absent as of the
 * latest data) is the most urgent signal in the app: call home today.
 * A finished streak is usually illness, so the advice is to help the
 * student catch up rather than to warn the family.
 */
import { dateRange, plural, shortDate } from '../text.js';

const MIN_STREAK = 3;

/**
 * @param {import('../dailyStatus.js').SchoolDay[]} days
 * @param {{ lastDate: string }} ctx last school day in the export
 */
export function detectStreaks(days, { lastDate }) {
  let best = null;
  let run = [];
  const close = () => {
    if (run.length >= MIN_STREAK && (!best || run.length >= best.length)) best = run;
    run = [];
  };
  for (const d of days) {
    if (d.status === 'absent') run.push(d);
    else close();
  }
  const ongoing = run.length >= MIN_STREAK && run[run.length - 1].date === lastDate ? run : null;
  close();

  if (ongoing) {
    return {
      type: 'ongoingStreak',
      weight: 5,
      title: `Absent the last ${plural(ongoing.length, 'school day')}`,
      detail: `Still out as of the latest data, since ${shortDate(ongoing[0].date)}.`,
      suggestion: 'Call home today. A quick, caring check-in is the best way to learn whether the student is sick, stuck, or needs help getting back.',
      evidenceDates: ongoing.map((d) => d.date),
    };
  }
  if (best) {
    const excused = best.every((d) => d.excused);
    return {
      type: 'streak',
      weight: 1,
      title: `Missed ${best.length} days in a row`,
      detail: `${dateRange(best[0].date, best[best.length - 1].date)}${excused ? ', all excused' : ''}.`,
      suggestion: excused
        ? 'Excused streaks are usually illness. Offer help catching up on missed work rather than a warning.'
        : 'Ask what happened during those days. Long unexcused stretches can signal a bigger barrier.',
      evidenceDates: best.map((d) => d.date),
    };
  }
  return null;
}
