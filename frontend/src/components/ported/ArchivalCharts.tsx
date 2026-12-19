import { useState } from 'react';
import { CoverageSummary, ReviewScope, TimelinePoint } from '../../types/review';

/**
 * Bklit-adapted 12-Month Evidence Cadence & Coverage Heatmap (bklit-heatmap-chart).
 * Strictly bound to Option 1 semantic palette tokens.
 */
export function CoverageHeatmap({ coverage }: { coverage: CoverageSummary }) {
  const [hovered, setHovered] = useState<number | null>(null);

  return (
    <div className="rounded-[var(--radius-box)] border border-[var(--color-base-300)] bg-[var(--color-base-100)] p-5">
      <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--color-secondary)]">
            R4 · {coverage.reviewYear} Date Coverage Strip
          </p>
          <h3 className="font-serif text-xl font-medium text-[var(--color-base-content)]">
            {coverage.coveredMonths.length} of 12 months covered
          </h3>
        </div>
        <div className="flex flex-wrap items-center gap-3 font-mono text-[11px] text-[var(--color-neutral)]">
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-[var(--color-secondary)]" /> Covered
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm border border-[var(--color-base-300)] bg-[var(--color-base-200)]" /> Unknown / Gap
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-[var(--color-accent)]" /> Contains Private
          </span>
        </div>
      </div>

      <div className="grid grid-cols-6 gap-2.5 sm:grid-cols-12" role="list" aria-label="Monthly coverage">
        {coverage.monthDensity.map((m) => {
          const isHovered = hovered === m.monthIndex;
          const fillClass = !m.covered
            ? 'border-[var(--color-base-300)] bg-[var(--color-base-200)]/60 text-[var(--color-neutral)]/60'
            : m.privateCount > 0
              ? 'border-[var(--color-accent)] bg-[var(--color-accent)] text-[var(--color-accent-content)]'
              : 'border-[var(--color-secondary)] bg-[var(--color-secondary)] text-[var(--color-secondary-content)]';

          return (
            <div
              key={m.month}
              role="listitem"
              onMouseEnter={() => setHovered(m.monthIndex)}
              onMouseLeave={() => setHovered(null)}
              className={`relative flex flex-col items-center justify-center rounded-[var(--radius-field)] border px-2.5 py-3.5 sm:py-4 transition-transform ${
                isHovered ? '-translate-y-0.5' : ''
              } ${fillClass}`}
            >
              <span className="font-mono text-xs sm:text-sm font-semibold">{m.month}</span>
              <span className="mt-1 font-mono text-xs tabular-nums opacity-90">
                {m.covered ? `${m.records} rec` : '—'}
              </span>
            </div>
          );
        })}
      </div>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 font-mono text-xs text-[var(--color-neutral)]">
        <span>
          Undated context excluded from monthly totals: <strong className="tabular-nums">{coverage.undatedContextCount}</strong>
        </span>
        <span>
          Missing months: {coverage.missingMonths.length === 12 ? 'All (no dated records)' : coverage.missingMonths.map((i) => coverage.monthDensity[i]?.month).join(', ') || 'None'}
        </span>
      </div>
    </div>
  );
}

/**
 * Bklit-adapted Composed Evidence Timeline (bklit-composed-chart + bklit-profit-loss-line):
 * - Individual Test A: plots monthly tasks (Olive Moss / Sand bars), hatched October leave band,
 *   and Slate Indigo / Verdigris Teal working-day rate line + November launch marker.
 * - Team Test B: plots immutable approval-time log bars (18.4h–18.6h) alongside retro sentiment curve.
 */
export function ComposedEvidenceTimeline({
  timeline,
  scope,
  octoberLeaveDays,
}: {
  timeline: TimelinePoint[];
  scope: ReviewScope;
  octoberLeaveDays: number;
}) {
  if (timeline.length === 0) {
    return (
      <div className="rounded-[var(--radius-box)] border border-dashed border-[var(--color-base-300)] bg-[var(--color-base-200)]/40 p-8 text-center font-mono text-xs text-[var(--color-neutral)]">
        No dated quantitative records loaded yet.
      </div>
    );
  }

  const width = 960;
  const height = 300;
  const padL = 52;
  const padR = 28;
  const padT = 30;
  const padB = 42;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const stepX = plotW / Math.max(1, timeline.length);

  const isTeam = scope === 'team';
  const maxVal = isTeam ? 24 : Math.max(25, ...timeline.map((t) => t.tasksCompleted));

  return (
    <div className="w-full overflow-x-auto">
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="h-auto w-full min-w-[320px]"
        role="img"
        aria-label={isTeam ? 'Team approval time vs retrospective sentiment' : 'Monthly tasks vs working-day pace'}
      >
        <defs>
          <pattern id="leaveHatch" width="8" height="8" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
            <line x1="0" y1="0" x2="0" y2="8" stroke="var(--color-primary)" strokeWidth="2.5" strokeOpacity="0.45" />
          </pattern>
        </defs>

        {/* Horizontal gridlines */}
        {[0, 0.5, 1].map((frac) => {
          const y = padT + plotH * (1 - frac);
          const labelVal = Math.round(maxVal * frac);
          return (
            <g key={frac}>
              <line x1={padL} y1={y} x2={width - padR} y2={y} stroke="var(--color-base-300)" strokeDasharray="3 3" />
              <text x={padL - 10} y={y + 4} textAnchor="end" fontSize="13" fontFamily="Space Grotesk, sans-serif" fill="var(--color-neutral)">
                {labelVal}
                {isTeam ? 'h' : ''}
              </text>
            </g>
          );
        })}

        {/* Bars & Hatched Leave Overlay */}
        {timeline.map((pt, idx) => {
          const barW = Math.min(62, stepX * 0.48);
          const cx = padL + stepX * idx + stepX / 2;
          const x = cx - barW / 2;
          const metricVal = isTeam ? pt.approvalHours ?? 0 : pt.tasksCompleted;
          const barH = (metricVal / maxVal) * plotH;
          const y = padT + plotH - barH;
          const hasLeave = !isTeam && pt.monthIndex === 9 && octoberLeaveDays > 0;

          return (
            <g key={pt.month}>
              {hasLeave && (
                <rect
                  x={x - 6}
                  y={padT}
                  width={barW + 12}
                  height={plotH}
                  rx="6"
                  fill="url(#leaveHatch)"
                />
              )}
              <rect
                x={x}
                y={y}
                width={barW}
                height={Math.max(2, barH)}
                rx="6"
                fill={
                  pt.milestone
                    ? 'var(--color-primary)'
                    : isTeam
                      ? 'var(--color-neutral)'
                      : 'var(--color-secondary)'
                }
              />
              <text
                x={cx}
                y={y - 6}
                textAnchor="middle"
                fontSize="11"
                fontWeight="600"
                fontFamily="Space Grotesk, sans-serif"
                fill="var(--color-base-content)"
              >
                {isTeam ? `${metricVal}h` : `${metricVal}`}
              </text>
              <text
                x={cx}
                y={height - 10}
                textAnchor="middle"
                fontSize="11"
                fontFamily="Space Grotesk, sans-serif"
                fill="var(--color-base-content)"
              >
                {pt.month}
              </text>
              {!isTeam && pt.effectiveRate !== null && (
                <text
                  x={cx}
                  y={padT + 12}
                  textAnchor="middle"
                  fontSize="10"
                  fontFamily="Space Grotesk, sans-serif"
                  fill="var(--color-accent)"
                >
                  {pt.effectiveRate.toFixed(1)}/d
                </text>
              )}
              {isTeam && typeof pt.sentimentScore === 'number' && (
                <text
                  x={cx}
                  y={padT + 12}
                  textAnchor="middle"
                  fontSize="10"
                  fontFamily="Space Grotesk, sans-serif"
                  fill="var(--color-primary)"
                >
                  retro +{Math.round(pt.sentimentScore * 100)}%
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

/**
 * Bklit-adapted Ring Chart (bklit-ring-chart) for quantitative finding cells.
 */
export function FindingRingChart({
  valueLabel,
  subLabel,
  ratio,
}: {
  valueLabel: string;
  subLabel: string;
  ratio: number;
}) {
  const clamped = Math.max(0.08, Math.min(1, ratio));
  const r = 31;
  const circ = 2 * Math.PI * r;
  const dash = circ * clamped;

  return (
    <div className="flex items-center gap-3.5">
      <svg width="76" height="76" viewBox="0 0 76 76" className="shrink-0" aria-hidden="true">
        <circle cx="38" cy="38" r={r} fill="none" stroke="var(--color-base-300)" strokeWidth="6" />
        <circle
          cx="38"
          cy="38"
          r={r}
          fill="none"
          stroke="var(--color-primary)"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray={`${dash} ${circ}`}
          transform="rotate(-90 38 38)"
        />
      </svg>
      <div>
        <div className="font-mono text-lg font-semibold tabular-nums text-[var(--color-base-content)]">
          {valueLabel}
        </div>
        <div className="font-mono text-xs text-[var(--color-secondary)]">{subLabel}</div>
      </div>
    </div>
  );
}

/**
 * Bklit-adapted Notched Gauge Chart (bklit-gauge-chart) for Next-Year Plan measures.
 */
export function PlanNotchGauge({ pct }: { pct: number }) {
  const total = 12;
  const filled = Math.round((Math.max(0, Math.min(100, pct)) / 100) * total);
  return (
    <div className="flex items-center gap-2" aria-label={`Plan readiness ${pct}%`}>
      <div className="flex gap-1">
        {Array.from({ length: total }).map((_, idx) => (
          <span
            key={idx}
            className={`h-4 w-2 rounded-xs ${
              idx < filled ? 'bg-[var(--color-primary)]' : 'bg-[var(--color-base-300)]'
            }`}
          />
        ))}
      </div>
      <span className="font-mono text-xs font-medium tabular-nums text-[var(--color-neutral)]">{pct}%</span>
    </div>
  );
}
