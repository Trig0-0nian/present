/**
 * @module engine/config
 * Thresholds and defaults used across the analysis engine.
 *
 * The tier cut-offs follow the Attendance Works definitions that most US
 * districts and states use:
 *   - Satisfactory:       missed less than 5% of enrolled days
 *   - At risk:            5% to under 10%
 *   - Moderate chronic:   10% to under 20%
 *   - Severe chronic:     20% or more
 * Chronic absence counts every absence, excused or not, because a missed
 * day of learning is a missed day regardless of the reason.
 */

export const TIER_THRESHOLDS = Object.freeze({
  atRisk: 0.05,
  chronic: 0.1,
  severe: 0.2,
});

export const DEFAULT_SETTINGS = Object.freeze({
  schoolName: 'Maple Ridge High School',
  contactName: 'Ms. Dana Whitfield',
  contactRole: 'Attendance Coordinator',
  contactPhone: '(503) 555-0142',
  /** Instructional days in the full school year (most US states require ~180). */
  schoolYearDays: 180,
});

/** Fewer enrolled days than this and a tier is too noisy to trust. */
export const MIN_DAYS_FOR_TIER = 10;

/** Size of the "recent" window, in school days, for trend and projection. */
export const RECENT_WINDOW_DAYS = 15;

/** Weight given to the recent absence rate when projecting forward (0..1). */
export const RECENT_WEIGHT = 0.5;

/**
 * A student who misses more than this share of a day's periods is counted
 * absent for the day. Many states use the "more than half the day" rule.
 */
export const FULL_DAY_PERIOD_SHARE = 0.5;

/** Do not suggest a new letter if the family was contacted this recently. */
export const RECONTACT_COOLDOWN_DAYS = 21;
