import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { Eye, EyeOff, Lock, RotateCcw, ShieldCheck, Sparkles } from 'lucide-react';
import type { ShareableStory, StorySection } from '../../types/review';

gsap.registerPlugin(useGSAP);

export interface PrivacyRedactionVaultStageProps {
  /** Full shareable story payload from the review workspace */
  story?: ShareableStory;
  /** Optional direct sections override for standalone/storybook usage */
  sections?: StorySection[];
  /** Optional redacted items override */
  redactedItems?: { label: string; reason: string }[];
  /** Whether strict privacy redaction is currently active */
  strictPrivacyRedaction?: boolean;
  /** Callback when user toggles strict redaction mode */
  onToggleStrictRedaction?: (next: boolean) => void;
  /** Primary 10% Focal CTA callback to open the recipient inspection/export modal */
  onOpenPreviewModal?: () => void;
  /** Callback fired when a polygon shutter + dissolve sweep finishes */
  onSweepComplete?: () => void;
  /** Trigger an entrance shutter sweep automatically on mount (default: true) */
  autoSweep?: boolean;
  /** Optional explicit reduced-motion override */
  reducedMotion?: boolean;
  /** Optional className for outer stage container */
  className?: string;
  /** Optional composable header slot */
  headerSlot?: React.ReactNode;
  /** Optional composable footer slot */
  footerSlot?: React.ReactNode;
  /** Optional children rendered inside the vault body */
  children?: React.ReactNode;
}

const DISSOLVE_GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789#%&*+=';
const SHUTTER_BAND_COUNT = 5;

const DEFAULT_FALLBACK_SECTIONS: StorySection[] = [
  {
    id: 'vault-sec-public',
    heading: 'Public Milestone — November Launch',
    body: 'Shipped the v2.4 release ahead of the Nov launch window with 99.4% verification coverage across three regional teams.',
    citationLabels: ['project_log.md#L42', 'retrospective.md#L18'],
    isRedacted: false,
  },
  {
    id: 'vault-sec-private',
    heading: 'Private Reflection — October Pacing',
    body: 'Personal journal notes regarding 4 days of October leave and energy recovery during Q4 sprint handoff.',
    citationLabels: ['journal_2025.md#L114'],
    isRedacted: true,
    redactedReason: 'Personal journal source excluded by strict privacy redaction.',
  },
];

function usePrefersReducedMotion(override?: boolean): boolean {
  const [prefersReduced, setPrefersReduced] = useState<boolean>(() => {
    if (typeof override === 'boolean') return override;
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof override === 'boolean') {
      setPrefersReduced(override);
      return;
    }
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const mql = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (event: MediaQueryListEvent) => setPrefersReduced(event.matches);
    setPrefersReduced(mql.matches);
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, [override]);

  return prefersReduced;
}

interface DualRateRedactionTextProps {
  text: string;
  isRedacted: boolean;
  sweepKey: number;
  reducedMotion: boolean;
}

/**
 * Dual-rate character dissolve ported from `animmaster-text-animations-07` (`src/line.ts`).
 * Leading edge (`rateA`) scrambles characters across an archival glyph pool;
 * trailing edge (`rateB`) settles into Sand ruled redaction bars when `isRedacted` is true.
 */
const DualRateRedactionText: React.FC<DualRateRedactionTextProps> = ({
  text,
  isRedacted,
  sweepKey,
  reducedMotion,
}) => {
  const [displayText, setDisplayText] = useState<string>(() =>
    isRedacted ? text.replace(/[^\s]/g, '_') : text
  );
  const [isSettled, setIsSettled] = useState<boolean>(reducedMotion || !isRedacted);
  const rafRef = useRef<number | null>(null);
  const ratesRef = useRef<{ a: number; b: number }>({ a: 0, b: 0 });
  const tweenRef = useRef<gsap.core.Timeline | null>(null);

  useEffect(() => {
    if (tweenRef.current) {
      tweenRef.current.kill();
      tweenRef.current = null;
    }
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }

    if (!isRedacted) {
      setDisplayText(text);
      setIsSettled(true);
      return;
    }

    if (reducedMotion) {
      setDisplayText(text.replace(/[^\s]/g, '_'));
      setIsSettled(true);
      return;
    }

    setIsSettled(false);
    ratesRef.current = { a: 0, b: 0 };

    const totalLen = Math.max(text.length, 1);

    const renderFrame = () => {
      const { a, b } = ratesRef.current;
      const leadIdx = Math.round(a * totalLen);
      const trailIdx = Math.round(b * totalLen);

      let out = '';
      for (let i = 0; i < totalLen; i++) {
        const ch = text[i];
        if (ch === ' ' || ch === '\n') {
          out += ch;
        } else if (i < trailIdx) {
          out += '_';
        } else if (i < leadIdx) {
          out += DISSOLVE_GLYPHS.charAt(Math.floor(Math.random() * DISSOLVE_GLYPHS.length));
        } else {
          out += ch;
        }
      }
      setDisplayText(out);

      if (b < 1) {
        rafRef.current = requestAnimationFrame(renderFrame);
      } else {
        setDisplayText(text.replace(/[^\s]/g, '_'));
        setIsSettled(true);
      }
    };

    rafRef.current = requestAnimationFrame(renderFrame);

    const tl = gsap.timeline();
    tl.to(ratesRef.current, {
      a: 1,
      duration: 0.85,
      ease: 'expo.out',
    }, 0);
    tl.to(ratesRef.current, {
      b: 1,
      duration: 0.95,
      ease: 'expo.inOut',
      onComplete: () => {
        setDisplayText(text.replace(/[^\s]/g, '_'));
        setIsSettled(true);
      },
    }, 0.35);

    tweenRef.current = tl;

    return () => {
      if (tweenRef.current) {
        tweenRef.current.kill();
        tweenRef.current = null;
      }
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [text, isRedacted, sweepKey, reducedMotion]);

  if (!isRedacted) {
    return <p className="text-sm sm:text-base leading-relaxed text-[var(--color-neutral-content,#FAF2EB)]">{text}</p>;
  }

  return (
    <div className="space-y-2">
      <p
        aria-label="Redacted private passage"
        className={`font-mono text-xs sm:text-sm leading-relaxed tracking-wider break-words transition-colors duration-300 ${
          isSettled
            ? 'text-[var(--color-base-300,#D1C3B8)]/75 bg-[var(--color-base-200,#E6DAD1)]/10 px-3 py-2 rounded-[var(--radius-field,0.5rem)] border border-[var(--color-base-300,#D1C3B8)]/20 select-none'
            : 'text-[var(--color-base-200,#E6DAD1)]'
        }`}
      >
        {displayText}
      </p>
    </div>
  );
};

/**
 * PrivacyRedactionVaultStage
 *
 * Ported from `animmaster-hero-animations-13` (polygon shutter wipe & staggered horizontal strip reveal)
 * fused with `animmaster-text-animations-07` (dual-rate character dissolve into Sand ruled bars).
 * Styled as a reverse-out Warm Charcoal (`--color-neutral: #332F2B`) archival vault chamber.
 */
export const PrivacyRedactionVaultStage: React.FC<PrivacyRedactionVaultStageProps> = ({
  story,
  sections: sectionsProp,
  redactedItems: redactedItemsProp,
  strictPrivacyRedaction = true,
  onToggleStrictRedaction,
  onOpenPreviewModal,
  onSweepComplete,
  autoSweep = true,
  reducedMotion: reducedMotionOverride,
  className = '',
  headerSlot,
  footerSlot,
  children,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const shutterOverlayRef = useRef<HTMLDivElement>(null);
  const headingId = useId();
  const prefersReducedMotion = usePrefersReducedMotion(reducedMotionOverride);

  const [sweepKey, setSweepKey] = useState<number>(autoSweep ? 1 : 0);
  const [isSweeping, setIsSweeping] = useState<boolean>(false);

  const resolvedSections = useMemo<StorySection[]>(() => {
    if (sectionsProp && sectionsProp.length > 0) return sectionsProp;
    if (story?.sections && story.sections.length > 0) return story.sections;
    return DEFAULT_FALLBACK_SECTIONS;
  }, [sectionsProp, story?.sections]);

  const resolvedRedactedItems = useMemo(() => {
    if (redactedItemsProp) return redactedItemsProp;
    return story?.redactedItems ?? [];
  }, [redactedItemsProp, story?.redactedItems]);

  const redactedCount = useMemo(
    () => resolvedSections.filter((s) => s.isRedacted).length,
    [resolvedSections]
  );
  const publicCount = resolvedSections.length - redactedCount;

  const triggerShutterSweep = useCallback(() => {
    setSweepKey((k) => k + 1);
  }, []);

  useGSAP(
    () => {
      const root = containerRef.current;
      if (!root) return;

      const shutterBands = root.querySelectorAll<HTMLElement>('[data-vault-shutter-band]');
      const headlineLines = root.querySelectorAll<HTMLElement>('[data-vault-headline-line]');
      const cards = root.querySelectorAll<HTMLElement>('[data-vault-section-card]');

      if (prefersReducedMotion || sweepKey === 0) {
        gsap.set(shutterBands, {
          clipPath: 'polygon(0% 0%, 100% 0%, 100% 0%, 0% 0%)',
          autoAlpha: 0,
        });
        gsap.set(headlineLines, {
          yPercent: 0,
          clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)',
          autoAlpha: 1,
        });
        gsap.set(cards, {
          y: 0,
          autoAlpha: 1,
        });
        setIsSweeping(false);
        return;
      }

      setIsSweeping(true);

      const tl = gsap.timeline({
        onComplete: () => {
          setIsSweeping(false);
          onSweepComplete?.();
        },
      });

      // Reset shutter bands to full coverage before sweeping open (animmaster-hero-animations-13)
      tl.set(shutterBands, {
        clipPath: 'polygon(0% 100%, 100% 100%, 100% 0%, 0% 0%)',
        autoAlpha: 1,
      });
      tl.set(headlineLines, {
        yPercent: 100,
        clipPath: 'polygon(0% 0%, 100% 0%, 100% 0%, 0% 0%)',
        autoAlpha: 0,
      });
      tl.set(cards, {
        y: 18,
        autoAlpha: 0,
      });

      // Staggered horizontal polygon shutter wipe
      tl.to(shutterBands, {
        clipPath: 'polygon(0% 0%, 100% 0%, 100% 0%, 0% 0%)',
        duration: 1.05,
        ease: 'power4.inOut',
        stagger: {
          amount: 0.42,
          from: 'start',
        },
      });
      tl.set(shutterBands, { autoAlpha: 0 });

      // Headline polygon reveal synchronized with shutter parting
      tl.to(
        headlineLines,
        {
          yPercent: 0,
          clipPath: 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)',
          autoAlpha: 1,
          duration: 0.9,
          ease: 'power4.inOut',
          stagger: 0.1,
        },
        0.22
      );

      // Section cards settle into the archival chamber
      tl.to(
        cards,
        {
          y: 0,
          autoAlpha: 1,
          duration: 0.65,
          ease: 'power3.out',
          stagger: 0.08,
        },
        0.45
      );
    },
    { scope: containerRef, dependencies: [sweepKey, prefersReducedMotion] }
  );

  const storyTitle = story?.title ?? '2025 ALMANAK — Shareable Recipient Edition';
  const storySubtitle =
    story?.subtitle ??
    'Verified public milestones remain razor-sharp while private passages and private-derived figures are stripped before export.';

  return (
    <section
      ref={containerRef}
      aria-labelledby={headingId}
      data-testid="privacy-redaction-vault-stage"
      className={`relative overflow-hidden rounded-[var(--radius-box,0.875rem)] bg-[var(--color-neutral,#332F2B)] text-[var(--color-neutral-content,#FAF2EB)] border border-[var(--color-base-300,#D1C3B8)]/20 shadow-xl ${className}`}
    >
      {/* Polygon Shutter Wipe Overlay (animmaster-hero-animations-13) */}
      <div
        ref={shutterOverlayRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20 flex flex-col"
      >
        {Array.from({ length: SHUTTER_BAND_COUNT }).map((_, index) => (
          <div
            key={index}
            data-vault-shutter-band
            className="flex-1 w-full border-b border-[var(--color-base-300,#D1C3B8)]/15 last:border-b-0"
            style={{
              backgroundColor:
                index % 2 === 0
                  ? 'var(--color-neutral, #332F2B)'
                  : '#272420',
              opacity: 0,
            }}
          />
        ))}
      </div>

      {/* Subtle archival ruled grid backdrop */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            'linear-gradient(to right, var(--color-base-200, #E6DAD1) 1px, transparent 1px), linear-gradient(to bottom, var(--color-base-200, #E6DAD1) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />

      <div className="relative z-10 p-6 sm:p-10 lg:p-14 space-y-10">
        {headerSlot}

        {/* Split-Screen Asymmetry Hero Header (r-vault-shutter-hero) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          <div className="lg:col-span-8 space-y-5">
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-[var(--radius-selector,0.5rem)] text-xs font-mono uppercase tracking-widest bg-[var(--color-base-200,#E6DAD1)]/12 text-[var(--color-base-200,#E6DAD1)] border border-[var(--color-base-300,#D1C3B8)]/25">
                <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                Act III · Privacy-Safe Story Vault
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-[var(--radius-selector,0.5rem)] text-xs font-mono bg-[var(--color-success,#227A51)]/20 text-[var(--color-success-content,#EBFAF3)] border border-[var(--color-success,#227A51)]/40">
                <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                {publicCount} Public · {redactedCount} Redacted
              </span>
            </div>

            <h1
              id={headingId}
              className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight leading-[1.12] text-[var(--color-neutral-content,#FAF2EB)]"
            >
              <span data-vault-headline-line className="block">
                {storyTitle}
              </span>
            </h1>

            <p
              data-vault-headline-line
              className="max-w-2xl text-base sm:text-lg leading-relaxed text-[var(--color-base-200,#E6DAD1)]/85"
            >
              {storySubtitle}
            </p>
          </div>

          {/* Right Column: Primary 10% Focal CTA + Shutter Controls */}
          <div className="lg:col-span-4 flex flex-col gap-4 lg:items-end lg:text-right">
            {onOpenPreviewModal && (
              <button
                type="button"
                onClick={onOpenPreviewModal}
                className="w-full lg:w-auto min-h-[48px] inline-flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-[var(--radius-field,0.5rem)] font-medium text-sm sm:text-base bg-[var(--color-primary,#258185)] text-[var(--color-primary-content,#FFFFFF)] hover:brightness-110 active:scale-[0.99] transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary,#258185)] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-neutral,#332F2B)] shadow-lg"
              >
                <Sparkles className="w-4 h-4" aria-hidden="true" />
                Inspect Recipient Copy &amp; Export
              </button>
            )}

            <div className="flex flex-wrap items-center gap-2.5 w-full lg:justify-end">
              {onToggleStrictRedaction && (
                <button
                  type="button"
                  aria-pressed={strictPrivacyRedaction}
                  onClick={() => onToggleStrictRedaction(!strictPrivacyRedaction)}
                  className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-[var(--radius-field,0.5rem)] text-xs sm:text-sm font-mono border border-[var(--color-base-300,#D1C3B8)]/30 bg-[var(--color-base-200,#E6DAD1)]/10 text-[var(--color-neutral-content,#FAF2EB)] hover:bg-[var(--color-base-200,#E6DAD1)]/18 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary,#258185)]"
                >
                  {strictPrivacyRedaction ? (
                    <EyeOff className="w-3.5 h-3.5 text-[var(--color-warning-content,#FAF4EB)]" aria-hidden="true" />
                  ) : (
                    <Eye className="w-3.5 h-3.5 text-[var(--color-success-content,#EBFAF3)]" aria-hidden="true" />
                  )}
                  Strict Redaction: {strictPrivacyRedaction ? 'ON' : 'OFF'}
                </button>
              )}

              <button
                type="button"
                onClick={triggerShutterSweep}
                disabled={isSweeping}
                aria-label="Replay polygon shutter redaction sweep"
                className="min-h-[44px] inline-flex items-center gap-2 px-4 py-2 rounded-[var(--radius-field,0.5rem)] text-xs sm:text-sm font-mono border border-[var(--color-base-300,#D1C3B8)]/25 bg-transparent text-[var(--color-base-200,#E6DAD1)] hover:bg-[var(--color-base-200,#E6DAD1)]/10 disabled:opacity-50 transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary,#258185)]"
              >
                <RotateCcw className={`w-3.5 h-3.5 ${isSweeping ? 'animate-spin' : ''}`} aria-hidden="true" />
                {isSweeping ? 'Sweeping Vault…' : 'Replay Shutter'}
              </button>
            </div>
          </div>
        </div>

        {/* Empty Reason Banner (if workspace has no shareable story yet) */}
        {story?.emptyReason ? (
          <div
            role="status"
            data-vault-section-card
            className="rounded-[var(--radius-box,0.875rem)] border border-[var(--color-warning,#8A5E13)]/40 bg-[var(--color-warning,#8A5E13)]/15 p-5 text-sm text-[var(--color-warning-content,#FAF4EB)]"
          >
            {story.emptyReason}
          </div>
        ) : (
          /* Vault Story Sections with Dual-Rate Redaction Dissolve */
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {resolvedSections.map((section) => (
              <article
                key={section.id}
                data-vault-section-card
                className={`rounded-[var(--radius-box,0.875rem)] p-6 border transition-colors ${
                  section.isRedacted
                    ? 'bg-[#2A2623] border-[var(--color-base-300,#D1C3B8)]/20'
                    : 'bg-[var(--color-base-200,#E6DAD1)]/[0.07] border-[var(--color-base-200,#E6DAD1)]/25'
                }`}
              >
                <div className="flex items-start justify-between gap-3 mb-3">
                  <h2 className="text-base sm:text-lg font-medium text-[var(--color-neutral-content,#FAF2EB)]">
                    {section.heading}
                  </h2>
                  <span
                    className={`shrink-0 px-2.5 py-0.5 rounded-[var(--radius-selector,0.5rem)] text-[11px] font-mono uppercase tracking-wider ${
                      section.isRedacted
                        ? 'bg-[var(--color-warning,#8A5E13)]/25 text-[var(--color-warning-content,#FAF4EB)] border border-[var(--color-warning,#8A5E13)]/40'
                        : 'bg-[var(--color-success,#227A51)]/25 text-[var(--color-success-content,#EBFAF3)] border border-[var(--color-success,#227A51)]/40'
                    }`}
                  >
                    {section.isRedacted ? 'Redacted' : 'Public'}
                  </span>
                </div>

                <DualRateRedactionText
                  text={section.body}
                  isRedacted={section.isRedacted}
                  sweepKey={sweepKey}
                  reducedMotion={prefersReducedMotion}
                />

                {section.isRedacted && section.redactedReason && (
                  <p className="mt-3 text-xs font-mono text-[var(--color-base-300,#D1C3B8)]/80">
                    Reason: {section.redactedReason}
                  </p>
                )}

                {!section.isRedacted && section.citationLabels.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {section.citationLabels.map((label) => (
                      <span
                        key={label}
                        className="inline-flex items-center px-2.5 py-0.5 rounded-[var(--radius-selector,0.5rem)] text-[11px] font-mono bg-[var(--color-accent,#365D8F)]/30 text-[var(--color-accent-content,#EBF9FA)] border border-[var(--color-accent,#365D8F)]/45"
                      >
                        {label}
                      </span>
                    ))}
                  </div>
                )}
              </article>
            ))}
          </div>
        )}

        {/* Redacted Items Audit Ledger */}
        {resolvedRedactedItems.length > 0 && (
          <div
            data-vault-section-card
            className="rounded-[var(--radius-box,0.875rem)] border border-[var(--color-base-300,#D1C3B8)]/20 bg-[#272420] p-5"
          >
            <h3 className="text-xs font-mono uppercase tracking-widest text-[var(--color-base-300,#D1C3B8)] mb-3">
              Redacted Items Audit ({resolvedRedactedItems.length})
            </h3>
            <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {resolvedRedactedItems.map((item, idx) => (
                <li
                  key={`${item.label}-${idx}`}
                  className="flex items-start justify-between gap-3 text-xs sm:text-sm px-3 py-2 rounded-[var(--radius-field,0.5rem)] bg-[var(--color-base-200,#E6DAD1)]/[0.05] border border-[var(--color-base-300,#D1C3B8)]/15"
                >
                  <span className="font-mono text-[var(--color-neutral-content,#FAF2EB)]">{item.label}</span>
                  <span className="text-[var(--color-base-300,#D1C3B8)]/80 text-right">{item.reason}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {children}
        {footerSlot}
      </div>
    </section>
  );
};

export default PrivacyRedactionVaultStage;
