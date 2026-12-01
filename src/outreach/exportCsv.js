/**
 * @module outreach/exportCsv
 * Exports the selected families as a CSV that a school's existing messaging
 * tool (ParentSquare, Remind, SchoolMessenger, a mail merge) can import.
 * Present never sends messages itself, so no student data leaves the
 * computer unless staff choose to move this file.
 */
import Papa from 'papaparse';
import { composeLetter } from './letters.js';

/**
 * @param {object[]} students
 * @param {object} settings
 * @returns {string} CSV text with a UTF-8 BOM so Excel shows accents correctly
 */
export function buildMessagingCsv(students, settings) {
  const rows = students.map((s) => {
    const letter = composeLetter(s, settings);
    return {
      student_id: s.id,
      student_name: s.name,
      grade: s.grade,
      guardian_name: s.guardianName,
      guardian_phone: s.phone,
      language: letter.languageName,
      letter_type: letter.type,
      absences: s.metrics.absences,
      message: letter.sms,
    };
  });
  return `﻿${Papa.unparse(rows)}`;
}

/** Triggers a browser download of text content. */
export function downloadText(filename, text, mime = 'text/csv;charset=utf-8') {
  const url = URL.createObjectURL(new Blob([text], { type: mime }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
