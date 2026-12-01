/**
 * @module engine/priority
 * Decides who staff should look at first. The guiding idea comes from the
 * research on attendance nudges: outreach works best for students who are
 * close to the line, before absence becomes a habit. So students heading
 * toward chronic absence rank above students who are already deep in it,
 * and anyone absent right now ranks above everyone.
 */

const TIER_BASE = { ok: 0, risk: 20, chronic: 30, severe: 35 };

/**
 * @param {{ tier: string, projection: object, findings: object[] }} student
 * @returns {number} higher = look sooner
 */
export function priorityScore(student) {
  let score = TIER_BASE[student.tier] ?? 0;
  const p = student.projection;
  if (p.headingToChronic) {
    score += 40;
    // Sooner crossing = more urgent. Up to +20 for crossing within a week.
    if (p.schoolDaysUntilChronic != null) score += Math.max(0, 20 - p.schoolDaysUntilChronic / 2);
  }
  for (const f of student.findings) score += f.weight * 4;
  return Math.round(score * 10) / 10;
}

/**
 * The two lists on the "This week" page.
 * @param {object[]} students analyzed students
 */
export function thisWeekGroups(students) {
  const callToday = students
    .filter((s) => s.findings.some((f) => f.type === 'ongoingStreak'))
    .sort((a, b) => b.priority - a.priority);

  const heading = students
    .filter((s) => s.projection.headingToChronic)
    .sort((a, b) => {
      const da = a.projection.schoolDaysUntilChronic ?? Infinity;
      const db = b.projection.schoolDaysUntilChronic ?? Infinity;
      return da - db || b.priority - a.priority;
    });

  return { callToday, heading };
}
