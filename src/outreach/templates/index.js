/**
 * @module outreach/templates
 * Registry of letter languages, and the matcher that maps whatever a
 * roster's "Home Language" column says ("Spanish", "es", "Español") to a
 * template. To add a language, copy en.js, translate it, and register it here.
 */
import en from './en.js';
import es from './es.js';
import ar from './ar.js';
import zh from './zh.js';
import vi from './vi.js';
import bn from './bn.js';

export const LANGUAGES = { en, es, ar, zh, vi, bn };

const MATCHERS = [
  ['es', ['spanish', 'español', 'espanol', 'castellano', 'es']],
  ['ar', ['arabic', 'العربية', 'ar']],
  ['zh', ['chinese', 'mandarin', 'cantonese', '中文', 'zh']],
  ['vi', ['vietnamese', 'tiếng việt', 'tieng viet', 'vi']],
  ['bn', ['bengali', 'bangla', 'বাংলা', 'bn']],
  ['en', ['english', 'en']],
];

/**
 * @param {string} raw value from the roster
 * @returns {{ code: string, matched: boolean }} matched=false means we fell
 *   back to English and the UI should flag it for staff.
 */
export function languageFor(raw) {
  const s = String(raw ?? '').trim().toLowerCase();
  for (const [code, words] of MATCHERS) {
    if (words.some((w) => (w.length <= 2 ? s === w : s.includes(w)))) return { code, matched: true };
  }
  return { code: 'en', matched: false };
}
