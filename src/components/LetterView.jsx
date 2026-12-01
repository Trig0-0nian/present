/**
 * LetterView renders one family letter (data from outreach/letters.js) as a
 * printed page. The same component is used for the on-screen preview and
 * for printing, so what staff preview is exactly what families receive.
 *
 * The comparison bars follow the nudge-letter studies, which showed a
 * student's absences next to a typical classmate's.
 */
import { Fragment } from 'react';

function ComparisonChart({ chart }) {
  const max = Math.max(...chart.rows.map((r) => r.value), 1);
  return (
    <div className="my-5 rounded-md border border-rule px-5 py-4" style={{ breakInside: 'avoid' }}>
      <p className="mb-3 text-[0.95em] font-semibold">{chart.title}</p>
      <div className="space-y-2.5">
        {chart.rows.map((r) => (
          <div key={r.label} className="grid grid-cols-[minmax(7rem,12rem)_1fr_2.5rem] items-center gap-3">
            <span className="text-[0.9em] leading-tight">{r.label}</span>
            <div className="h-5">
              <div
                className={r.highlight ? 'h-full rounded-[3px] bg-[#C2412D]' : 'h-full rounded-[3px] bg-[#A9BFCF]'}
                style={{ width: `${Math.max(2, (r.value / max) * 100)}%`, WebkitPrintColorAdjust: 'exact', printColorAdjust: 'exact' }}
              />
            </div>
            <span className="text-end text-[1.05em] font-semibold">{r.display}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * @param {{ letter: object, settings: object, onScreen?: boolean }} props
 */
export default function LetterView({ letter, settings, onScreen = true }) {
  return (
    <article
      lang={letter.lang}
      dir={letter.dir}
      className={`letter text-[15px] leading-relaxed text-[#1c2a24] ${onScreen ? 'rounded-sm bg-sheet px-8 py-10 shadow-[0_1px_2px_rgba(30,59,48,0.08),0_8px_24px_rgba(30,59,48,0.08)] sm:px-12' : 'print-page'}`}
    >
      <header className="mb-8 flex items-baseline justify-between gap-4 border-b-2 border-[#1E3B30] pb-3" dir="ltr">
        <span className="font-sans text-lg font-bold tracking-tight text-[#1E3B30]">{settings.schoolName}</span>
        <span className="font-sans text-sm text-[#4F6A5F]">{settings.contactPhone}</span>
      </header>

      <p className="mb-6">{letter.date}</p>
      <div className="mb-8" dir="ltr" style={{ textAlign: letter.dir === 'rtl' ? 'right' : 'left' }}>
        <p>{letter.recipient.name}</p>
        {letter.recipient.lines.map((l) => <p key={l}>{l}</p>)}
      </div>

      <p className="mb-5 font-semibold">{letter.subject}</p>
      <p className="mb-4">{letter.greeting}</p>
      {letter.paragraphs.map((para, i) => (
        <Fragment key={i}>
          <p className="mb-4">{para}</p>
          {i === 1 && <ComparisonChart chart={letter.chart} />}
        </Fragment>
      ))}
      {letter.contact && <p className="mb-4">{letter.contact}</p>}

      <p className="mt-8">{letter.closing}</p>
      <div className="mt-6" dir="ltr" style={{ textAlign: letter.dir === 'rtl' ? 'right' : 'left' }}>
        {letter.signer.map((line, i) => <p key={i} className={i === 0 ? 'font-semibold' : ''}>{line}</p>)}
      </div>
    </article>
  );
}
