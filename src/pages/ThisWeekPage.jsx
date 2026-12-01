/**
 * "This week": the landing view after analysis. It answers one question for
 * an attendance clerk or counselor: who do I act on now?
 *   1. Students out right now (call today)
 *   2. Students heading toward chronic absence, soonest first
 *   3. School-wide context: tiers, weekdays, grades
 */
import { Phone } from 'lucide-react';
import RegisterGrid from '../components/RegisterGrid.jsx';
import { TierBar } from '../components/Tier.jsx';
import WeekdayChart from '../components/charts/WeekdayChart.jsx';
import GradeChart from '../components/charts/GradeChart.jsx';
import { percent, roughDate, plural } from '../engine/text.js';
import { languageFor, LANGUAGES } from '../outreach/templates/index.js';

function familyLabel(s) {
  const { code, matched } = languageFor(s.homeLanguage);
  if (!s.homeLanguage) return null;
  return matched && code !== 'en' ? `${LANGUAGES[code].name}-speaking family` : null;
}

function StudentRow({ s, calendar, onOpen, right }) {
  const fam = familyLabel(s);
  return (
    <li>
      <button
        type="button"
        onClick={() => onOpen(s.id)}
        className="group grid w-full grid-cols-1 items-center gap-x-6 gap-y-2 px-2 py-4 text-left hover:bg-[#EEF3F0] sm:grid-cols-[minmax(10rem,1.2fr)_auto_minmax(8rem,0.8fr)_minmax(12rem,1.4fr)]"
      >
        <span>
          <span className="block font-semibold text-ink group-hover:underline group-hover:decoration-rule-strong group-hover:underline-offset-4">{s.name}</span>
          <span className="block text-sm text-ink-soft">Grade {s.grade}{fam && `, ${fam}`}</span>
        </span>
        <RegisterGrid days={s.days} calendar={calendar} size="sm" />
        {right}
        <span className="text-sm text-ink">{s.findings[0]?.title ?? <span className="text-ink-soft">Absences spread out, no single pattern</span>}</span>
      </button>
    </li>
  );
}

export default function ThisWeekPage({ analysis, onOpen, onGoLetters, onGoStudents, letterCount }) {
  const { school, groups } = analysis;
  const n = groups.heading.length;

  return (
    <div className="space-y-14">
      <section className="max-w-3xl pt-2">
        {n > 0 ? (
          <>
            <h1 className="text-4xl font-bold leading-[1.12] tracking-tight text-ink sm:text-hero">
              {n} {n === 1 ? 'student' : 'students'} will become chronically absent this year if nothing changes.
            </h1>
            <p className="mt-4 max-w-2xl text-lg leading-relaxed text-ink-soft">
              None of them are there yet. Families usually underestimate how many days their child has missed, and in studies a letter showing the real number cut chronic absence by 10 to 15%. This is when it works best.
            </p>
          </>
        ) : (
          <h1 className="text-4xl font-bold leading-tight tracking-tight text-ink">No students are on pace to become chronically absent right now.</h1>
        )}
        <div className="mt-7 flex flex-wrap gap-3">
          {letterCount > 0 && <button type="button" className="btn-primary" onClick={onGoLetters}>Prepare {plural(letterCount, 'letter')}</button>}
          <button type="button" className="btn-quiet" onClick={onGoStudents}>See all {school.studentCount} students</button>
        </div>
      </section>

      {groups.callToday.length > 0 && (
        <section aria-labelledby="call-today">
          <div className="flex items-baseline gap-3">
            <Phone size={18} className="self-center text-mark-absent" aria-hidden="true" />
            <h2 id="call-today" className="section-title">Call home today</h2>
            <span className="muted">Absent every day for the last 3 or more school days</span>
          </div>
          <ul className="ledger mt-3 border-y border-rule">
            {groups.callToday.map((s) => (
              <StudentRow key={s.id} s={s} calendar={school.calendar} onOpen={onOpen}
                right={<span className="text-sm"><span className="block font-semibold text-ink">{s.phone || 'No phone on file'}</span><span className="text-ink-soft">{s.guardianName}</span></span>} />
            ))}
          </ul>
        </section>
      )}

      {n > 0 && (
        <section aria-labelledby="heading-list">
          <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <h2 id="heading-list" className="section-title">Heading toward chronic absence</h2>
            <span className="muted">Sorted by who crosses the 10% line first</span>
          </div>
          <div className="mt-3 hidden grid-cols-[minmax(10rem,1.2fr)_auto_minmax(8rem,0.8fr)_minmax(12rem,1.4fr)] gap-x-6 px-2 text-xs text-ink-faint sm:grid">
            <span>Student</span><span className="w-[106px]">Last 12 weeks</span><span>Becomes chronic</span><span>What we noticed</span>
          </div>
          <ul className="ledger mt-1 border-y border-rule">
            {groups.heading.map((s) => (
              <StudentRow key={s.id} s={s} calendar={school.calendar} onOpen={onOpen}
                right={
                  <span className="text-sm">
                    <span className="block font-semibold text-ink">
                      {s.projection.crossesChronicOn ? `Around ${roughDate(s.projection.crossesChronicOn)}` : 'By the end of the year'}
                    </span>
                    <span className="text-ink-soft">{plural(s.metrics.absences, 'absence')} now, {s.projection.projectedAbsences} by June</span>
                  </span>
                } />
            ))}
          </ul>
        </section>
      )}

      <section aria-labelledby="school-wide" className="border-t border-rule pt-10">
        <h2 id="school-wide" className="section-title">Across the school</h2>
        <p className="muted mt-1">
          {percent(school.chronicRate, 1)} of students are chronically absent ({school.chronicCount} of {school.studentCount}), after {school.elapsedSchoolDays} school days.
        </p>
        <div className="mt-6"><TierBar counts={school.tierCounts} total={school.studentCount} /></div>
        <div className="mt-10 grid gap-10 md:grid-cols-2">
          <div>
            <h3 className="font-semibold text-ink">Absence rate by weekday</h3>
            <div className="mt-3"><WeekdayChart rates={school.weekdayRates} /></div>
          </div>
          <div>
            <h3 className="font-semibold text-ink">Chronically absent, by grade</h3>
            <div className="mt-4"><GradeChart grades={school.gradeStats} /></div>
          </div>
        </div>
      </section>
    </div>
  );
}
