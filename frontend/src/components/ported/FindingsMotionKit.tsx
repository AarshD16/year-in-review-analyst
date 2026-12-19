import React, { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ChevronDown, Check, Sparkles } from 'lucide-react';

gsap.registerPlugin(useGSAP);

export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduced(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReduced(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);
  return reduced;
}

/**
 * Port of animmaster-text-animations-17:
 * Masked editorial line-rise reveal using GSAP power4.out and prefers-reduced-motion parity.
 */
export function MaskedEditorialLineRise({
  lines,
  className = '',
}: {
  lines: string[];
  className?: string;
}) {
  const scopeRef = useRef<HTMLHeadingElement | null>(null);
  const reduced = usePrefersReducedMotion();

  useGSAP(
    () => {
      if (reduced || !scopeRef.current) return;
      const targets = scopeRef.current.querySelectorAll('.yira-line-inner');
      gsap.fromTo(
        targets,
        { yPercent: 105, opacity: 0 },
        {
          yPercent: 0,
          opacity: 1,
          duration: 0.65,
          stagger: 0.09,
          ease: 'power4.out',
          clearProps: 'transform',
        }
      );
    },
    { scope: scopeRef, dependencies: [lines.join('|'), reduced] }
  );

  return (
    <h1 ref={scopeRef} className={className}>
      {lines.map((line, idx) => (
        <span key={idx} className="block overflow-hidden">
          <span className="yira-line-inner block">{line}</span>
        </span>
      ))}
    </h1>
  );
}

/**
 * Port/adaptation of rb-text-type:
 * Zero-CLS live audit prompt ticker with fixed-height grid stack and smooth cross-fade.
 */
export function LiveAuditTicker({ prompts }: { prompts: string[] }) {
  const [index, setIndex] = useState(0);
  const [chars, setChars] = useState(prompts[0]?.length ?? 0);
  const [fading, setFading] = useState(false);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    if (reduced || prompts.length === 0) {
      setChars(prompts[0]?.length ?? 0);
      setFading(false);
      return;
    }
    const current = prompts[index] || '';
    if (chars < current.length) {
      const t = window.setTimeout(() => setChars((c) => c + 1), 28);
      return () => window.clearTimeout(t);
    }
    const fadeStart = window.setTimeout(() => setFading(true), 2400);
    const hold = window.setTimeout(() => {
      setIndex((i) => (i + 1) % prompts.length);
      setChars(0);
      setFading(false);
    }, 2620);
    return () => {
      window.clearTimeout(fadeStart);
      window.clearTimeout(hold);
    };
  }, [chars, index, prompts, reduced]);

  const longestPrompt = prompts.reduce((a, b) => (a.length >= b.length ? a : b), '');
  const text = (prompts[index] || '').slice(0, reduced ? undefined : chars);

  return (
    <div
      className="flex w-full max-w-2xl min-h-[4.25rem] sm:min-h-[3.5rem] items-center gap-3 overflow-hidden rounded-[var(--radius-field)] border border-[var(--color-accent)]/35 bg-[var(--color-base-200)]/80 px-4 py-3 font-mono text-xs sm:text-sm text-[var(--color-base-content)]"
      aria-live="polite"
    >
      <span className="inline-block h-2.5 w-2.5 shrink-0 rounded-full bg-[var(--color-accent)]" aria-hidden="true" />
      <span className="shrink-0 font-semibold uppercase tracking-wider text-[var(--color-accent)]">
        Audit Query
      </span>
      <div className="grid min-w-0 flex-1 items-center">
        <span aria-hidden="true" className="invisible col-start-1 row-start-1 select-none leading-snug">
          {longestPrompt}
        </span>
        <span
          className={`col-start-1 row-start-1 leading-snug text-[var(--color-base-content)] transition-opacity duration-200 ${
            fading ? 'opacity-0' : 'opacity-100'
          }`}
        >
          {text}
          {!reduced && (
            <span className="ml-0.5 inline-block h-4 w-[2px] animate-pulse bg-[var(--color-primary)] align-middle" />
          )}
        </span>
      </div>
    </div>
  );
}

/**
 * Port/adaptation of rb-text-loop:
 * Editorial provenance ribbon announcing live revision propagation.
 */
export function ProvenanceRibbon({ items }: { items: string[] }) {
  const reduced = usePrefersReducedMotion();
  return (
    <div className="overflow-hidden border-y border-[var(--color-base-300)] bg-[var(--color-base-200)]/60 py-2">
      <div
        className={`flex gap-8 whitespace-nowrap font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--color-secondary)] ${
          reduced ? 'flex-wrap px-4' : 'animate-[marquee_28s_linear_infinite] hover:[animation-play-state:paused]'
        }`}
      >
        {(reduced ? items : [...items, ...items]).map((item, i) => (
          <span key={i} className="inline-flex items-center gap-3">
            <span className="h-1.5 w-1.5 rounded-full bg-[var(--color-primary)]" aria-hidden="true" />
            {item}
          </span>
        ))}
      </div>
    </div>
  );
}

/**
 * Port/adaptation of rb-refine-frame:
 * State-aware finding frame pulsing refining -> complete when upstream revisions propagate.
 */
export function RefineFrame({
  state,
  label,
  children,
  className = '',
}: {
  state: 'active' | 'revised' | 'dismissed' | 'refining';
  label?: string;
  children: React.ReactNode;
  className?: string;
}) {
  const isRefining = state === 'refining';
  return (
    <div
      aria-busy={isRefining}
      className={`relative rounded-[var(--radius-box)] border transition-all duration-300 ${
        state === 'dismissed'
          ? 'border-[var(--color-base-300)] bg-[var(--color-base-200)]/45 opacity-65'
          : state === 'revised'
            ? 'border-[var(--color-primary)]/55 bg-[var(--color-base-100)] shadow-sm'
            : 'border-[var(--color-base-300)] bg-[var(--color-base-100)]'
      } ${className}`}
    >
      {label && (
        <div className="mb-3 flex items-center justify-between gap-2 border-b border-[var(--color-base-300)]/80 pb-2">
          <span className="font-mono text-[11px] uppercase tracking-[0.12em] text-[var(--color-secondary)]">
            {label}
          </span>
          <span
            className={`inline-flex items-center gap-1 rounded-[var(--radius-selector)] px-2 py-0.5 font-mono text-[11px] font-medium ${
              state === 'revised'
                ? 'bg-[var(--color-primary)]/12 text-[var(--color-primary)]'
                : state === 'dismissed'
                  ? 'bg-[var(--color-base-300)]/60 text-[var(--color-neutral)]'
                  : 'bg-[var(--color-secondary)]/12 text-[var(--color-secondary)]'
            }`}
          >
            {state === 'revised' && <Sparkles className="h-3 w-3" />}
            {state === 'revised' ? 'Revised' : state === 'dismissed' ? 'Dismissed' : 'Verified'}
          </span>
        </div>
      )}
      {children}
    </div>
  );
}

/**
 * Port/adaptation of rb-thought-line:
 * Causal reasoning propagation trace with collapsible step list.
 */
export function ThoughtLine({
  steps,
  version,
}: {
  steps: string[];
  version: number;
}) {
  const [expanded, setExpanded] = useState(true);
  if (steps.length === 0) return null;

  return (
    <div className="rounded-[var(--radius-box)] border border-[var(--color-base-300)] bg-[var(--color-base-200)]/65 p-4">
      <button
        type="button"
        onClick={() => setExpanded((v) => !v)}
        className="flex w-full items-center justify-between text-left"
        aria-expanded={expanded}
      >
        <div className="flex items-center gap-2.5">
          <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-[var(--color-primary)] text-[var(--color-primary-content)]">
            <Check className="h-3 w-3" />
          </span>
          <span className="font-mono text-xs font-medium uppercase tracking-wider text-[var(--color-base-content)]">
            Causal Propagation Trace · v{version}
          </span>
        </div>
        <ChevronDown
          className={`h-4 w-4 text-[var(--color-secondary)] transition-transform ${expanded ? 'rotate-180' : ''}`}
        />
      </button>
      {expanded && (
        <ol className="mt-3 space-y-1.5 border-l-2 border-[var(--color-primary)]/40 pl-3 font-mono text-xs text-[var(--color-neutral)]">
          {steps.map((s, idx) => (
            <li key={idx} className="leading-relaxed">
              {s}
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

/**
 * Port/adaptation of rb-code-slots:
 * Tactile tabular-nums adjustment slots for October leave days (0..20).
 */
export function LeaveDayCodeSlots({
  value,
  onApply,
}: {
  value: number;
  onApply: (days: number) => void;
}) {
  const [draft, setDraft] = useState(value);
  const [confirmed, setConfirmed] = useState(false);

  useEffect(() => {
    setDraft(value);
  }, [value]);

  const handleConfirm = (nextVal: number) => {
    const clamped = Math.max(0, Math.min(20, nextVal));
    setDraft(clamped);
    onApply(clamped);
    setConfirmed(true);
    window.setTimeout(() => setConfirmed(false), 1400);
  };

  const digits = String(draft).padStart(2, '0').split('');

  return (
    <div className="rounded-[var(--radius-box)] border border-[var(--color-base-300)] bg-[var(--color-base-100)] p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--color-secondary)]">
            October Leave Days (User Context)
          </p>
          <p className="text-xs text-[var(--color-neutral)]">
            Adjusts active working days without altering raw monthly totals (20 &amp; 10).
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1" aria-label={`Leave days: ${draft}`}>
            {digits.map((d, i) => (
              <span
                key={i}
                className={`inline-flex h-9 w-8 items-center justify-center rounded-[var(--radius-field)] border font-mono text-base font-semibold tabular-nums transition-colors ${
                  confirmed
                    ? 'border-[var(--color-primary)] bg-[var(--color-primary)]/12 text-[var(--color-primary)]'
                    : 'border-[var(--color-base-300)] bg-[var(--color-base-200)] text-[var(--color-base-content)]'
                }`}
              >
                {d}
              </span>
            ))}
          </div>
          <button
            type="button"
            onClick={() => handleConfirm(10)}
            className="rounded-[var(--radius-field)] bg-[var(--color-primary)] px-3 py-2 text-xs font-medium text-[var(--color-primary-content)] hover:opacity-95"
          >
            Apply 10 Days
          </button>
          {draft > 0 && (
            <button
              type="button"
              onClick={() => handleConfirm(0)}
              className="rounded-[var(--radius-field)] border border-[var(--color-base-300)] px-2.5 py-2 text-xs text-[var(--color-neutral)] hover:bg-[var(--color-base-200)]"
            >
              Reset
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * Port/adaptation of rb-counter:
 * Tabular-nums animated numeric readout.
 */
export function TabularCounter({
  value,
  suffix = '',
}: {
  value: number;
  suffix?: string;
}) {
  const [display, setDisplay] = useState(value);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    if (reduced) {
      setDisplay(value);
      return;
    }
    const start = display;
    const diff = value - start;
    if (Math.abs(diff) < 0.001) return;
    let raf = 0;
    const t0 = performance.now();
    const step = (now: number) => {
      const p = Math.min(1, (now - t0) / 380);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplay(Number((start + diff * eased).toFixed(1)));
      if (p < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value, reduced]);

  return (
    <span className="font-mono tabular-nums">
      {display.toFixed(1)}
      {suffix}
    </span>
  );
}

/**
 * Port/adaptation of vui-gooey-text-reveal:
 * Subtle wet-ink settle when revised text updates.
 */
export function GooeySettleText({ text, className = '' }: { text: string; className?: string }) {
  const [settling, setSettling] = useState(false);
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    if (reduced) return;
    setSettling(true);
    const t = window.setTimeout(() => setSettling(false), 320);
    return () => window.clearTimeout(t);
  }, [text, reduced]);

  return (
    <p
      className={`transition-all duration-300 ${
        settling && !reduced ? 'opacity-70 blur-[0.8px]' : 'opacity-100 blur-0'
      } ${className}`}
    >
      {text}
    </p>
  );
}

/**
 * Port/adaptation of vui-faq-accordion:
 * Expandable traceable citations & conflicting evidence drawer.
 */
export function CitationAccordion({
  title,
  count,
  children,
}: {
  title: string;
  count: number;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  return (
    <div className="mt-4 border-t border-[var(--color-base-300)]/80 pt-3">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        className="flex w-full items-center justify-between text-left font-mono text-xs text-[var(--color-accent)] hover:underline"
      >
        <span>
          {title} ({count})
        </span>
        <ChevronDown className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && <div className="mt-3 space-y-2">{children}</div>}
    </div>
  );
}

/**
 * Port of uiverse-grumpy-turtle-41 + rb-stepper:
 * Tactile dot-pulse synthesis indicator + 3-step ingestion/deduplication stepper.
 */
export function SynthesisStepperLoader({
  activeStep,
  isLoading,
}: {
  activeStep: number;
  isLoading: boolean;
}) {
  const steps = ['1. Parse Records', '2. Deduplicate & Scope', '3. Verify Coverage'];
  return (
    <div className="rounded-[var(--radius-box)] border border-[var(--color-base-300)] bg-[var(--color-base-200)]/60 p-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          {isLoading ? (
            <span className="inline-flex items-center gap-1" aria-label="Synthesizing records">
              <span className="h-2 w-2 animate-bounce rounded-full bg-[var(--color-primary)] [animation-delay:-0.2s]" />
              <span className="h-2 w-2 animate-bounce rounded-full bg-[var(--color-secondary)] [animation-delay:-0.1s]" />
              <span className="h-2 w-2 animate-bounce rounded-full bg-[var(--color-accent)]" />
            </span>
          ) : (
            <span className="inline-block h-2.5 w-2.5 rounded-full bg-[var(--color-success)]" aria-hidden="true" />
          )}
          <span className="font-mono text-xs uppercase tracking-wider text-[var(--color-base-content)]">
            {isLoading ? 'Synthesizing annual records…' : 'Ledger Verified & Ready'}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {steps.map((label, idx) => {
            const done = idx < activeStep || !isLoading;
            const current = isLoading && idx === activeStep;
            return (
              <span
                key={label}
                className={`rounded-[var(--radius-selector)] px-2.5 py-1 font-mono text-[11px] ${
                  current
                    ? 'bg-[var(--color-primary)] text-[var(--color-primary-content)]'
                    : done
                      ? 'bg-[var(--color-secondary)]/15 text-[var(--color-secondary)]'
                      : 'bg-[var(--color-base-300)]/50 text-[var(--color-neutral)]'
                }`}
              >
                {label}
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
}
