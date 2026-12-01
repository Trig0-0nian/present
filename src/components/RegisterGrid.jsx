/**
 * RegisterGrid: the app's signature visual. A student's attendance laid out
 * like a page of a paper roll book: one column per week, one row per weekday.
 * Patterns that are invisible in a list of dates jump out here: a lit-up
 * Monday row, a run of red at the end, half-filled cells for missed periods.
 *
 * Every status has a shape as well as a color (solid, half, dot), so the
 * grid still reads in grayscale and for color-blind users.
 */
import { useMemo } from 'react';
import { weekStart, addDays } from '../engine/calendar.js';
import { longDate } from '../engine/text.js';

const WEEKDAY_LABELS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
const MONTH = new Intl.DateTimeFormat('en-US', { month: 'short', timeZone: 'UTC' });

const SIZES = {
  sm: { cell: 7, gap: 2, left: 0, top: 0 },
  md: { cell: 11, gap: 3, left: 0, top: 0 },
  lg: { cell: 17, gap: 4, left: 32, top: 20 },
};

function describeDay(day) {
  if (!day) return 'Not enrolled';
  if (day.status === 'absent') return day.excused ? 'Absent (excused)' : 'Absent';
  if (day.status === 'partial') return `Missed period ${day.missedPeriods.join(', ')}`;
  if (day.status === 'tardy') return 'Late';
  return 'Present';
}

/**
 * @param {{ days: object[], calendar: string[], size?: 'sm'|'md'|'lg',
 *   highlight?: Set<string>|null, animate?: boolean, className?: string }} props
 */
export default function RegisterGrid({ days, calendar, size = 'sm', highlight = null, animate = false, className = '' }) {
  const { cell, gap, left, top } = SIZES[size];
  const step = cell + gap;

  const { weeks, byDate, schoolDays } = useMemo(() => {
    const starts = [];
    for (const d of calendar) {
      const w = weekStart(d);
      if (starts[starts.length - 1] !== w) starts.push(w);
    }
    return { weeks: starts, byDate: new Map(days.map((d) => [d.date, d])), schoolDays: new Set(calendar) };
  }, [days, calendar]);

  const width = left + weeks.length * step - gap;
  const height = top + 5 * step - gap;
  const absences = days.filter((d) => d.status === 'absent').length;
  const partials = days.filter((d) => d.status === 'partial').length;

  let markIndex = 0;
  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      role="img"
      aria-label={`Attendance register: ${absences} absences and ${partials} partial days over ${weeks.length} weeks`}
      className={className}
    >
      {size === 'lg' && WEEKDAY_LABELS.map((label, i) => (
        <text key={label} x={0} y={top + i * step + cell * 0.75} className="fill-ink-faint" fontSize="10.5">{label}</text>
      ))}
      {size === 'lg' && weeks.map((w, wi) => {
        // Label a week by its Wednesday, so a week starting Aug 31 counts as September.
        const month = (iso) => MONTH.format(new Date(`${addDays(iso, 2)}T00:00:00Z`));
        if (wi > 0 && month(weeks[wi - 1]) === month(w)) return null;
        return <text key={`m${w}`} x={left + wi * step} y={11} className="fill-ink-soft" fontSize="10.5" fontWeight="600">{month(w)}</text>;
      })}

      {weeks.map((w, wi) => [0, 1, 2, 3, 4].map((wd) => {
        const date = addDays(w, wd);
        const x = left + wi * step;
        const y = top + wd * step;
        if (!schoolDays.has(date)) {
          // Holiday or outside the data: a faint tick, like a blank line in the book.
          return <line key={date} x1={x + cell * 0.3} x2={x + cell * 0.7} y1={y + cell / 2} y2={y + cell / 2} className="stroke-rule-strong" strokeWidth={1} />;
        }
        const day = byDate.get(date);
        const isHi = highlight?.has(date);
        const delay = animate ? { animationDelay: `${(markIndex += 1) * 9}ms` } : undefined;
        const r = size === 'sm' ? 1.5 : 2.5;
        return (
          <g key={date} className={animate ? 'mark-in' : undefined} style={delay}>
            {size === 'lg' && <title>{`${longDate(date)}: ${describeDay(day)}`}</title>}
            {!day ? (
              <rect x={x + 0.5} y={y + 0.5} width={cell - 1} height={cell - 1} rx={r} fill="none" className="stroke-rule-strong" strokeDasharray="2 2" />
            ) : day.status === 'absent' ? (
              <rect x={x} y={y} width={cell} height={cell} rx={r} className="fill-mark-absent" fillOpacity={day.excused ? 0.6 : 1} />
            ) : (
              <>
                <rect x={x} y={y} width={cell} height={cell} rx={r} className="fill-mark-present" />
                {day.status === 'partial' && (
                  <path d={`M${x + cell} ${y} L${x + cell} ${y + cell} L${x} ${y + cell} Z`} className="fill-mark-partial" />
                )}
                {day.status === 'tardy' && size !== 'sm' && (
                  <circle cx={x + cell / 2} cy={y + cell / 2} r={cell * 0.18} className="fill-mark-tardy" />
                )}
              </>
            )}
            {isHi && (
              <rect x={x - 2} y={y - 2} width={cell + 4} height={cell + 4} rx={r + 1.5} fill="none" className="stroke-ink" strokeWidth={2} />
            )}
          </g>
        );
      }))}
    </svg>
  );
}

/** Legend for the large grid. Shapes match the cells exactly. */
export function RegisterLegend() {
  const item = (svg, label) => (
    <span className="inline-flex items-center gap-1.5">
      <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">{svg}</svg>
      {label}
    </span>
  );
  return (
    <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink-soft">
      {item(<rect width="14" height="14" rx="2.5" className="fill-mark-present" />, 'Present')}
      {item(<><rect width="14" height="14" rx="2.5" className="fill-mark-present" /><circle cx="7" cy="7" r="2.5" className="fill-mark-tardy" /></>, 'Late')}
      {item(<><rect width="14" height="14" rx="2.5" className="fill-mark-present" /><path d="M14 0 L14 14 L0 14 Z" className="fill-mark-partial" /></>, 'Missed a period')}
      {item(<rect width="14" height="14" rx="2.5" className="fill-mark-absent" />, 'Absent')}
      {item(<rect width="14" height="14" rx="2.5" className="fill-mark-absent" fillOpacity="0.6" />, 'Absent, excused')}
    </div>
  );
}
