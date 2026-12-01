/**
 * @module engine/patterns/recentDecline
 * Flags a student whose attendance dropped sharply in the last three weeks
 * compared with the rest of the year. A sudden change usually means
 * something changed, and early outreach works best before it becomes a habit.
 */
import { RECENT_WINDOW_DAYS } from '../config.js';
import { plural } from '../text.js';

/**
 * @param {import('../dailyStatus.js').SchoolDay[]} days
 */
export function detectRecentDecline(days) {
  const recent = days.slice(-RECENT_WINDOW_DAYS);
  const prior = days.slice(0, -RECENT_WINDOW_DAYS);
  if (prior.length < RECENT_WINDOW_DAYS) return null;

  const recentAbs = recent.filter((d) => d.status === 'absent');
  const priorAbs = prior.filter((d) => d.status === 'absent').length;
  const recentRate = recentAbs.length / recent.length;
  const priorRate = priorAbs / prior.length;

  if (recentAbs.length < 3 || recentRate < Math.max(2 * priorRate, priorRate + 0.1)) return null;

  const weeks = Math.round(prior.length / 5);
  return {
    type: 'recentDecline',
    weight: 2.5,
    title: `${plural(recentAbs.length, 'absence')} in the last 3 weeks`,
    detail: `Compared with ${priorAbs} in the ${weeks} weeks before that.`,
    suggestion: 'A sudden change usually means something changed at home or at school. Reach out this week, before missing school becomes a habit.',
    evidenceDates: recentAbs.map((d) => d.date),
  };
}
