/**
 * "All students": every student, searchable and filterable by tier, grade,
 * and pattern, sortable by the numbers that matter.
 */
import { useMemo, useState } from 'react';
import { Search, ArrowDownUp } from 'lucide-react';
import RegisterGrid from '../components/RegisterGrid.jsx';
import { TierBadge, TIER_COLOR } from '../components/Tier.jsx';
import { TIERS, TIER_ORDER } from '../engine/tiers.js';
import { FINDING_LABELS } from '../engine/patterns/index.js';
import { percent, shortDate } from '../engine/text.js';
import { lastContact } from '../outreach/outreachLog.js';

const SORTS = {
  priority: { label: 'Priority', fn: (a, b) => b.priority - a.priority },
  absences: { label: 'Absences', fn: (a, b) => b.metrics.absences - a.metrics.absences },
  projected: { label: 'On pace for', fn: (a, b) => b.projection.projectedAbsences - a.projection.projectedAbsences },
  name: { label: 'Name', fn: (a, b) => a.lastName.localeCompare(b.lastName) || a.firstName.localeCompare(b.firstName) },
};

export default function StudentsPage({ analysis, log, onOpen }) {
  const { students, school } = analysis;
  const [query, setQuery] = useState('');
  const [tiers, setTiers] = useState(new Set());
  const [grade, setGrade] = useState('');
  const [pattern, setPattern] = useState('');
  const [risingOnly, setRisingOnly] = useState(false);
  const [sort, setSort] = useState('priority');

  const grades = useMemo(() => school.gradeStats.map((g) => g.grade), [school]);
  const patternCounts = useMemo(() => {
    const c = {};
    for (const s of students) for (const f of s.findings) c[f.type] = (c[f.type] ?? 0) + 1;
    return c;
  }, [students]);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return students
      .filter((s) => !q || s.name.toLowerCase().includes(q) || s.id.includes(q) || s.guardianName.toLowerCase().includes(q))
      .filter((s) => tiers.size === 0 || tiers.has(s.tier))
      .filter((s) => !grade || s.grade === grade)
      .filter((s) => !pattern || s.findings.some((f) => f.type === pattern))
      .filter((s) => !risingOnly || s.projection.headingToChronic)
      .sort(SORTS[sort].fn);
  }, [students, query, tiers, grade, pattern, risingOnly, sort]);

  const toggleTier = (t) => setTiers((prev) => {
    const next = new Set(prev);
    if (next.has(t)) next.delete(t); else next.add(t);
    return next;
  });

  return (
    <div>
      <h1 className="text-3xl font-bold tracking-tight text-ink">All students</h1>
      <p className="muted mt-1">Showing {rows.length} of {students.length}. Select a student to see their register and what we noticed.</p>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <label className="relative min-w-[14rem] flex-1 sm:max-w-xs">
          <span className="sr-only">Search students</span>
          <Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-faint" aria-hidden="true" />
          <input className="field pl-9" placeholder="Search by name, ID, or guardian" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
        <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by tier">
          {TIER_ORDER.map((t) => (
            <button key={t} type="button" aria-pressed={tiers.has(t)} onClick={() => toggleTier(t)}
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm ${tiers.has(t) ? 'border-ink bg-ink text-white' : 'border-rule-strong bg-sheet text-ink hover:bg-[#EEF3F0]'}`}>
              <span className={`h-2 w-2 rounded-full ${TIER_COLOR[t]}`} aria-hidden="true" />
              {TIERS[t].label} <span className={tiers.has(t) ? 'text-white/70' : 'text-ink-faint'}>{school.tierCounts[t]}</span>
            </button>
          ))}
          <button type="button" aria-pressed={risingOnly} onClick={() => setRisingOnly((v) => !v)}
            className={`rounded-full border px-3 py-1.5 text-sm ${risingOnly ? 'border-ink bg-ink text-white' : 'border-rule-strong bg-sheet text-ink hover:bg-[#EEF3F0]'}`}>
            Heading toward chronic <span className={risingOnly ? 'text-white/70' : 'text-ink-faint'}>{analysis.groups.heading.length}</span>
          </button>
        </div>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
        <label className="flex items-center gap-2 text-ink-soft">Grade
          <select className="field w-auto py-1.5" value={grade} onChange={(e) => setGrade(e.target.value)}>
            <option value="">All</option>
            {grades.map((g) => <option key={g} value={g}>{g}</option>)}
          </select>
        </label>
        <label className="flex items-center gap-2 text-ink-soft">Pattern
          <select className="field w-auto py-1.5" value={pattern} onChange={(e) => setPattern(e.target.value)}>
            <option value="">Any</option>
            {Object.entries(FINDING_LABELS).filter(([k]) => patternCounts[k]).map(([k, label]) => <option key={k} value={k}>{label} ({patternCounts[k]})</option>)}
          </select>
        </label>
        <label className="ml-auto flex items-center gap-2 text-ink-soft"><ArrowDownUp size={14} aria-hidden="true" />Sort by
          <select className="field w-auto py-1.5" value={sort} onChange={(e) => setSort(e.target.value)}>
            {Object.entries(SORTS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
          </select>
        </label>
      </div>

      <div className="mt-5 overflow-x-auto rounded-md border border-rule bg-sheet">
        <table className="w-full min-w-[860px] text-left text-sm">
          <thead className="border-b border-rule text-xs text-ink-faint">
            <tr>
              <th className="px-4 py-2.5 font-medium">Student</th>
              <th className="px-4 py-2.5 font-medium">Last 12 weeks</th>
              <th className="px-4 py-2.5 text-right font-medium">Absences</th>
              <th className="px-4 py-2.5 text-right font-medium">On pace for</th>
              <th className="px-4 py-2.5 font-medium">Tier</th>
              <th className="px-4 py-2.5 font-medium">What we noticed</th>
              <th className="px-4 py-2.5 font-medium">Letter sent</th>
            </tr>
          </thead>
          <tbody className="ledger">
            {rows.slice(0, 400).map((s) => {
              const contact = lastContact(log, s.id);
              return (
                <tr key={s.id} className="cursor-pointer hover:bg-[#F1F5F2]" onClick={() => onOpen(s.id)}>
                  <td className="px-4 py-3">
                    <button type="button" className="text-left font-semibold text-ink hover:underline" onClick={(e) => { e.stopPropagation(); onOpen(s.id); }}>{s.name}</button>
                    <span className="block text-xs text-ink-soft">Grade {s.grade}, ID {s.id}</span>
                  </td>
                  <td className="px-4 py-3"><RegisterGrid days={s.days} calendar={school.calendar} size="sm" /></td>
                  <td className="px-4 py-3 text-right">
                    <span className="font-semibold text-ink">{s.metrics.absences}</span>
                    <span className="block text-xs text-ink-soft">{percent(s.metrics.rate, 1)}</span>
                  </td>
                  <td className="px-4 py-3 text-right text-ink">{s.projection.projectedAbsences}</td>
                  <td className="px-4 py-3"><TierBadge tier={s.tier} heading={s.projection.headingToChronic} /></td>
                  <td className="max-w-[16rem] px-4 py-3 text-ink">{s.findings[0]?.title ?? <span className="text-ink-faint">None</span>}</td>
                  <td className="px-4 py-3 text-ink-soft">{contact ? shortDate(contact.date) : ''}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {rows.length === 0 && <p className="px-4 py-10 text-center text-ink-soft">No students match these filters. Clear a filter to see more.</p>}
      </div>
    </div>
  );
}
