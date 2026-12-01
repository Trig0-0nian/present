/**
 * @module engine/metrics
 * Per-student attendance numbers computed from an ordered day list.
 */
import { RECENT_WINDOW_DAYS } from './config.js';

/**
 * @param {import('./dailyStatus.js').SchoolDay[]} days ordered by date
 * @returns {{
 *   daysEnrolled: number, absences: number, excusedAbsences: number,
 *   partialDays: number, tardies: number, rate: number,
 *   recentDays: number, recentAbsences: number, recentRate: number,
 *   priorDays: number, priorAbsences: number, priorRate: number,
 *   lastAbsentDate: string|null
 * }}
 */
export function computeMetrics(days) {
  let absences = 0;
  let excusedAbsences = 0;
  let partialDays = 0;
  let tardies = 0;
  let lastAbsentDate = null;

  for (const d of days) {
    if (d.status === 'absent') {
      absences += 1;
      if (d.excused) excusedAbsences += 1;
      lastAbsentDate = d.date;
    } else if (d.status === 'partial') partialDays += 1;
    else if (d.status === 'tardy') tardies += 1;
  }

  const recent = days.slice(-RECENT_WINDOW_DAYS);
  const prior = days.slice(0, Math.max(0, days.length - RECENT_WINDOW_DAYS));
  const count = (list) => list.filter((d) => d.status === 'absent').length;
  const recentAbsences = count(recent);
  const priorAbsences = count(prior);
  const safeRate = (n, d) => (d > 0 ? n / d : 0);

  return {
    daysEnrolled: days.length,
    absences,
    excusedAbsences,
    partialDays,
    tardies,
    rate: safeRate(absences, days.length),
    recentDays: recent.length,
    recentAbsences,
    recentRate: safeRate(recentAbsences, recent.length),
    priorDays: prior.length,
    priorAbsences,
    priorRate: safeRate(priorAbsences, prior.length),
    lastAbsentDate,
  };
}
