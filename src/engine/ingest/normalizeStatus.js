/**
 * @module engine/ingest/normalizeStatus
 * Turns the many attendance codes schools use into one of three kinds.
 *
 * Federal and Attendance Works guidance: chronic absence counts excused,
 * unexcused, and out-of-school suspension days. Tardies, field trips and
 * in-school suspension count as present.
 */

const ABSENT_UNEXCUSED = ['A', 'U', 'UA', 'AU', 'ABS', 'ABSENT', 'UNX', 'UNEXCUSED', 'TRU', 'TRUANT', 'CUT', 'OSS', 'SUS', 'SUSPENDED'];
const ABSENT_EXCUSED = ['E', 'EA', 'AE', 'EX', 'EXC', 'EXCUSED', 'ILL', 'SICK', 'MED', 'MEDICAL', 'I', 'IL', 'V', 'VAC'];
const TARDY = ['T', 'TA', 'TU', 'TE', 'TARDY', 'L', 'LATE'];
// "X" is left out on purpose: some systems use it for present, others for absent.
// Unknown codes are counted as present and listed in the import warnings.
const PRESENT = ['P', 'PR', 'PRS', 'PRESENT', '.', '/', '', 'FT', 'FIELD TRIP', 'SA', 'ISS'];

const LOOKUP = new Map([
  ...ABSENT_UNEXCUSED.map((c) => [c, { kind: 'absent', excused: false }]),
  ...ABSENT_EXCUSED.map((c) => [c, { kind: 'absent', excused: true }]),
  ...TARDY.map((c) => [c, { kind: 'tardy', excused: false }]),
  ...PRESENT.map((c) => [c, { kind: 'present', excused: false }]),
]);

/**
 * @param {string} code Raw code from the export, e.g. "A", "Excused", "T".
 * @returns {{ kind: 'present'|'absent'|'tardy', excused: boolean, known: boolean }}
 */
export function normalizeStatus(code) {
  const key = String(code ?? '').trim().toUpperCase();
  const hit = LOOKUP.get(key);
  if (hit) return { ...hit, known: true };
  // Unknown codes fall back by first letter, then to present (and get reported).
  if (key.startsWith('ABS') || key.startsWith('UNEX')) return { kind: 'absent', excused: false, known: false };
  if (key.startsWith('EXC')) return { kind: 'absent', excused: true, known: false };
  if (key.startsWith('TARD') || key.startsWith('LATE')) return { kind: 'tardy', excused: false, known: false };
  return { kind: 'present', excused: false, known: false };
}
