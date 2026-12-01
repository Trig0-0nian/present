/**
 * @module engine/ingest/detectColumns
 * Works out which CSV column holds which field, and whether a file is an
 * attendance export or a roster. Exact alias matches win over partial ones,
 * and each column is used for at most one field.
 */
import { FIELD_ALIASES, ATTENDANCE_REQUIRED } from './columnAliases.js';

/** Lowercase, strip punctuation, collapse whitespace: "Att_Date" -> "att date". */
export function normalizeHeader(header) {
  return String(header ?? '')
    .toLowerCase()
    .replace(/[#_\-./()]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * @param {string[]} headers Raw header row from the CSV.
 * @returns {{ mapping: Record<string,string>, kind: 'attendance'|'roster'|'unknown', missing: string[] }}
 *   mapping: field name -> original header text.
 */
export function detectColumns(headers) {
  const normalized = headers.map((h) => ({ raw: h, norm: normalizeHeader(h) }));
  const used = new Set();
  const mapping = {};

  // Pass 1: exact matches, in alias priority order.
  for (const [field, aliases] of Object.entries(FIELD_ALIASES)) {
    for (const alias of aliases) {
      const hit = normalized.find((h) => !used.has(h.raw) && h.norm === alias);
      if (hit) {
        mapping[field] = hit.raw;
        used.add(hit.raw);
        break;
      }
    }
  }

  // Pass 2: partial matches for anything still unmapped ("Student Number (Local)").
  // Longest aliases go first so "parent guardian name" is claimed by
  // "guardian name" before the generic "name" can take it. Very short aliases
  // are skipped to avoid false hits like "id" inside "valid".
  const pairs = Object.entries(FIELD_ALIASES)
    .flatMap(([field, aliases]) => aliases.map((alias) => ({ field, alias })))
    .filter(({ alias }) => alias.length >= 4)
    .sort((a, b) => b.alias.length - a.alias.length);
  for (const { field, alias } of pairs) {
    if (mapping[field]) continue;
    const hit = normalized.find((h) => !used.has(h.raw) && h.norm.includes(alias));
    if (hit) {
      mapping[field] = hit.raw;
      used.add(hit.raw);
    }
  }

  const hasAll = (fields) => fields.every((f) => mapping[f]);
  let kind = 'unknown';
  if (hasAll(ATTENDANCE_REQUIRED)) kind = 'attendance';
  else if (mapping.studentId && (mapping.firstName || mapping.fullName || mapping.guardianName)) kind = 'roster';

  const missing = kind === 'roster' ? [] : ATTENDANCE_REQUIRED.filter((f) => !mapping[f]);
  return { mapping, kind, missing };
}
