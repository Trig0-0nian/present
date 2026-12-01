/**
 * First screen: drop in the attendance export (and optionally a roster), or
 * open the sample school. The register on the right is the one animated
 * moment in the app: it fills in and reveals a Monday pattern, which is
 * exactly the kind of thing Present finds.
 */
import { useMemo, useRef, useState } from 'react';
import { FileSpreadsheet, AlertCircle } from 'lucide-react';
import RegisterGrid from '../components/RegisterGrid.jsx';
import { BrandMark, PrivacyNote } from '../components/AppHeader.jsx';
import { weekdayOf } from '../engine/calendar.js';

/** A fixed, illustrative 12-week register with a Monday pattern emerging. */
function useDemoRegister() {
  return useMemo(() => {
    const calendar = [];
    const d = new Date(Date.UTC(2026, 7, 31));
    while (calendar.length < 57) {
      const iso = d.toISOString().slice(0, 10);
      const wd = d.getUTCDay();
      if (wd !== 0 && wd !== 6 && !['2026-09-07', '2026-10-12'].includes(iso)) calendar.push(iso);
      d.setUTCDate(d.getUTCDate() + 1);
    }
    const days = calendar.map((date, i) => {
      const monday = weekdayOf(date) === 1;
      let status = 'present';
      if (monday && i > 25 && i !== 40) status = 'absent';
      if ([7, 18].includes(i)) status = 'partial';
      if (i === 12) status = 'tardy';
      return { date, status, excused: false, missedPeriods: status === 'partial' ? ['1'] : [] };
    });
    const highlight = new Set(days.filter((x) => x.status === 'absent').map((x) => x.date));
    return { calendar, days, highlight };
  }, []);
}

export default function StartPage({ onFiles, onSample, error }) {
  const inputRef = useRef(null);
  const [dragging, setDragging] = useState(false);
  const demo = useDemoRegister();

  const onDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files?.length) onFiles(e.dataTransfer.files);
  };

  return (
    <div className="min-h-screen">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-5 py-5">
        <BrandMark />
        <PrivacyNote />
      </header>

      <main className="mx-auto grid max-w-6xl gap-12 px-5 pb-16 pt-6 lg:grid-cols-[1.15fr_1fr] lg:pt-14">
        <div>
          <h1 className="max-w-xl text-4xl font-bold leading-[1.1] tracking-tight text-ink sm:text-hero">
            Catch chronic absence before it starts.
          </h1>
          <p className="mt-5 max-w-lg text-lg leading-relaxed text-ink-soft">
            Drop in the attendance export from your student information system. Present finds the students who are slipping, explains the pattern, and prints a letter home in each family's language.
          </p>

          <div
            onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
            onDragLeave={() => setDragging(false)}
            onDrop={onDrop}
            className={`mt-8 rounded-lg border-2 border-dashed px-6 py-8 transition-colors ${dragging ? 'border-ink bg-[#E8F0EB]' : 'border-rule-strong bg-sheet'}`}
          >
            <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
              <FileSpreadsheet size={36} strokeWidth={1.5} className="shrink-0 text-ink-soft" aria-hidden="true" />
              <div className="flex-1">
                <p className="font-semibold text-ink">Drop your attendance CSV here</p>
                <p className="mt-0.5 text-sm text-ink-soft">Add your student roster too if you want letters with guardian names, languages, and addresses.</p>
              </div>
              <button type="button" className="btn-primary" onClick={() => inputRef.current?.click()}>
                Choose files
              </button>
              <input
                ref={inputRef}
                type="file"
                accept=".csv,text/csv"
                multiple
                className="sr-only"
                onChange={(e) => { if (e.target.files?.length) onFiles(e.target.files); e.target.value = ''; }}
              />
            </div>
          </div>

          {error && (
            <p role="alert" className="mt-4 flex items-start gap-2 rounded-md bg-[#FBEDEA] px-4 py-3 text-sm text-ink">
              <AlertCircle size={18} className="mt-0.5 shrink-0 text-mark-absent" aria-hidden="true" /> {error}
            </p>
          )}

          <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2">
            <button type="button" className="btn-quiet" onClick={onSample}>Try it with a sample school</button>
            <span className="text-sm text-ink-soft">320 fictional students, one semester of attendance</span>
          </div>

          <p className="mt-10 max-w-lg text-sm leading-relaxed text-ink-soft">
            Works with exports from PowerSchool, Infinite Campus, Skyward, Aeries, or a Google Sheet. Columns are recognized automatically, and if they aren't, you can match them in one step.
          </p>
        </div>

        <aside className="self-start rounded-lg border border-rule bg-sheet p-6 lg:mt-2" aria-label="Example of what Present finds">
          <p className="text-sm font-semibold text-ink">Sam, grade 9</p>
          <p className="text-sm text-ink-soft">5 absences so far. That sounds fine, until you see when.</p>
          <div className="mt-5 overflow-x-auto">
            <RegisterGrid days={demo.days} calendar={demo.calendar} size="lg" highlight={demo.highlight} animate />
          </div>
          <div className="mt-5 border-t border-rule pt-4">
            <p className="font-semibold text-ink">Absent 5 of the last 6 Mondays</p>
            <p className="mt-1 text-sm leading-relaxed text-ink-soft">
              At this pace Sam becomes chronically absent by mid-December. A weekday pattern usually has a cause a phone call can uncover.
            </p>
          </div>
        </aside>
      </main>
    </div>
  );
}
