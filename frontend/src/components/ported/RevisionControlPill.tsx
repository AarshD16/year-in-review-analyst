import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { RotateCcw, SlidersHorizontal } from 'lucide-react';

gsap.registerPlugin(useGSAP);

export interface RevisionControlItem {
  id: string;
  label: string;
  meta?: string;
  active?: boolean;
  disabled?: boolean;
  href?: string;
  onSelect?: (id: string) => void;
}

export interface RevisionControlFooterAction {
  id: string;
  label: string;
  href?: string;
  onClick?: () => void;
}

export interface RevisionControlPillProps {
  /** Controlled open state. */
  isOpen?: boolean;
  /** Uncontrolled initial open state. */
  defaultOpen?: boolean;
  /** Callback fired whenever open state changes. */
  onOpenChange?: (open: boolean) => void;
  /** Label shown on the collapsed pill button. */
  closedLabel?: string;
  /** Label shown on the expanded close button. */
  openLabel?: string;
  /** Eyebrow / card title inside the expanded panel. */
  title?: string;
  /** Subtitle / context note inside the expanded panel. */
  subtitle?: string;
  /** Primary interactive revision/scenario items (3D flip cascade). */
  items?: RevisionControlItem[];
  /** Optional leave-day normalization value for timeline fusion. */
  leaveDays?: number;
  /** Callback when leave-day normalization changes. */
  onLeaveDaysChange?: (days: number) => void;
  /** Min/max bounds for leave-day control. */
  leaveDayRange?: [number, number];
  /** Secondary footer links/actions (2-column slide-up cascade). */
  footerActions?: RevisionControlFooterAction[];
  /** Custom slot rendered inside the expanded body below/instead of items. */
  children?: React.ReactNode;
  /** Positioning mode: 'absolute' anchors inside a relative timeline card; 'fixed' anchors to viewport. */
  positioning?: 'absolute' | 'fixed' | 'relative';
  /** Desktop expanded panel width in px (clamped automatically on narrow viewports). */
  panelWidth?: number;
  /** Desktop expanded panel height in px (clamped automatically on short viewports). */
  panelHeight?: number;
  /** Optional className for the outer wrapper. */
  className?: string;
  /** Optional className for the expanding panel. */
  panelClassName?: string;
  /** Optional className for the toggle button. */
  buttonClassName?: string;
}

const DEFAULT_ITEMS: RevisionControlItem[] = [
  {
    id: 'baseline-raw',
    label: 'Raw Ledger',
    meta: '20/mo -> 10/mo',
    active: true,
  },
  {
    id: 'leave-adjusted',
    label: 'Leave-Adjusted',
    meta: '1.0/day normalized',
  },
  {
    id: 'sept-oct-delta',
    label: 'Sept vs Oct',
    meta: 'Output rate delta',
  },
  {
    id: 'sentiment-zero',
    label: 'Zero-Baseline',
    meta: 'Divergence overlay',
  },
];

const DEFAULT_FOOTER_ACTIONS: RevisionControlFooterAction[] = [
  { id: 'reset-baseline', label: 'Reset Baseline' },
  { id: 'export-snapshot', label: 'Export Snapshot' },
];

/**
 * Port of `animmaster-navigation-menus-02` adapted as a blooming corner
 * Revision & Leave-Day Control Card for the Evidence Timeline fusion.
 *
 * Preserves the single-timeline play/reverse bloom physics, stacked 200%
 * Menu/Close button slider with 3D rolling hover ticker, 3D rotateX link
 * cascade, and staggered footer reveal while adhering to `docs/design/THEME.css`
 * and full React Strict Mode / reduced-motion / keyboard safety.
 */
export const RevisionControlPill: React.FC<RevisionControlPillProps> = ({
  isOpen: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  closedLabel = 'Revisions',
  openLabel = 'Close',
  title = 'Revision & Leave-Day Controls',
  subtitle = 'Timeline normalization & scenario toggles',
  items = DEFAULT_ITEMS,
  leaveDays,
  onLeaveDaysChange,
  leaveDayRange = [0, 25],
  footerActions = DEFAULT_FOOTER_ACTIONS,
  children,
  positioning = 'absolute',
  panelWidth = 420,
  panelHeight = 520,
  className = '',
  panelClassName = '',
  buttonClassName = '',
}) => {
  const isControlled = controlledOpen !== undefined;
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const isOpen = isControlled ? controlledOpen : uncontrolledOpen;

  const [isContentVisible, setIsContentVisible] = useState(defaultOpen);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return false;
    }
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  const containerRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const sliderRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLDivElement>(null);
  const toggleBtnRef = useRef<HTMLButtonElement>(null);
  const tlRef = useRef<gsap.core.Timeline | null>(null);

  const panelId = useId();
  const headingId = useId();
  const leaveSliderId = useId();

  // Subscribe to OS prefers-reduced-motion changes
  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = (event: MediaQueryListEvent) => {
      setPrefersReducedMotion(event.matches);
    };
    mq.addEventListener('change', handleChange);
    return () => {
      mq.removeEventListener('change', handleChange);
    };
  }, []);

  const setOpenState = useCallback(
    (next: boolean) => {
      if (!isControlled) {
        setUncontrolledOpen(next);
      }
      onOpenChange?.(next);
    },
    [isControlled, onOpenChange]
  );

  // Compute responsive target dimensions so the blooming card never overflows mobile
  const getTargetDimensions = useCallback(() => {
    if (typeof window === 'undefined') {
      return { width: panelWidth, height: panelHeight, offset: -16 };
    }
    const maxW = Math.max(280, window.innerWidth - 32);
    const maxH = Math.max(360, window.innerHeight - 48);
    const width = Math.min(panelWidth, maxW);
    const height = Math.min(panelHeight, maxH);
    const offset = window.innerWidth < 640 ? -8 : -16;
    return { width, height, offset };
  }, [panelWidth, panelHeight]);

  // Build single reversible GSAP timeline scoped to containerRef
  useGSAP(
    () => {
      const panel = panelRef.current;
      const slider = sliderRef.current;
      const nav = navRef.current;
      if (!panel || !slider || !nav) return;

      const primaryItems = gsap.utils.toArray<HTMLElement>('[data-rcp-item]', nav);
      const footerItems = gsap.utils.toArray<HTMLElement>('[data-rcp-footer]', nav);

      const { width, height, offset } = getTargetDimensions();

      if (prefersReducedMotion) {
        tlRef.current = null;
        gsap.set(panel, {
          width: isOpen ? width : 118,
          height: isOpen ? height : 40,
          top: isOpen ? offset : 0,
          right: isOpen ? offset : 0,
          borderRadius: isOpen ? 16 : 9999,
        });
        gsap.set(slider, { top: isOpen ? '-100%' : '0%' });
        gsap.set(primaryItems, { clearProps: 'transform,opacity' });
        gsap.set(footerItems, { clearProps: 'transform,opacity' });
        setIsContentVisible(isOpen);
        return;
      }

      const tl = gsap.timeline({
        paused: true,
        defaults: { ease: 'power3.inOut' },
        onReverseComplete: () => {
          setIsContentVisible(false);
        },
      });

      // 1. Blooming panel expand from pill to sculpted card
      tl.to(panel, {
        width,
        height,
        top: offset,
        right: offset,
        borderRadius: 18,
        duration: 0.72,
      });

      // 2. Toggle button label slider (Closed -> Close) in parallel at t=0
      tl.to(
        slider,
        {
          top: '-100%',
          duration: 0.48,
        },
        0
      );

      // 3. Reveal nav container once panel has started expanding
      tl.add(() => {
        setIsContentVisible(true);
      }, 0.18);

      // 4. Primary items 3D rotateX flip cascade
      if (primaryItems.length > 0) {
        tl.set(
          primaryItems,
          {
            opacity: 0,
            rotateX: 90,
            y: 64,
            x: -16,
            transformPerspective: 320,
            transformOrigin: 'bottom',
          },
          0
        );
        tl.to(
          primaryItems,
          {
            opacity: 1,
            rotateX: 0,
            y: 0,
            x: 0,
            duration: 0.6,
            ease: 'back.out(1.2)',
            stagger: 0.08,
          },
          0.42
        );
      }

      // 5. Footer actions slide-up reveal
      if (footerItems.length > 0) {
        tl.set(
          footerItems,
          {
            opacity: 0,
            y: 18,
          },
          0
        );
        tl.to(
          footerItems,
          {
            opacity: 1,
            y: 0,
            duration: 0.45,
            ease: 'power2.out',
            stagger: 0.08,
          },
          0.65
        );
      }

      if (isOpen) {
        tl.progress(1);
        setIsContentVisible(true);
      }

      tlRef.current = tl;

      return () => {
        tl.kill();
        tlRef.current = null;
      };
    },
    {
      scope: containerRef,
      dependencies: [
        prefersReducedMotion,
        panelWidth,
        panelHeight,
        items.length,
        footerActions.length,
      ],
    }
  );

  // Sync play/reverse when `isOpen` changes
  useEffect(() => {
    const tl = tlRef.current;
    if (prefersReducedMotion || !tl) {
      const panel = panelRef.current;
      const slider = sliderRef.current;
      if (panel && slider) {
        const { width, height, offset } = getTargetDimensions();
        gsap.set(panel, {
          width: isOpen ? width : 118,
          height: isOpen ? height : 40,
          top: isOpen ? offset : 0,
          right: isOpen ? offset : 0,
          borderRadius: isOpen ? 18 : 9999,
        });
        gsap.set(slider, { top: isOpen ? '-100%' : '0%' });
      }
      setIsContentVisible(isOpen);
      return;
    }

    if (isOpen) {
      setIsContentVisible(true);
      tl.play();
    } else {
      tl.reverse();
    }
  }, [isOpen, prefersReducedMotion, getTargetDimensions]);

  // Escape key closes the blooming card and restores focus to the toggle button
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setOpenState(false);
        toggleBtnRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen, setOpenState]);

  const positionClasses = useMemo(() => {
    if (positioning === 'fixed') return 'fixed top-6 right-6 z-50';
    if (positioning === 'relative') return 'relative z-30';
    return 'absolute top-4 right-4 z-30';
  }, [positioning]);

  const handleToggle = () => {
    setOpenState(!isOpen);
  };

  return (
    <div
      ref={containerRef}
      className={`${positionClasses} ${className}`}
      data-component="revision-control-pill"
      data-open={isOpen ? 'true' : 'false'}
    >
      {/* Scoped CSS for the 3D rolling ticker hover flip on the toggle button */}
      <style>{`
        .rcp-toggle-label {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          height: 100%;
          width: 100%;
          transform-style: preserve-3d;
          transition: transform 0.45s cubic-bezier(0.76, 0, 0.24, 1);
        }
        .rcp-toggle-label span {
          text-transform: uppercase;
          font-size: 12px;
          letter-spacing: 0.08em;
          font-weight: 600;
          line-height: 1;
          transition: transform 0.45s cubic-bezier(0.76, 0, 0.24, 1), opacity 0.45s cubic-bezier(0.76, 0, 0.24, 1);
        }
        .rcp-toggle-label span:nth-child(2) {
          position: absolute;
          transform-origin: bottom center;
          transform: rotateX(-90deg) translateY(9px);
          opacity: 0;
        }
        @media (hover: hover) {
          .rcp-toggle-btn:hover .rcp-toggle-label,
          .rcp-toggle-btn:focus-visible .rcp-toggle-label {
            transform: rotateX(90deg);
          }
          .rcp-toggle-btn:hover .rcp-toggle-label span:nth-child(1),
          .rcp-toggle-btn:focus-visible .rcp-toggle-label span:nth-child(1) {
            transform: translateY(-100%);
            opacity: 0;
          }
          .rcp-toggle-btn:hover .rcp-toggle-label span:nth-child(2),
          .rcp-toggle-btn:focus-visible .rcp-toggle-label span:nth-child(2) {
            opacity: 1;
          }
        }
        @media (prefers-reduced-motion: reduce) {
          .rcp-toggle-label,
          .rcp-toggle-label span {
            transition: none !important;
            transform: none !important;
          }
          .rcp-toggle-label span:nth-child(2) {
            display: none;
          }
        }
      `}</style>

      {/* Blooming Panel Container */}
      <div
        ref={panelRef}
        id={panelId}
        role="region"
        aria-labelledby={headingId}
        aria-hidden={!isContentVisible}
        style={{
          width: 118,
          height: 40,
          borderRadius: 9999,
          backgroundColor: 'var(--color-base-200, #E6DAD1)',
          borderColor: 'var(--color-base-300, #D1C3B8)',
          color: 'var(--color-base-content, #1C1815)',
        }}
        className={`relative overflow-hidden border shadow-lg ${panelClassName}`}
      >
        <div
          ref={navRef}
          className={`flex h-full flex-col justify-between px-6 pt-16 pb-6 transition-opacity duration-200 ${
            isContentVisible ? 'pointer-events-auto opacity-100' : 'pointer-events-none opacity-0'
          }`}
        >
          {/* Card Header */}
          <div className="mb-3 border-b pb-3" style={{ borderColor: 'var(--color-base-300, #D1C3B8)' }}>
            <div className="flex items-center gap-2">
              <SlidersHorizontal
                className="h-4 w-4 shrink-0"
                style={{ color: 'var(--color-primary, #258185)' }}
                aria-hidden="true"
              />
              <h3
                id={headingId}
                className="text-xs font-semibold tracking-wider uppercase"
                style={{ color: 'var(--color-secondary, #6B6B49)' }}
              >
                {title}
              </h3>
            </div>
            {subtitle && (
              <p
                className="mt-1 text-xs opacity-80"
                style={{ color: 'var(--color-base-content, #1C1815)' }}
              >
                {subtitle}
              </p>
            )}
          </div>

          {/* Primary Scenario / Revision Controls (3D rotateX cascade) */}
          <div className="flex flex-1 flex-col gap-2 overflow-y-auto pr-1">
            {items.map((item) => {
              const isItemActive = Boolean(item.active);
              const sharedStyle: React.CSSProperties = {
                backgroundColor: isItemActive
                  ? 'var(--color-primary, #258185)'
                  : 'var(--color-base-100, #F2EAE4)',
                color: isItemActive
                  ? 'var(--color-primary-content, #FFFFFF)'
                  : 'var(--color-base-content, #1C1815)',
                borderColor: isItemActive
                  ? 'var(--color-primary, #258185)'
                  : 'var(--color-base-300, #D1C3B8)',
                borderRadius: 'var(--shape-radius-field, 0.5rem)',
                willChange: 'transform, opacity',
              };

              return (
                <div key={item.id} style={{ perspective: 320 }} className="overflow-hidden">
                  {item.href ? (
                    <a
                      href={item.href}
                      data-rcp-item=""
                      tabIndex={isContentVisible ? 0 : -1}
                      style={sharedStyle}
                      className="flex w-full items-center justify-between border px-3.5 py-2.5 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
                    >
                      <span className="text-lg font-medium tracking-tight">{item.label}</span>
                      {item.meta && (
                        <span className="font-mono text-xs opacity-85">{item.meta}</span>
                      )}
                    </a>
                  ) : (
                    <button
                      type="button"
                      data-rcp-item=""
                      disabled={item.disabled}
                      tabIndex={isContentVisible ? 0 : -1}
                      onClick={() => item.onSelect?.(item.id)}
                      aria-pressed={isItemActive}
                      style={sharedStyle}
                      className="flex w-full cursor-pointer items-center justify-between border px-3.5 py-2.5 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2"
                    >
                      <span className="text-lg font-medium tracking-tight">{item.label}</span>
                      {item.meta && (
                        <span className="font-mono text-xs opacity-85">{item.meta}</span>
                      )}
                    </button>
                  )}
                </div>
              );
            })}

            {/* Optional Leave-Day Normalization Slider for Timeline Fusion */}
            {typeof leaveDays === 'number' && onLeaveDaysChange && (
              <div style={{ perspective: 320 }} className="mt-1 overflow-hidden">
                <div
                  data-rcp-item=""
                  className="border px-3.5 py-2.5"
                  style={{
                    backgroundColor: 'var(--color-base-100, #F2EAE4)',
                    borderColor: 'var(--color-base-300, #D1C3B8)',
                    borderRadius: 'var(--shape-radius-field, 0.5rem)',
                  }}
                >
                  <div className="mb-1.5 flex items-center justify-between text-xs font-medium">
                    <label htmlFor={leaveSliderId}>Leave Days Excluded</label>
                    <span
                      className="font-mono font-semibold"
                      style={{ color: 'var(--color-primary, #258185)' }}
                    >
                      {leaveDays} d
                    </span>
                  </div>
                  <input
                    id={leaveSliderId}
                    type="range"
                    min={leaveDayRange[0]}
                    max={leaveDayRange[1]}
                    value={leaveDays}
                    tabIndex={isContentVisible ? 0 : -1}
                    onChange={(e) => onLeaveDaysChange(Number(e.target.value))}
                    className="w-full cursor-pointer accent-[var(--color-primary,#258185)]"
                  />
                </div>
              </div>
            )}

            {children}
          </div>

          {/* Footer Secondary Actions (2-column slide-up cascade) */}
          {footerActions.length > 0 && (
            <div
              className="mt-4 flex flex-wrap gap-y-2 border-t pt-3"
              style={{ borderColor: 'var(--color-base-300, #D1C3B8)' }}
            >
              {footerActions.map((action) =>
                action.href ? (
                  <a
                    key={action.id}
                    href={action.href}
                    data-rcp-footer=""
                    tabIndex={isContentVisible ? 0 : -1}
                    className="w-1/2 text-xs font-medium underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2"
                    style={{
                      color: 'var(--color-accent, #365D8F)',
                      willChange: 'transform, opacity',
                    }}
                  >
                    {action.label}
                  </a>
                ) : (
                  <button
                    key={action.id}
                    type="button"
                    data-rcp-footer=""
                    tabIndex={isContentVisible ? 0 : -1}
                    onClick={action.onClick}
                    className="inline-flex w-1/2 cursor-pointer items-center gap-1.5 text-left text-xs font-medium underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2"
                    style={{
                      color: 'var(--color-accent, #365D8F)',
                      willChange: 'transform, opacity',
                    }}
                  >
                    {action.id === 'reset-baseline' && (
                      <RotateCcw className="h-3 w-3 shrink-0" aria-hidden="true" />
                    )}
                    <span>{action.label}</span>
                  </button>
                )
              )}
            </div>
          )}
        </div>
      </div>

      {/* Stacked 200% Toggle Button sitting above the expanding panel */}
      <button
        ref={toggleBtnRef}
        type="button"
        onClick={handleToggle}
        aria-expanded={isOpen}
        aria-controls={panelId}
        aria-label={isOpen ? `${openLabel} ${title}` : `Open ${title}`}
        style={{
          width: 118,
          height: 40,
          borderRadius: 9999,
        }}
        className={`rcp-toggle-btn absolute top-0 right-0 z-10 cursor-pointer overflow-hidden shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent,#365D8F)] ${buttonClassName}`}
      >
        <div
          ref={sliderRef}
          className="pointer-events-none relative h-[200%] w-full"
          style={{ top: 0 }}
        >
          {/* Top half: Closed state (10% Focal CTA) */}
          <div
            className="flex h-1/2 w-full items-center justify-center"
            style={{
              backgroundColor: 'var(--color-primary, #258185)',
              color: 'var(--color-primary-content, #FFFFFF)',
            }}
          >
            <div className="rcp-toggle-label">
              <span>{closedLabel}</span>
              <span aria-hidden="true">{closedLabel}</span>
            </div>
          </div>

          {/* Bottom half: Open state (Neutral contrast) */}
          <div
            className="flex h-1/2 w-full items-center justify-center"
            style={{
              backgroundColor: 'var(--color-neutral, #332F2B)',
              color: 'var(--color-neutral-content, #FAF2EB)',
            }}
          >
            <div className="rcp-toggle-label">
              <span>{openLabel}</span>
              <span aria-hidden="true">{openLabel}</span>
            </div>
          </div>
        </div>
      </button>
    </div>
  );
};

export default RevisionControlPill;
