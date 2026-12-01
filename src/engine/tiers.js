/**
 * @module engine/tiers
 * Attendance Works tiers. The UI always shows the label next to the color.
 */
import { TIER_THRESHOLDS, MIN_DAYS_FOR_TIER } from './config.js';

export const TIERS = Object.freeze({
  ok: { key: 'ok', label: 'On track', rule: 'Missed less than 5% of school days' },
  risk: { key: 'risk', label: 'At risk', rule: 'Missed 5% to 10% of school days' },
  chronic: { key: 'chronic', label: 'Chronic', rule: 'Missed 10% to 20% of school days' },
  severe: { key: 'severe', label: 'Severe', rule: 'Missed 20% or more of school days' },
});

export const TIER_ORDER = ['ok', 'risk', 'chronic', 'severe'];

/**
 * @param {number} rate absences / days enrolled
 * @param {number} daysEnrolled
 * @returns {'ok'|'risk'|'chronic'|'severe'}
 */
export function tierFor(rate, daysEnrolled) {
  if (daysEnrolled < MIN_DAYS_FOR_TIER) return 'ok';
  if (rate >= TIER_THRESHOLDS.severe) return 'severe';
  if (rate >= TIER_THRESHOLDS.chronic) return 'chronic';
  if (rate >= TIER_THRESHOLDS.atRisk) return 'risk';
  return 'ok';
}

export const isChronicTier = (tier) => tier === 'chronic' || tier === 'severe';
