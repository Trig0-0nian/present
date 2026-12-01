/**
 * Chronic absence rate by grade, as horizontal bars with a reference line
 * for the national rate (22.6% in 2025, American Enterprise Institute).
 */
import { percent } from '../../engine/text.js';

const NATIONAL = 0.226;

export default function GradeChart({ grades }) {
  const max = Math.max(0.35, ...grades.map((g) => g.chronicRate));
  return (
    <figure>
      <div className="relative space-y-2.5" role="list">
        {grades.map((g) => (
          <div key={g.grade} role="listitem" className="grid grid-cols-[4.5rem_1fr_3rem] items-center gap-3 text-sm">
            <span className="text-ink-soft">{/^\d+$/.test(g.grade) ? `Grade ${g.grade}` : g.grade}</span>
            <div className="relative h-4">
              <div className="absolute inset-y-0 left-0 rounded-r-[4px] bg-tier-chronic" style={{ width: `${(g.chronicRate / max) * 100}%` }} title={`${g.chronic} of ${g.students} students`} />
              <div className="absolute -inset-y-1.5 w-px bg-ink" style={{ left: `${(NATIONAL / max) * 100}%` }} aria-hidden="true" />
            </div>
            <span className="text-right font-semibold text-ink">{percent(g.chronicRate)}</span>
          </div>
        ))}
      </div>
      <figcaption className="mt-3 flex items-center gap-2 text-xs text-ink-soft">
        <span className="inline-block h-3 w-px bg-ink" aria-hidden="true" />
        US average, {percent(NATIONAL, 1)} in 2025
      </figcaption>
    </figure>
  );
}
