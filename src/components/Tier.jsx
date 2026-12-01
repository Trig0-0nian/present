/**
 * Tier badge and the school-wide tier bar. Tier colors always travel with
 * their text label so meaning never depends on color alone.
 */
import { TIERS, TIER_ORDER } from '../engine/tiers.js';
import { percent } from '../engine/text.js';

export const TIER_COLOR = {
  ok: 'bg-tier-ok',
  risk: 'bg-tier-risk',
  chronic: 'bg-tier-chronic',
  severe: 'bg-tier-severe',
};

export function TierBadge({ tier, heading = false }) {
  return (
    <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-sm text-ink">
      <span className={`h-2.5 w-2.5 rounded-full ${TIER_COLOR[tier]}`} aria-hidden="true" />
      <span>{TIERS[tier].label}{heading && <span className="text-ink-soft">, rising</span>}</span>
    </span>
  );
}

/** One proportional bar for the whole school, with labeled counts beneath. */
export function TierBar({ counts, total }) {
  return (
    <div>
      <div className="flex h-3 w-full gap-0.5 overflow-hidden rounded-sm" aria-hidden="true">
        {TIER_ORDER.map((t) => counts[t] > 0 && (
          <div key={t} className={`${TIER_COLOR[t]} first:rounded-l-sm last:rounded-r-sm`} style={{ width: `${(counts[t] / total) * 100}%` }} />
        ))}
      </div>
      <dl className="mt-3 grid grid-cols-2 gap-x-6 gap-y-2 sm:grid-cols-4">
        {TIER_ORDER.map((t) => (
          <div key={t}>
            <dt className="flex items-center gap-1.5 text-sm text-ink-soft">
              <span className={`h-2.5 w-2.5 rounded-full ${TIER_COLOR[t]}`} aria-hidden="true" />
              {TIERS[t].label}
            </dt>
            <dd className="mt-0.5 text-sm text-ink">
              <span className="text-xl font-semibold">{counts[t]}</span>
              <span className="ml-1.5 text-ink-soft">{percent(counts[t] / total)}</span>
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
}
