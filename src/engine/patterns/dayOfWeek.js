/**
 * @module engine/patterns/dayOfWeek
 * Finds absences that cluster on one weekday ("absent 5 of the last 6
 * Mondays") or around weekends (Mondays and Fridays together).
 *
 * Why it matters: a weekday pattern usually points to a recurring cause
 * (a custody handoff, a weekend job, a sibling's schedule) that a phone call
 * can uncover. A generic "please come to school" letter misses it.
 */
import { weekdayOf, WEEKDAY_PLURALS } from '../calendar.js';
import { plural } from '../text.js';

const isAbsent = (d) => d.status === 'absent';

/** Best phrasing for "absent on X of N <weekday>s", recent window if sharper. */
function describe(onDay, dayName) {
  const total = onDay.length;
  const absAll = onDay.filter(isAbsent).length;
  const recent = onDay.slice(-6);
  const absRecent = recent.filter(isAbsent).length;
  if (recent.length === 6 && absRecent >= 4 && absRecent / 6 > absAll / total) {
    return `Absent ${absRecent} of the last 6 ${dayName}`;
  }
  return `Absent on ${absAll} of ${total} ${dayName} this year`;
}

/**
 * @param {import('../dailyStatus.js').SchoolDay[]} days
 * @returns {object|null} finding
 */
export function detectDayOfWeek(days) {
  const absences = days.filter(isAbsent);
  if (absences.length < 3) return null;

  let best = null;
  for (let wd = 1; wd <= 5; wd += 1) {
    const onDay = days.filter((d) => weekdayOf(d.date) === wd);
    const others = days.length - onDay.length;
    const absOn = onDay.filter(isAbsent).length;
    if (onDay.length === 0 || others === 0) continue;
    const rateOn = absOn / onDay.length;
    const rateOther = (absences.length - absOn) / others;
    const concentrated = absOn >= 3 && absOn / absences.length >= 0.4 && rateOn >= 2.5 * rateOther;
    if (concentrated && (!best || absOn > best.absOn)) best = { wd, onDay, absOn };
  }

  if (best) {
    return {
      type: 'weekday',
      weight: 3.5,
      title: describe(best.onDay, WEEKDAY_PLURALS[best.wd]),
      detail: `${WEEKDAY_PLURALS[best.wd]} account for ${best.absOn} of ${plural(absences.length, 'absence')}.`,
      suggestion: `A weekday pattern usually has a recurring cause, like a custody handoff, a job, or caring for a sibling. Ask the family what happens on ${WEEKDAY_PLURALS[best.wd]}.`,
      evidenceDates: best.onDay.filter(isAbsent).map((d) => d.date),
    };
  }

  // Long-weekend pattern: Mondays and Fridays together.
  const monFri = days.filter((d) => [1, 5].includes(weekdayOf(d.date)));
  const absMonFri = monFri.filter(isAbsent);
  const midweek = days.length - monFri.length;
  const rateMonFri = monFri.length ? absMonFri.length / monFri.length : 0;
  const rateMid = midweek ? (absences.length - absMonFri.length) / midweek : 0;
  if (absMonFri.length >= 4 && absMonFri.length / absences.length >= 0.75 && rateMonFri >= 2 * rateMid) {
    return {
      type: 'longWeekend',
      weight: 3,
      title: 'Most absences stretch a weekend',
      detail: `${absMonFri.length} of ${plural(absences.length, 'absence')} fall on a Monday or Friday.`,
      suggestion: 'Long-weekend absences often come from travel or family schedules. A friendly reminder that every day counts, sent before a long weekend, tends to help.',
      evidenceDates: absMonFri.map((d) => d.date),
    };
  }
  return null;
}
