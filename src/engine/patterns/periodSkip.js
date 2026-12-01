/**
 * @module engine/patterns/periodSkip
 * Looks at partial days (present most of the day, missing some periods)
 * and asks whether one period keeps going missing.
 *
 *   first period  -> mornings: transport, sleep, getting siblings to school
 *   last period   -> leaving early: a job, appointments, an early ride
 *   one class     -> the student may be avoiding that class
 *
 * Only runs when the export includes a period column.
 */
import { periodName, plural } from '../text.js';

/**
 * @param {import('../dailyStatus.js').SchoolDay[]} days
 * @param {{ periods: string[] }} ctx all period labels seen school-wide, in order
 */
export function detectPeriodSkip(days, { periods }) {
  if (!periods || periods.length < 2) return null;
  const partial = days.filter((d) => d.missedPeriods.length > 0);
  if (partial.length < 4) return null;

  const counts = new Map();
  for (const d of partial) for (const p of new Set(d.missedPeriods)) counts.set(p, (counts.get(p) ?? 0) + 1);
  const [topPeriod, topCount] = [...counts.entries()].sort((a, b) => b[1] - a[1])[0];
  if (topCount < 4 || topCount / partial.length < 0.5) return null;

  const evidenceDates = partial.filter((d) => d.missedPeriods.includes(topPeriod)).map((d) => d.date);
  const name = periodName(topPeriod);
  const times = plural(topCount, 'day');

  if (topPeriod === periods[0]) {
    return {
      type: 'firstPeriod', weight: 3, period: topPeriod,
      title: `Missed ${name} on ${times}`,
      detail: `Arrives after the day starts but is there for the rest of it.`,
      suggestion: 'Morning-only gaps often trace to transportation, sleep, or getting younger siblings to school. Ask about mornings before assuming it is a motivation problem.',
      evidenceDates,
    };
  }
  if (topPeriod === periods[periods.length - 1]) {
    return {
      type: 'lastPeriod', weight: 3, period: topPeriod,
      title: `Left before ${name} on ${times}`,
      detail: 'Present most of the day, gone by the final period.',
      suggestion: 'Early departures can mean a job, appointments, or a ride that comes early. Check whether pickups are being signed out at the office.',
      evidenceDates,
    };
  }
  return {
    type: 'singleClass', weight: 3, period: topPeriod,
    title: `Missed only ${name} on ${times}`,
    detail: 'Present before and after, absent from this one class.',
    suggestion: 'A gap in a single class can mean the student is avoiding it. A quiet check-in with that teacher, and with the student, is a good first step.',
    evidenceDates,
  };
}
