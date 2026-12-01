/**
 * @module engine/projection
 * Projects each student's absences to the end of the year and estimates
 * when a student who is not chronic yet will cross the 10% line.
 *
 * Forward rate = a blend of the recent rate (last 15 school days) and the
 * season-to-date rate. The recent half reacts to new patterns; the season
 * half stops one bad week from dominating.
 *
 * Crossing math: a student with `a` absences in `e` enrolled days, missing
 * school at rate `r`, is chronic once (a + r*d) / (e + d) >= 0.10, which
 * solves to d >= (0.10*e - a) / (r - 0.10). This only happens when r > 0.10.
 */
import { TIER_THRESHOLDS, RECENT_WEIGHT, RECENT_WINDOW_DAYS, MIN_DAYS_FOR_TIER } from './config.js';
import { addSchoolDays } from './calendar.js';
import { isChronicTier } from './tiers.js';

/**
 * @param {ReturnType<import('./metrics.js').computeMetrics>} m
 * @param {string} tier
 * @param {{ elapsedSchoolDays: number, schoolYearDays: number, lastDate: string }} ctx
 */
export function projectAttendance(m, tier, { elapsedSchoolDays, schoolYearDays, lastDate }) {
  const c = TIER_THRESHOLDS.chronic;
  const remaining = Math.max(0, schoolYearDays - elapsedSchoolDays);

  const forwardRate = m.daysEnrolled >= RECENT_WINDOW_DAYS * 2
    ? RECENT_WEIGHT * m.recentRate + (1 - RECENT_WEIGHT) * m.rate
    : m.rate;

  const projectedAbsences = m.absences + forwardRate * remaining;
  const projectedDays = m.daysEnrolled + remaining;
  const projectedRate = projectedDays > 0 ? projectedAbsences / projectedDays : 0;
  const chronicNow = isChronicTier(tier);
  // Too few days and any projection is noise, so don't flag anyone yet.
  const headingToChronic = !chronicNow && projectedRate >= c && m.daysEnrolled >= MIN_DAYS_FOR_TIER;

  let schoolDaysUntilChronic = null;
  let crossesChronicOn = null;
  if (headingToChronic && forwardRate > c) {
    const d = Math.max(1, Math.ceil((c * m.daysEnrolled - m.absences) / (forwardRate - c)));
    if (d <= remaining) {
      schoolDaysUntilChronic = d;
      crossesChronicOn = addSchoolDays(lastDate, d);
    }
  }

  return {
    forwardRate,
    remainingSchoolDays: remaining,
    projectedAbsences: Math.round(projectedAbsences),
    projectedRate,
    chronicThresholdDays: Math.ceil(c * schoolYearDays),
    headingToChronic,
    schoolDaysUntilChronic,
    crossesChronicOn,
  };
}
