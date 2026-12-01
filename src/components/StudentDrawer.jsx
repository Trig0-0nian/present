/**
 * Side panel with everything about one student: the numbers, what the
 * pattern detectors noticed (hover one to highlight its days on the
 * register), the full register, and the projection.
 */
import { useEffect, useRef, useState } from 'react';
import { X, Mail, Phone } from 'lucide-react';
import RegisterGrid, { RegisterLegend } from './RegisterGrid.jsx';
import ProjectionChart from './charts/ProjectionChart.jsx';
import { TierBadge } from './Tier.jsx';
import { percent, roughDate, plural, shortDate } from '../engine/text.js';
import { languageFor, LANGUAGES } from '../outreach/templates/index.js';

function Stat({ label, value, note }) {
  return (
    <div>
      <dt className="text-xs text-ink-soft">{label}</dt>
      <dd className="mt-0.5 text-2xl font-semibold text-ink">{value}</dd>
      {note && <dd className="text-xs text-ink-soft">{note}</dd>}
    </div>
  );
}

function Outlook({ student }) {
  const { projection: p, metrics: m, firstName, tier } = student;
  if (tier === 'chronic' || tier === 'severe') {
    return (
      <p className="rounded-md bg-[#FBEDEA] px-4 py-3 text-sm text-ink">
        <strong>Chronically absent.</strong> {firstName} has missed {percent(m.rate)} of school days so far, {plural(m.absences, 'day')} in all.
      </p>
    );
  }
  if (p.headingToChronic) {
    const when = p.crossesChronicOn
      ? <>crosses the 10% line around <strong>{roughDate(p.crossesChronicOn)}</strong>, in about {plural(p.schoolDaysUntilChronic, 'school day')}</>
      : <>ends the year chronically absent</>;
    return (
      <p className="rounded-md bg-[#FBF3E1] px-4 py-3 text-sm text-ink">
        <strong>Not chronic yet.</strong> At the pace of the last three weeks, {firstName} {when}. A letter home now is when it works best.
      </p>
    );
  }
  return (
    <p className="rounded-md bg-[#EAF2EC] px-4 py-3 text-sm text-ink">
      On pace for about {plural(p.projectedAbsences, 'absence')} this year, under the chronic line of {p.chronicThresholdDays}.
    </p>
  );
}

export default function StudentDrawer({ student, school, lastContact, onClose, onPreviewLetter }) {
  const closeRef = useRef(null);
  const [focusFinding, setFocusFinding] = useState(null);

  useEffect(() => {
    closeRef.current?.focus();
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  if (!student) return null;
  const s = student;
  const lang = languageFor(s.homeLanguage);
  const highlight = focusFinding != null ? new Set(s.findings[focusFinding].evidenceDates) : null;

  return (
    <div className="fixed inset-0 z-40 flex justify-end" role="dialog" aria-modal="true" aria-labelledby="drawer-title">
      <button type="button" className="absolute inset-0 bg-ink/25" aria-label="Close student details" onClick={onClose} tabIndex={-1} />
      <div className="drawer-in relative flex h-full w-full max-w-2xl flex-col overflow-y-auto bg-paper shadow-drawer">
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-rule bg-paper px-6 py-5">
          <div>
            <h2 id="drawer-title" className="text-2xl font-semibold text-ink">{s.name}</h2>
            <p className="mt-1 text-sm text-ink-soft">
              {s.grade && `Grade ${s.grade}, `}ID {s.id}
            </p>
          </div>
          <button ref={closeRef} type="button" onClick={onClose} className="rounded-md p-2 text-ink-soft hover:bg-[#E4ECE7] hover:text-ink" aria-label="Close">
            <X size={20} />
          </button>
        </div>

        <div className="space-y-8 px-6 py-6">
          <section className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-ink-soft">
            <TierBadge tier={s.tier} heading={s.projection.headingToChronic} />
            {s.guardianName && <span>Guardian: <span className="text-ink">{s.guardianName}</span></span>}
            {s.homeLanguage && (
              <span>
                Home language: <span className="text-ink">{s.homeLanguage}</span>
                {!lang.matched && <span> (no {s.homeLanguage} template yet, letters go out in {LANGUAGES.en.name})</span>}
              </span>
            )}
            {s.phone && <span className="inline-flex items-center gap-1"><Phone size={13} aria-hidden="true" />{s.phone}</span>}
          </section>

          <dl className="grid grid-cols-2 gap-6 sm:grid-cols-4">
            <Stat label="Absences" value={s.metrics.absences} note={s.metrics.excusedAbsences ? `${s.metrics.excusedAbsences} excused` : 'none excused'} />
            <Stat label="Days missed" value={percent(s.metrics.rate, 1)} note={`of ${s.metrics.daysEnrolled} school days`} />
            <Stat label="On pace for" value={s.projection.projectedAbsences} note="absences by June" />
            <Stat label="Partial days" value={s.metrics.partialDays} note={`${s.metrics.tardies} late arrivals`} />
          </dl>

          <Outlook student={s} />

          <section aria-labelledby="noticed">
            <h3 id="noticed" className="section-title">What we noticed</h3>
            {s.findings.length === 0 ? (
              <p className="muted mt-2">No clear pattern. The absences are spread out.</p>
            ) : (
              <ul className="ledger mt-3">
                {s.findings.map((f, i) => (
                  <li
                    key={f.type}
                    className={`-mx-3 cursor-default rounded-md px-3 py-3 transition-colors ${focusFinding === i ? 'bg-[#EEF3F0]' : ''}`}
                    onMouseEnter={() => setFocusFinding(i)}
                    onMouseLeave={() => setFocusFinding(null)}
                    onFocus={() => setFocusFinding(i)}
                    onBlur={() => setFocusFinding(null)}
                    tabIndex={0}
                  >
                    <p className="font-semibold text-ink">{f.title}</p>
                    <p className="text-sm text-ink-soft">{f.detail}</p>
                    <p className="mt-1.5 text-sm text-ink">{f.suggestion}</p>
                  </li>
                ))}
              </ul>
            )}
            {s.findings.length > 0 && <p className="mt-2 text-xs text-ink-faint">Point at a finding to outline its days on the register below.</p>}
          </section>

          <section aria-labelledby="register">
            <h3 id="register" className="section-title">Attendance register</h3>
            <div className="mt-3 overflow-x-auto rounded-md border border-rule bg-sheet p-4">
              <RegisterGrid days={s.days} calendar={school.calendar} size="lg" highlight={highlight} />
            </div>
            <div className="mt-3"><RegisterLegend /></div>
          </section>

          <section aria-labelledby="pace">
            <h3 id="pace" className="section-title">Where this is heading</h3>
            <div className="mt-3 rounded-md border border-rule bg-sheet p-4">
              <ProjectionChart student={s} school={school} />
            </div>
          </section>

          <div className="flex flex-wrap items-center gap-3 border-t border-rule pt-6">
            <button type="button" className="btn-primary" onClick={() => onPreviewLetter(s.id)}>
              <Mail size={16} aria-hidden="true" /> Preview letter home
            </button>
            {lastContact && <span className="muted">Letter sent {shortDate(lastContact.date)}</span>}
          </div>
        </div>
      </div>
    </div>
  );
}
