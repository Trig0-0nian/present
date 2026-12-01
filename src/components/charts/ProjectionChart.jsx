/**
 * One student's cumulative absences so far (solid step line) and where the
 * current pace leads by the end of the year (dashed), against the chronic
 * line (10% of the school year). Hover shows the value at any point.
 */
import { useMemo, useState } from 'react';
import { shortDate } from '../../engine/text.js';

export default function ProjectionChart({ student, school }) {
  const [hoverI, setHoverI] = useState(null);
  const { projection: p, metrics: m } = student;
  const total = school.schoolYearDays;
  const elapsed = school.elapsedSchoolDays;

  const series = useMemo(() => {
    const byDate = new Map(student.days.map((d) => [d.date, d]));
    let cum = 0;
    return school.calendar.map((date, i) => {
      if (byDate.get(date)?.status === 'absent') cum += 1;
      return { i: i + 1, date, cum };
    });
  }, [student.days, school.calendar]);

  const W = 560;
  const H = 210;
  const pad = { l: 34, r: 20, t: 14, b: 30 };
  const maxY = Math.max(p.chronicThresholdDays * 1.3, p.projectedAbsences * 1.1, m.absences + 3);
  const x = (i) => pad.l + (i / total) * (W - pad.l - pad.r);
  const y = (v) => H - pad.b - (v / maxY) * (H - pad.t - pad.b);

  let path = `M${x(0)} ${y(0)}`;
  for (const pt of series) path += ` H${x(pt.i)} V${y(pt.cum)}`;
  const rising = p.projectedRate >= 0.1;
  const projStroke = rising ? 'stroke-mark-absent' : 'stroke-tier-ok';
  const projFill = rising ? 'fill-mark-absent' : 'fill-tier-ok';

  const onMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * W;
    const i = Math.round(((px - pad.l) / (W - pad.l - pad.r)) * total);
    setHoverI(Math.max(1, Math.min(total, i)));
  };

  let tip = null;
  if (hoverI != null) {
    if (hoverI <= elapsed) {
      const pt = series[hoverI - 1];
      tip = { i: hoverI, v: pt.cum, text: `${shortDate(pt.date)}: ${pt.cum} absences so far` };
    } else {
      const v = m.absences + (p.projectedAbsences - m.absences) * ((hoverI - elapsed) / (total - elapsed || 1));
      tip = { i: hoverI, v, text: `School day ${hoverI}: about ${Math.round(v)} if nothing changes` };
    }
  }

  return (
    <figure>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="w-full touch-none"
        role="img"
        aria-label={`${m.absences} absences so far. On pace for ${p.projectedAbsences} by the end of the year. Chronic absence starts at ${p.chronicThresholdDays}.`}
        onMouseMove={onMove}
        onMouseLeave={() => setHoverI(null)}
      >
        <line x1={pad.l} x2={W - pad.r} y1={y(0)} y2={y(0)} className="stroke-rule-strong" />
        {/* chronic line */}
        <line x1={pad.l} x2={W - pad.r} y1={y(p.chronicThresholdDays)} y2={y(p.chronicThresholdDays)} className="stroke-ink-faint" strokeDasharray="4 4" />
        <text x={pad.l + 6} y={y(p.chronicThresholdDays) - 6} fontSize="11" className="fill-ink-soft">Chronic at {p.chronicThresholdDays} days (10% of the year)</text>
        {/* today */}
        <line x1={x(elapsed)} x2={x(elapsed)} y1={pad.t} y2={y(0)} className="stroke-rule-strong" />
        {/* projection */}
        <line x1={x(elapsed)} y1={y(m.absences)} x2={x(total)} y2={y(p.projectedAbsences)} className={projStroke} strokeWidth={2} strokeDasharray="5 4" />
        <circle cx={x(total)} cy={y(p.projectedAbsences)} r={4} className={projFill} />
        <text x={x(total) - 8} y={y(p.projectedAbsences) + (p.projectedAbsences > p.chronicThresholdDays ? -9 : 16)} textAnchor="end" fontSize="12" fontWeight="600" className="fill-ink">{p.projectedAbsences} by June</text>
        {/* actual */}
        <path d={path} fill="none" className="stroke-ink" strokeWidth={2} strokeLinejoin="round" />
        <circle cx={x(elapsed)} cy={y(m.absences)} r={4} className="fill-ink" />
        {/* y ticks */}
        {[0, p.chronicThresholdDays].map((v) => (
          <text key={v} x={pad.l - 8} y={y(v) + 4} textAnchor="end" fontSize="11" className="fill-ink-faint">{v}</text>
        ))}
        {/* x labels */}
        <text x={x(0)} y={H - 10} fontSize="11" className="fill-ink-faint">{shortDate(school.firstDate)}</text>
        <text x={x(elapsed)} y={H - 10} textAnchor="middle" fontSize="11" className="fill-ink-soft" fontWeight="600">Today ({shortDate(school.lastDate)})</text>
        <text x={x(total)} y={H - 10} textAnchor="end" fontSize="11" className="fill-ink-faint">End of year</text>
        {tip && (
          <g pointerEvents="none">
            <line x1={x(tip.i)} x2={x(tip.i)} y1={pad.t} y2={y(0)} className="stroke-ink" strokeOpacity={0.25} />
            <circle cx={x(tip.i)} cy={y(tip.v)} r={4.5} className="fill-sheet stroke-ink" strokeWidth={2} />
          </g>
        )}
      </svg>
      <figcaption className="min-h-[1.25rem] text-xs text-ink-soft">
        {tip ? tip.text : 'Solid line: absences so far. Dashed line: where the current pace leads.'}
      </figcaption>
    </figure>
  );
}
