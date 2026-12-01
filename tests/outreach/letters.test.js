import { describe, it, expect } from 'vitest';
import { composeLetter, letterTypeFor, defaultRecipients } from '../../src/outreach/letters.js';
import { languageFor, LANGUAGES } from '../../src/outreach/templates/index.js';
import { buildMessagingCsv } from '../../src/outreach/exportCsv.js';
import { DEFAULT_SETTINGS } from '../../src/engine/config.js';

const student = (over = {}) => ({
  id: '240117',
  firstName: 'Jayden',
  name: 'Jayden Brooks',
  grade: '9',
  guardianName: 'Tasha Brooks',
  homeLanguage: 'English',
  address: { street: '12 Elm St', city: 'Maple Ridge', state: 'OR', zip: '97399' },
  phone: '(503) 555-0101',
  metrics: { absences: 5, rate: 5 / 57 },
  typicalAbsences: 2,
  tier: 'risk',
  projection: { headingToChronic: true },
  ...over,
});

describe('languageFor', () => {
  it('matches common roster spellings', () => {
    expect(languageFor('Spanish').code).toBe('es');
    expect(languageFor('Español').code).toBe('es');
    expect(languageFor('Chinese (Mandarin)').code).toBe('zh');
    expect(languageFor('Bangla').code).toBe('bn');
    expect(languageFor('ar').code).toBe('ar');
  });
  it('falls back to English and says so', () => {
    expect(languageFor('Somali')).toEqual({ code: 'en', matched: false });
    expect(languageFor('')).toEqual({ code: 'en', matched: false });
  });
});

describe('composeLetter', () => {
  it('writes the research-backed check-in letter with the real count and a comparison', () => {
    const l = composeLetter(student(), DEFAULT_SETTINGS, { today: '2026-11-23' });
    expect(l.type).toBe('checkin');
    expect(l.greeting).toBe('Dear Tasha Brooks,');
    expect(l.paragraphs[1]).toContain('missed 5 days');
    expect(l.paragraphs[1]).toContain('about 2 days');
    expect(l.chart.rows.map((r) => r.value)).toEqual([5, 2]);
    expect(l.date).toBe('November 23, 2026');
    expect(l.paragraphs.join(' ')).not.toMatch(/truan|legal|court/i);
  });

  it('drops the comparison when the student is not above typical', () => {
    const l = composeLetter(student({ metrics: { absences: 2, rate: 0.04 } }), DEFAULT_SETTINGS);
    expect(l.paragraphs[1]).not.toContain('more than most');
  });

  it('picks the tone from the tier', () => {
    expect(letterTypeFor(student({ tier: 'chronic' }))).toBe('concern');
    expect(letterTypeFor(student({ tier: 'severe' }))).toBe('meeting');
  });

  it('writes Arabic right-to-left with isolated names and numbers', () => {
    const l = composeLetter(student({ homeLanguage: 'Arabic', guardianName: 'Rana Haddad' }), DEFAULT_SETTINGS);
    expect(l.dir).toBe('rtl');
    expect(l.greeting).toContain('⁨Rana Haddad⁩');
  });

  it('uses Bengali numerals in Bengali letters', () => {
    const l = composeLetter(student({ homeLanguage: 'Bengali' }), DEFAULT_SETTINGS);
    expect(l.paragraphs[1]).toContain('৫ দিন');
    expect(l.chart.rows[0].display).toBe('৫');
  });

  it('every language has every letter type', () => {
    for (const t of Object.values(LANGUAGES)) {
      for (const type of ['checkin', 'concern', 'meeting']) {
        const l = composeLetter(student({ tier: { checkin: 'risk', concern: 'chronic', meeting: 'severe' }[type] }), DEFAULT_SETTINGS, { langCode: t.code });
        expect(l.paragraphs.length).toBeGreaterThan(2);
        expect(l.sms.length).toBeGreaterThan(40);
        expect(l.paragraphs.join(' ')).not.toContain('undefined');
      }
    }
  });
});

describe('defaultRecipients', () => {
  it('skips families contacted in the last 3 weeks', () => {
    const list = [student(), student({ id: 'B', tier: 'ok', projection: { headingToChronic: false } }), student({ id: 'C' })];
    const log = { C: [{ date: '2026-11-15', type: 'checkin' }] };
    expect(defaultRecipients(list, log, '2026-11-23').map((s) => s.id)).toEqual(['240117']);
  });
});

describe('buildMessagingCsv', () => {
  it('produces an importable CSV with a BOM', () => {
    const csv = buildMessagingCsv([student({ homeLanguage: 'Spanish' })], DEFAULT_SETTINGS);
    expect(csv.charCodeAt(0)).toBe(0xfeff);
    expect(csv).toContain('guardian_phone');
    expect(csv).toContain('ha faltado 5 días');
  });
});
