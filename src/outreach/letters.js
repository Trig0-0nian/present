/**
 * @module outreach/letters
 * Builds the content of one family letter as plain data. The React view
 * (components/LetterView.jsx) renders it on screen and on paper.
 *
 * Letters are printed by the browser rather than generated as PDFs in
 * JavaScript, because browsers shape Arabic and Bengali script correctly
 * and PDF libraries generally do not without large embedded fonts.
 */
import { LANGUAGES, languageFor } from './templates/index.js';
import { RECONTACT_COOLDOWN_DAYS } from '../engine/config.js';
import { daysBetween } from '../engine/calendar.js';

export const LETTER_TYPES = Object.freeze({
  checkin: { key: 'checkin', label: 'Friendly check-in', forWhom: 'At risk, or heading toward chronic absence' },
  concern: { key: 'concern', label: 'We want to help', forWhom: 'Chronically absent (10 to 20% of days)' },
  meeting: { key: 'meeting', label: 'Request to meet', forWhom: 'Severely absent (20% or more)' },
});

/** Letter tone follows the student's tier. */
export function letterTypeFor(student) {
  if (student.tier === 'severe') return 'meeting';
  if (student.tier === 'chronic') return 'concern';
  return 'checkin';
}

/**
 * Who gets a letter by default: students heading toward chronic absence,
 * because that is where a nudge does the most good. Staff can add at-risk
 * and chronic students on the Letters page. Families contacted recently
 * are skipped.
 * @param {object[]} students
 * @param {Record<string, {date: string}[]>} log outreach log
 * @param {string} today ISO date
 */
export function defaultRecipients(students, log, today) {
  return students.filter((s) => {
    if (!s.projection.headingToChronic) return false;
    const last = log[s.id]?.at(-1)?.date;
    return !last || daysBetween(last, today) >= RECONTACT_COOLDOWN_DAYS;
  });
}

/** Values every template can use. */
function templateValues(student, settings) {
  const rate = student.metrics.rate || 0.2;
  return {
    student: student.firstName,
    guardian: student.guardianName || `Family of ${student.firstName}`,
    grade: student.grade || '?',
    absences: student.metrics.absences,
    typical: student.typicalAbsences,
    showComparison: student.metrics.absences > student.typicalAbsences,
    oneIn: Math.max(2, Math.round(1 / rate)),
    school: settings.schoolName,
    contactName: settings.contactName,
    contactRole: settings.contactRole,
    phone: settings.contactPhone,
  };
}

/**
 * @param {object} student analyzed student from engine
 * @param {object} settings school settings (name, contact, phone)
 * @param {{ langCode?: string, today?: string }} [opts]
 */
export function composeLetter(student, settings, opts = {}) {
  const detected = languageFor(student.homeLanguage);
  const code = opts.langCode ?? detected.code;
  const t = LANGUAGES[code] ?? LANGUAGES.en;
  const type = letterTypeFor(student);
  const v = templateValues(student, settings);
  const body = t.letters[type];
  const fmt = t.formatNumber ?? String;
  const today = opts.today ?? new Date().toISOString().slice(0, 10);

  return {
    studentId: student.id,
    type,
    lang: t.code,
    languageName: t.name,
    nativeName: t.nativeName,
    languageMatched: detected.matched,
    dir: t.dir,
    date: new Intl.DateTimeFormat(t.locale, { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(`${today}T00:00:00Z`)),
    recipient: {
      name: v.guardian,
      lines: [student.address.street, [student.address.city, student.address.state].filter(Boolean).join(', ') + (student.address.zip ? ` ${student.address.zip}` : '')].filter((l) => l.trim()),
    },
    subject: body.subject(v),
    greeting: t.greeting(v),
    paragraphs: body.paragraphs(v),
    contact: type === 'meeting' ? null : t.contact(v),
    chart: {
      title: t.chart.title,
      rows: [
        { label: student.firstName, value: v.absences, display: fmt(v.absences), highlight: true },
        { label: t.chart.typical(v), value: v.typical, display: fmt(v.typical), highlight: false },
      ],
    },
    closing: t.closing,
    signer: [settings.contactName, settings.contactRole, settings.schoolName],
    sms: body.sms(v),
  };
}
