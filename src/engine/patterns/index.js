/**
 * @module engine/patterns
 * Runs every pattern detector on one student and returns findings sorted
 * by weight: an ongoing streak first, then specific patterns (a weekday, a
 * period) because they point to a cause, then a general recent drop. Each detector is a pure function: (days, context) -> finding|null.
 * To add a detector, write one in this folder and add it to DETECTORS.
 */
import { detectStreaks } from './streaks.js';
import { detectRecentDecline } from './recentDecline.js';
import { detectDayOfWeek } from './dayOfWeek.js';
import { detectPeriodSkip } from './periodSkip.js';

export const DETECTORS = [detectStreaks, detectRecentDecline, detectDayOfWeek, detectPeriodSkip];

/** Display names for the finding filter on the Students page. */
export const FINDING_LABELS = Object.freeze({
  ongoingStreak: 'Out right now',
  recentDecline: 'Sudden drop',
  weekday: 'Same weekday',
  longWeekend: 'Long weekends',
  firstPeriod: 'Misses mornings',
  lastPeriod: 'Leaves early',
  singleClass: 'Skips one class',
  streak: 'Past streak',
});

/**
 * @param {import('../dailyStatus.js').SchoolDay[]} days
 * @param {{ periods: string[], lastDate: string }} ctx
 * @returns {object[]} findings, most urgent first
 */
export function detectPatterns(days, ctx) {
  return DETECTORS.map((detect) => detect(days, ctx))
    .filter(Boolean)
    .sort((a, b) => b.weight - a.weight);
}
