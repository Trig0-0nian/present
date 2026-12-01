/**
 * "Letters home": pick families, preview each letter in the family's
 * language, print them all in one go (or save as PDF), or export a CSV for
 * the school's messaging app. After printing, staff mark the batch as sent
 * so the same families are not contacted again for three weeks.
 */
import { useEffect, useMemo, useState } from 'react';
import { Printer, Download, Check, Languages, Settings2 } from 'lucide-react';
import LetterView from '../components/LetterView.jsx';
import PrintLetters from '../components/PrintLetters.jsx';
import { composeLetter, defaultRecipients, letterTypeFor, LETTER_TYPES } from '../outreach/letters.js';
import { buildMessagingCsv, downloadText } from '../outreach/exportCsv.js';
import { lastContact } from '../outreach/outreachLog.js';
import { languageFor, LANGUAGES } from '../outreach/templates/index.js';
import { plural, shortDate } from '../engine/text.js';

/**
 * Inside an embedded preview frame (for example a sandboxed demo viewer),
 * browsers may block printing and downloads. Detect that and offer copying
 * instead, rather than showing buttons that silently do nothing.
 */
const EMBEDDED = (() => {
  try { return window.self !== window.top; } catch { return true; }
})();

function SenderSettings({ settings, onSettings }) {
  const [open, setOpen] = useState(false);
  const field = (key, label, type = 'text') => (
    <label className="block">
      <span className="text-xs font-semibold text-ink-soft">{label}</span>
      <input
        className="field mt-1"
        type={type}
        value={settings[key]}
        onChange={(e) => onSettings({ [key]: type === 'number' ? Math.max(60, Number(e.target.value) || 180) : e.target.value })}
      />
    </label>
  );
  return (
    <div className="rounded-md border border-rule bg-sheet p-4 text-sm">
      <div className="flex items-start justify-between gap-3">
        <p className="text-ink-soft">
          Signed by <span className="font-semibold text-ink">{settings.contactName}</span>, {settings.contactRole}, {settings.contactPhone}
        </p>
        <button type="button" className="btn-text shrink-0" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
          <Settings2 size={14} aria-hidden="true" /> {open ? 'Done' : 'Edit'}
        </button>
      </div>
      {open && (
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {field('schoolName', 'School name')}
          {field('contactName', 'Signed by')}
          {field('contactRole', 'Role')}
          {field('contactPhone', 'Phone families should call')}
          {field('schoolYearDays', 'School days in the full year', 'number')}
        </div>
      )}
    </div>
  );
}

export default function LettersPage({ analysis, settings, onSettings, log, onMarkSent, focusId, today }) {
  const { students } = analysis;
  const byId = useMemo(() => new Map(students.map((s) => [s.id, s])), [students]);

  const candidates = useMemo(() => {
    const list = students.filter((s) => s.projection.headingToChronic || s.tier !== 'ok');
    if (focusId && !list.some((s) => s.id === focusId) && byId.get(focusId)) list.push(byId.get(focusId));
    return list;
  }, [students, focusId, byId]);

  const [selected, setSelected] = useState(() => new Set(defaultRecipients(students, log, today).map((s) => s.id)));
  const [previewId, setPreviewId] = useState(() => focusId ?? analysis.groups.heading[0]?.id ?? candidates[0]?.id);
  const [showEnglish, setShowEnglish] = useState(false);
  const [askMark, setAskMark] = useState(false);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    if (focusId) {
      setPreviewId(focusId);
      setSelected((prev) => new Set(prev).add(focusId));
    }
  }, [focusId]);

  const groups = useMemo(() => {
    const g = { checkin: [], concern: [], meeting: [] };
    for (const s of candidates) g[letterTypeFor(s)].push(s);
    for (const k of Object.keys(g)) g[k].sort((a, b) => b.priority - a.priority);
    return g;
  }, [candidates]);

  const chosen = useMemo(() => candidates.filter((s) => selected.has(s.id)), [candidates, selected]);
  const letters = useMemo(() => chosen.map((s) => composeLetter(s, settings, { today })), [chosen, settings, today]);
  const languageCounts = useMemo(() => {
    const c = {};
    for (const l of letters) c[l.languageName] = (c[l.languageName] ?? 0) + 1;
    return Object.entries(c).sort((a, b) => b[1] - a[1]);
  }, [letters]);

  const preview = byId.get(previewId);
  const previewLetter = preview ? composeLetter(preview, settings, { today, langCode: showEnglish ? 'en' : undefined }) : null;
  const previewLang = preview ? languageFor(preview.homeLanguage) : null;

  const toggle = (id) => setSelected((prev) => {
    const next = new Set(prev);
    if (next.has(id)) next.delete(id); else next.add(id);
    return next;
  });
  const setGroup = (list, on) => setSelected((prev) => {
    const next = new Set(prev);
    for (const s of list) (on ? next.add(s.id) : next.delete(s.id));
    return next;
  });

  const print = () => {
    if (EMBEDDED) {
      setNotice('This preview window blocks printing. Open Present from your school\'s own copy to print or save the letters as a PDF. Every letter is shown here exactly as it will print.');
      return;
    }
    setNotice('');
    window.print();
    setAskMark(true);
  };
  const exportCsv = async () => {
    const csv = buildMessagingCsv(chosen, settings);
    if (EMBEDDED) {
      try {
        await navigator.clipboard.writeText(csv.replace(/^\uFEFF/, ''));
        setNotice(`Copied ${plural(chosen.length, 'message')} as CSV. Paste into a spreadsheet or your messaging app's import box.`);
      } catch {
        setNotice('This preview window blocks downloads and copying. Open Present from your school\'s own copy to export.');
      }
      return;
    }
    downloadText(`present-messages-${today}.csv`, csv);
    setNotice(`Exported ${plural(chosen.length, 'message')}. Import the file into your messaging app to send them.`);
  };
  const markSent = () => {
    onMarkSent(chosen.map((s) => ({ id: s.id, type: letterTypeFor(s) })));
    setAskMark(false);
    setNotice(`Marked ${plural(chosen.length, 'letter')} as sent. These families won't be suggested again for 3 weeks.`);
    setSelected(new Set());
  };

  return (
    <div>
      <PrintLetters letters={letters} settings={settings} />
      <h1 className="text-3xl font-bold tracking-tight text-ink">{chosen.length ? `${plural(chosen.length, 'letter')} ready to print` : 'Letters home'}</h1>
      <p className="muted mt-1 max-w-3xl">
        Each letter shows the family how many days their child has missed next to a typical classmate, in the family's home language. Students heading toward chronic absence are selected to start. Add at-risk or chronic students below. The tone follows how serious the absence is, and no letter threatens.
      </p>
      {languageCounts.length > 0 && (
        <p className="mt-3 flex flex-wrap items-center gap-2 text-sm text-ink">
          <Languages size={16} className="text-ink-soft" aria-hidden="true" />
          {languageCounts.map(([name, count]) => (
            <span key={name} className="rounded-full bg-[#E4ECE7] px-2.5 py-0.5">{name} {count}</span>
          ))}
        </p>
      )}

      {askMark && (
        <div className="mt-5 flex flex-wrap items-center gap-3 rounded-md border border-ink bg-sheet px-4 py-3 text-sm" role="status">
          <span className="flex-1 text-ink">Did the letters print? Mark them as sent so these families aren't contacted again for 3 weeks.</span>
          <button type="button" className="btn-primary py-2" onClick={markSent}><Check size={15} aria-hidden="true" />Mark {chosen.length} as sent</button>
          <button type="button" className="btn-quiet py-2" onClick={() => setAskMark(false)}>Not yet</button>
        </div>
      )}
      {notice && <p className="mt-5 rounded-md bg-[#EAF2EC] px-4 py-3 text-sm text-ink" role="status">{notice}</p>}

      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(20rem,26rem)_1fr]">
        <div className="space-y-5">
          <div className="flex flex-wrap gap-3">
            <button type="button" className="btn-primary" disabled={!chosen.length} onClick={print}>
              <Printer size={16} aria-hidden="true" /> Print {chosen.length || ''} letters
            </button>
            <button type="button" className="btn-quiet" disabled={!chosen.length} onClick={exportCsv}>
              <Download size={16} aria-hidden="true" /> {EMBEDDED ? 'Copy messages for messaging app' : 'Export for messaging app'}
            </button>
          </div>
          <SenderSettings settings={settings} onSettings={onSettings} />

          {Object.entries(groups).map(([type, list]) => list.length > 0 && (
            <section key={type} aria-labelledby={`g-${type}`}>
              <div className="flex items-end justify-between gap-3">
                <div>
                  <h2 id={`g-${type}`} className="font-semibold text-ink">{LETTER_TYPES[type].label}</h2>
                  <p className="text-xs text-ink-soft">{LETTER_TYPES[type].forWhom}</p>
                </div>
                <div className="flex gap-3 text-xs">
                  <button type="button" className="btn-text text-xs" onClick={() => setGroup(list, true)}>Select all</button>
                  <button type="button" className="btn-text text-xs" onClick={() => setGroup(list, false)}>None</button>
                </div>
              </div>
              <ul className="ledger mt-2 max-h-[22rem] overflow-y-auto rounded-md border border-rule bg-sheet">
                {list.map((s) => {
                  const lang = languageFor(s.homeLanguage);
                  const contact = lastContact(log, s.id);
                  const active = s.id === previewId;
                  return (
                    <li key={s.id} className={`flex items-center gap-3 px-3 py-2.5 ${active ? 'bg-[#EEF3F0]' : ''}`}>
                      <input type="checkbox" className="h-4 w-4 accent-[#1E3B30]" checked={selected.has(s.id)} onChange={() => toggle(s.id)} aria-label={`Include letter for ${s.name}`} />
                      <button type="button" className="min-w-0 flex-1 text-left" onClick={() => setPreviewId(s.id)} aria-current={active ? 'true' : undefined}>
                        <span className="block truncate text-sm font-semibold text-ink">{s.name}</span>
                        <span className="block truncate text-xs text-ink-soft">
                          To {s.guardianName || 'family'}, in {LANGUAGES[lang.code].name}
                          {contact && `, last sent ${shortDate(contact.date)}`}
                        </span>
                      </button>
                      {s.projection.headingToChronic && <span className="shrink-0 rounded-full bg-[#FBF3E1] px-2 py-0.5 text-xs text-ink">Rising</span>}
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>

        <div>
          {previewLetter && (
            <>
              <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                <p className="text-sm text-ink-soft">
                  Preview: letter to <span className="font-semibold text-ink">{previewLetter.recipient.name}</span> about {preview.firstName}
                </p>
                {previewLang.code !== 'en' && (
                  <button type="button" className="btn-text" onClick={() => setShowEnglish((v) => !v)}>
                    {showEnglish ? `Show in ${LANGUAGES[previewLang.code].name}` : 'Show the English version'}
                  </button>
                )}
              </div>
              <LetterView letter={previewLetter} settings={settings} />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
