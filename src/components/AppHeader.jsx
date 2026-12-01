/**
 * Top bar: brand, school, freshness of the data, privacy status, navigation.
 */
import { useState } from 'react';
import { Lock, Upload } from 'lucide-react';
import { longDate } from '../engine/text.js';

export function BrandMark({ className = '' }) {
  return (
    <span className={`inline-flex items-center gap-2 ${className}`}>
      <svg width="26" height="26" viewBox="0 0 32 32" aria-hidden="true">
        <rect width="32" height="32" rx="6" className="fill-ink" />
        <path d="M9 17l5 5 9-12" stroke="#fff" strokeWidth="3.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <span className="text-lg font-bold tracking-tight text-ink">Present</span>
    </span>
  );
}

export function PrivacyNote({ compact = false }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="inline-flex items-center gap-1.5 rounded-full border border-rule-strong bg-sheet px-3 py-1.5 text-xs font-semibold text-ink hover:bg-[#EEF3F0]"
      >
        <Lock size={13} aria-hidden="true" />
        {compact ? 'Private' : 'Student data stays on this computer'}
      </button>
      {open && (
        <div className="absolute right-0 z-30 mt-2 w-80 rounded-md border border-rule-strong bg-sheet p-4 text-sm leading-relaxed text-ink-soft shadow-lg">
          <p className="font-semibold text-ink">Nothing is uploaded.</p>
          <p className="mt-1">Your files are read and analyzed inside this browser tab. Present has no server and no database, and it makes no network requests with student data. Close the tab and the data is gone.</p>
          <p className="mt-2">Saved in this browser: your school settings, and which student IDs were sent a letter and when.</p>
        </div>
      )}
    </div>
  );
}

const TABS = [
  { key: 'week', label: 'This week' },
  { key: 'students', label: 'All students' },
  { key: 'letters', label: 'Letters home' },
];

export default function AppHeader({ school, settings, view, onView, onNewUpload, letterCount }) {
  return (
    <header className="border-b border-rule bg-paper/95 backdrop-blur supports-[backdrop-filter]:bg-paper/80 sticky top-0 z-20">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-3 px-5 pt-4">
        <BrandMark />
        <div className="min-w-0 flex-1 text-sm">
          <span className="font-semibold text-ink">{settings.schoolName}</span>
          <span className="ml-2 text-ink-soft">data through {longDate(school.lastDate)}</span>
        </div>
        <PrivacyNote />
        <button type="button" onClick={onNewUpload} className="btn-text">
          <Upload size={15} aria-hidden="true" /> New upload
        </button>
      </div>
      <nav className="mx-auto mt-3 flex max-w-6xl gap-1 px-3" aria-label="Sections">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => onView(t.key)}
            aria-current={view === t.key ? 'page' : undefined}
            className={`relative px-3 pb-3 pt-1 text-sm font-semibold transition-colors ${view === t.key ? 'text-ink' : 'text-ink-soft hover:text-ink'}`}
          >
            {t.label}
            {t.key === 'letters' && letterCount > 0 && (
              <span className="ml-1.5 rounded-full bg-[#E4ECE7] px-1.5 py-0.5 text-xs text-ink">{letterCount}</span>
            )}
            {view === t.key && <span className="absolute inset-x-3 bottom-0 h-[3px] rounded-t bg-ink" />}
          </button>
        ))}
      </nav>
    </header>
  );
}
