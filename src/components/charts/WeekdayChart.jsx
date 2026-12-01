/**
 * School-wide absence rate by weekday. Single series, one hue; the highest
 * day gets the full ink so the eye lands on it. A hidden table carries the
 * same numbers for screen readers.
 */
import { useState } from 'react';
import { percent } from '../../engine/text.js';

const NAMES = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
const FULL = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];

export default function WeekdayChart({ rates }) {
  const [hover, setHover] = useState(null);
  const W = 320;
  const H = 150;
  const base = H - 22;
  const max = Math.max(...rates.map((r) => r.rate), 0.01);
  const top = rates.reduce((a, b) => (b.rate > a.rate ? b : a), rates[0]);
  const bw = 40;
  const slot = W / 5;

  return (
    <figure>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full max-w-sm" role="img" aria-label={`Absence rate by weekday. Highest on ${FULL[top.weekday - 1]} at ${percent(top.rate, 1)}.`}>
        <line x1={0} x2={W} y1={base} y2={base} className="stroke-rule-strong" />
        {rates.map((r, i) => {
          const h = Math.max(2, (r.rate / max) * (base - 26));
          const x = i * slot + (slot - bw) / 2;
          const isTop = r === top;
          return (
            <g key={r.weekday} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)}>
              <rect x={i * slot} y={0} width={slot} height={H} fill="transparent" />
              <path
                d={`M${x} ${base} V${base - h + 4} Q${x} ${base - h} ${x + 4} ${base - h} H${x + bw - 4} Q${x + bw} ${base - h} ${x + bw} ${base - h + 4} V${base} Z`}
                className="fill-ink"
                fillOpacity={isTop ? 1 : hover === i ? 0.55 : 0.32}
              />
              <text x={x + bw / 2} y={base - h - 6} textAnchor="middle" fontSize="12" className="fill-ink" fontWeight={isTop ? 700 : 500}>{percent(r.rate, 1)}</text>
              <text x={x + bw / 2} y={H - 6} textAnchor="middle" fontSize="12" className="fill-ink-soft">{NAMES[i]}</text>
            </g>
          );
        })}
      </svg>
      <figcaption className="mt-1 min-h-[1.25rem] text-xs text-ink-soft">
        {hover != null
          ? `${FULL[hover]}: ${rates[hover].absent.toLocaleString()} absences across ${rates[hover].enrolled.toLocaleString()} student-days`
          : `Share of students absent on each weekday, all year so far.`}
      </figcaption>
      <table className="sr-only">
        <thead><tr><th>Day</th><th>Absence rate</th></tr></thead>
        <tbody>{rates.map((r, i) => <tr key={r.weekday}><td>{FULL[i]}</td><td>{percent(r.rate, 1)}</td></tr>)}</tbody>
      </table>
    </figure>
  );
}
