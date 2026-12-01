/**
 * @module engine/ingest/normalizeRows
 * Converts raw CSV rows into clean, typed records using a column mapping
 * from detectColumns(). Bad rows are skipped and counted, never thrown,
 * so one typo in a 100,000-row export does not block the whole school.
 */
import { parseDate, detectDateOrder } from './parseDate.js';
import { normalizeStatus } from './normalizeStatus.js';

const clean = (v) => String(v ?? '').trim();

/** "Rivera, Ana" or "Ana Rivera" -> { firstName, lastName } */
export function splitFullName(full) {
  const s = clean(full);
  if (!s) return { firstName: '', lastName: '' };
  if (s.includes(',')) {
    const [last, first] = s.split(',').map((p) => p.trim());
    return { firstName: first ?? '', lastName: last ?? '' };
  }
  const parts = s.split(/\s+/);
  return { firstName: parts[0], lastName: parts.slice(1).join(' ') };
}

function namesFrom(row, mapping) {
  if (mapping.firstName || mapping.lastName) {
    return { firstName: clean(row[mapping.firstName]), lastName: clean(row[mapping.lastName]) };
  }
  if (mapping.fullName) return splitFullName(row[mapping.fullName]);
  return { firstName: '', lastName: '' };
}

/**
 * @typedef {Object} AttendanceRecord
 * @property {string} studentId
 * @property {string} date      ISO date
 * @property {string|null} period
 * @property {'present'|'absent'|'tardy'} kind
 * @property {boolean} excused
 */

/**
 * @param {Record<string,string>[]} rows
 * @param {Record<string,string>} mapping
 * @returns {{ records: AttendanceRecord[], hasPeriods: boolean, hasPresentRows: boolean,
 *   inlineStudents: Map<string, object>, warnings: string[], dateOrder: string }}
 */
export function normalizeAttendance(rows, mapping) {
  const dateOrder = detectDateOrder(rows.slice(0, 2000).map((r) => r[mapping.date]));
  const records = [];
  const inlineStudents = new Map();
  const unknownCodes = new Map();
  let badDates = 0;
  let missingIds = 0;
  let hasPresentRows = false;
  const hasPeriods = Boolean(mapping.period);

  for (const row of rows) {
    const studentId = clean(row[mapping.studentId]);
    if (!studentId) { missingIds += 1; continue; }
    const date = parseDate(row[mapping.date], dateOrder);
    if (!date) { badDates += 1; continue; }

    const rawCode = clean(row[mapping.status]);
    const status = normalizeStatus(rawCode);
    if (!status.known) unknownCodes.set(rawCode, (unknownCodes.get(rawCode) ?? 0) + 1);
    if (status.kind !== 'absent') hasPresentRows = true;

    records.push({
      studentId,
      date,
      period: hasPeriods ? clean(row[mapping.period]) || null : null,
      kind: status.kind,
      excused: status.excused,
    });

    // Some exports carry names and grade on every row; keep them as a fallback roster.
    if (!inlineStudents.has(studentId) && (mapping.firstName || mapping.fullName || mapping.grade)) {
      inlineStudents.set(studentId, { ...namesFrom(row, mapping), grade: clean(row[mapping.grade]) });
    }
  }

  const warnings = [];
  if (badDates) warnings.push(`${badDates.toLocaleString()} rows had a date we couldn't read and were skipped.`);
  if (missingIds) warnings.push(`${missingIds.toLocaleString()} rows had no student ID and were skipped.`);
  for (const [code, count] of unknownCodes) {
    warnings.push(`Code "${code || '(blank)'}" appeared ${count.toLocaleString()} times. We counted it as present.`);
  }
  return { records, hasPeriods, hasPresentRows, inlineStudents, warnings, dateOrder };
}

/**
 * @param {Record<string,string>[]} rows
 * @param {Record<string,string>} mapping
 * @returns {Map<string, object>} studentId -> roster entry
 */
export function normalizeRoster(rows, mapping) {
  const roster = new Map();
  for (const row of rows) {
    const studentId = clean(row[mapping.studentId]);
    if (!studentId) continue;
    roster.set(studentId, {
      ...namesFrom(row, mapping),
      grade: clean(row[mapping.grade]),
      guardianName: clean(row[mapping.guardianName]),
      homeLanguage: clean(row[mapping.homeLanguage]),
      street: clean(row[mapping.street]),
      city: clean(row[mapping.city]),
      state: clean(row[mapping.state]),
      zip: clean(row[mapping.zip]),
      phone: clean(row[mapping.phone]),
    });
  }
  return roster;
}
