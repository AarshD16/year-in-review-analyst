import React, { useCallback, useEffect, useId, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { useGSAP } from '@gsap/react';
import { Shield, Lock, FileText, Users, Sparkles, ArrowUpRight, LogOut } from 'lucide-react';

gsap.registerPlugin(useGSAP);

export type DossierFixtureKey = 'individual-2025' | 'team-2025' | 'blank-2025' | string;

export interface DossierOption {
  id: DossierFixtureKey;
  title: string;
  subtitle: string;
  scopeLabel: string;
  year: number;
  sourceCount?: number;
  findingCount?: number;
  badge?: string;
}

export interface ActNavItem {
  id: string;
  label: string;
  shortLabel?: string;
  ariaLabel?: string;
}

export interface DossierMetaDetail {
  label: string;
  value: string;
  hint?: string;
}

export interface DossierMastheadDrawerProps {
  /** Brand title in the left masthead slot */
  brandTitle?: string;
  /** Optional subtitle / archival edition tag */
  brandSubtitle?: string;
  /** Available dossiers in the push-down switcher */
  dossiers: DossierOption[];
  /** Currently active dossier id */
  activeDossierId: DossierFixtureKey;
  /** Callback when a dossier is selected */
  onSelectDossier: (id: DossierFixtureKey) => void;
  /** 3-Act navigation items for the fused rb-pill-nav rail */
  acts: ActNavItem[];
  /** Currently active act id */
  activeActId: string;
  /** Callback when an act pill is selected */
  onSelectAct: (actId: string) => void;
  /** Whether Share-Safe (strict privacy redaction) mode is active */
  shareSafeMode: boolean;
  /** Callback when the mechanical uiverse-dull-dolphin-3 switch toggles */
  onToggleShareSafe: (nextShareSafe: boolean) => void;
  /** Controlled or uncontrolled drawer open state */
  isOpen?: boolean;
  /** Callback when drawer open state changes */
  onOpenChange?: (open: boolean) => void;
  /** Optional external ref to push down when drawer opens (AnimMaster signature) */
  pushTargetRef?: React.RefObject<HTMLElement | null>;
  /** Optional metadata rows shown in the right column of the push-down drawer */
  metadataDetails?: DossierMetaDetail[];
  /** Optional footer or extra action slot inside the drawer */
  drawerFooterSlot?: React.ReactNode;
  /** Optional signed-in user display label */
  currentUserLabel?: string;
  /** Optional sign-out handler */
  onLogout?: () => void;
  /** Optional callback for quick action links inside the drawer */
  onQuickAction?: (actionId: string) => void;
  /** Optional className for the outer wrapper */
  className?: string;
  /** Optional workspace children wrapped so the push-down drawer translates them cleanly */
  children?: React.ReactNode;
}

const DEFAULT_META: DossierMetaDetail[] = [
  { label: 'Archival Method', value: 'Evidence-Anchored Synthesis' },
  { label: 'Privacy Posture', value: 'Local-First · Strict Redaction Ready' },
];

export const DossierMastheadDrawer: React.FC<DossierMastheadDrawerProps> = ({
  brandTitle = 'ALMANAK',
  brandSubtitle = 'Archival Year-in-Review Analyst',
  dossiers,
  activeDossierId,
  onSelectDossier,
  acts,
  activeActId,
  onSelectAct,
  shareSafeMode,
  onToggleShareSafe,
  isOpen: controlledOpen,
  onOpenChange,
  pushTargetRef,
  metadataDetails = DEFAULT_META,
  drawerFooterSlot,
  currentUserLabel,
  onLogout,
  onQuickAction,
  className = '',
  children,
}) => {
  const uid = useId().replace(/:/g, '');
  const drawerId = `dossier-drawer-${uid}`;
  const glowId = `dolphin-glow-${uid}`;
  const gradBaseId = `dolphin-g1-${uid}`;
  const gradKnobId = `dolphin-g2-${uid}`;

  const [internalOpen, setInternalOpen] = useState(false);
  const isDrawerOpen = controlledOpen !== undefined ? controlledOpen : internalOpen;

  const setDrawerOpen = useCallback(
    (next: boolean) => {
      if (controlledOpen === undefined) {
        setInternalOpen(next);
      }
      onOpenChange?.(next);
    },
    [controlledOpen, onOpenChange],
  );

  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setPrefersReducedMotion(mq.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  // Refs for AnimMaster Navigation Menus 20 push-down drawer & SVG stroke close icon
  const rootRef = useRef<HTMLDivElement | null>(null);
  const drawerRef = useRef<HTMLElement | null>(null);
  const internalPushRef = useRef<HTMLDivElement | null>(null);
  const openBtnRef = useRef<HTMLButtonElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);
  const hamburgerLine1Ref = useRef<HTMLSpanElement | null>(null);
  const hamburgerLine2Ref = useRef<HTMLSpanElement | null>(null);
  const svgCircleRef = useRef<SVGCircleElement | null>(null);
  const svgLineRef = useRef<SVGLineElement | null>(null);
  const svgPath1Ref = useRef<SVGPathElement | null>(null);
  const svgPath2Ref = useRef<SVGPathElement | null>(null);
  const drawerTlRef = useRef<gsap.core.Timeline | null>(null);

  // Refs for fused rb-pill-nav expanding circle hover mechanics
  const pillCircleRefs = useRef<Array<HTMLSpanElement | null>>([]);
  const pillTlRefs = useRef<Array<gsap.core.Timeline | null>>([]);
  const pillTweenRefs = useRef<Array<gsap.core.Tween | null>>([]);

  const getPushTarget = useCallback((): HTMLElement | null => {
    return pushTargetRef?.current ?? internalPushRef.current;
  }, [pushTargetRef]);

  // Initialize AnimMaster close-icon stroke offsets and build push-down drawer timeline
  useGSAP(
    () => {
      const drawerEl = drawerRef.current;
      const circleEl = svgCircleRef.current;
      const lineEl = svgLineRef.current;
      const path1El = svgPath1Ref.current;
      const path2El = svgPath2Ref.current;
      const closeBtnEl = closeBtnRef.current;
      const h1 = hamburgerLine1Ref.current;
      const h2 = hamburgerLine2Ref.current;

      if (!drawerEl || !circleEl || !lineEl || !path1El || !path2El) return;

      // Initial SVG stroke-dasharray state (AnimMaster Navigation Menus 20 signature)
      gsap.set(circleEl, { strokeDasharray: 227, strokeDashoffset: -193 });
      gsap.set(path1El, { strokeDasharray: 10, strokeDashoffset: 10 });
      gsap.set(path2El, { strokeDasharray: 10, strokeDashoffset: 10 });
      gsap.set(lineEl, { strokeDasharray: 40, strokeDashoffset: 40 });
      if (closeBtnEl) {
        gsap.set(closeBtnEl, { autoAlpha: 0, pointerEvents: 'none' });
      }
      gsap.set(drawerEl, { display: 'none', autoAlpha: 0 });

      const tl = gsap.timeline({
        paused: true,
        onReverseComplete: () => {
          gsap.set(drawerEl, { display: 'none' });
          if (closeBtnEl) gsap.set(closeBtnEl, { autoAlpha: 0, pointerEvents: 'none' });
        },
      });

      const target = getPushTarget();
      const dur = prefersReducedMotion ? 0 : 0.72;
      const strokeDur = prefersReducedMotion ? 0 : 0.38;

      tl.set(drawerEl, { display: 'block', autoAlpha: 1 }, 0);

      if (target) {
        tl.to(
          target,
          {
            y: () => {
              const drawerHeight = drawerEl.scrollHeight || 360;
              if (typeof window !== 'undefined' && window.innerWidth <= 654) {
                return Math.min(drawerHeight, Math.round(window.innerHeight * 0.72));
              }
              return Math.min(drawerHeight, Math.round(window.innerHeight * 0.56));
            },
            duration: dur,
            ease: 'expo.inOut',
          },
          0,
        );
      }

      if (h1 && h2) {
        tl.to(
          [h1, h2],
          {
            scaleX: 0,
            transformOrigin: '50% 50%',
            duration: prefersReducedMotion ? 0 : 0.42,
            ease: 'expo.inOut',
          },
          0,
        );
      }

      if (closeBtnEl) {
        tl.to(
          closeBtnEl,
          {
            autoAlpha: 1,
            pointerEvents: 'auto',
            duration: prefersReducedMotion ? 0 : 0.35,
            ease: 'power2.out',
          },
          prefersReducedMotion ? 0 : 0.18,
        );
      }

      tl.to(
        circleEl,
        {
          strokeDashoffset: 0,
          duration: prefersReducedMotion ? 0 : 0.55,
          ease: 'expo.inOut',
        },
        prefersReducedMotion ? 0 : 0.15,
      )
        .to(
          path1El,
          {
            strokeDashoffset: 0,
            strokeDasharray: 10,
            duration: strokeDur,
            ease: 'power2.out',
          },
          prefersReducedMotion ? 0 : 0.28,
        )
        .to(
          path2El,
          {
            strokeDashoffset: 0,
            strokeDasharray: 10,
            duration: strokeDur,
            ease: 'power2.out',
          },
          prefersReducedMotion ? 0 : 0.28,
        )
        .to(
          lineEl,
          {
            strokeDashoffset: 0,
            strokeDasharray: 18,
            duration: strokeDur,
            ease: 'power2.out',
          },
          prefersReducedMotion ? 0 : 0.32,
        );

      drawerTlRef.current = tl;

      return () => {
        tl.kill();
        drawerTlRef.current = null;
        if (target) {
          gsap.set(target, { clearProps: 'transform' });
        }
      };
    },
    { scope: rootRef, dependencies: [prefersReducedMotion, getPushTarget] },
  );

  // Play or reverse drawer timeline when isDrawerOpen changes
  useEffect(() => {
    const tl = drawerTlRef.current;
    if (!tl) return;
    if (isDrawerOpen) {
      tl.play();
    } else {
      tl.reverse();
    }
  }, [isDrawerOpen]);

  // Escape key closes drawer & restores focus to menu toggle
  useEffect(() => {
    if (!isDrawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setDrawerOpen(false);
        openBtnRef.current?.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isDrawerOpen, setDrawerOpen]);

  // Setup rb-pill-nav expanding circle GSAP timelines
  useGSAP(
    () => {
      const computePills = () => {
        const allLabels = rootRef.current?.querySelectorAll<HTMLElement>('.pill-label');
        allLabels?.forEach((lbl) => gsap.set(lbl, { y: 0, opacity: 1, clearProps: 'transform' }));
        pillCircleRefs.current.forEach((circle, index) => {
          const pill = circle?.parentElement as HTMLElement | null;
          if (!circle || !pill) return;

          const rect = pill.getBoundingClientRect();
          const w = rect.width;
          const h = rect.height;
          if (!w || !h) return;

          const R = ((w * w) / 4 + h * h) / (2 * h);
          const D = Math.ceil(2 * R) + 2;
          const delta = Math.ceil(R - Math.sqrt(Math.max(0, R * R - (w * w) / 4))) + 1;
          const originY = D - delta;

          circle.style.width = `${D}px`;
          circle.style.height = `${D}px`;
          circle.style.bottom = `-${delta}px`;

          gsap.set(circle, {
            xPercent: -50,
            scale: 0,
            transformOrigin: `50% ${originY}px`,
          });

          const label = pill.querySelector<HTMLElement>('.pill-label');
          const hoverLabel = pill.querySelector<HTMLElement>('.pill-label-hover');
          if (label) gsap.set(label, { y: 0 });
          if (hoverLabel) gsap.set(hoverLabel, { y: h + 10, opacity: 0 });

          pillTlRefs.current[index]?.kill();
          const tl = gsap.timeline({ paused: true });
          tl.to(circle, { scale: 1.2, xPercent: -50, duration: 0.6, ease: 'power3.out', overwrite: 'auto' }, 0);
          if (label) {
            tl.to(label, { y: -(h + 8), duration: 0.6, ease: 'power3.out', overwrite: 'auto' }, 0);
          }
          if (hoverLabel) {
            tl.to(hoverLabel, { y: 0, opacity: 1, duration: 0.6, ease: 'power3.out', overwrite: 'auto' }, 0);
          }
          pillTlRefs.current[index] = tl;
        });
      };

      computePills();
      window.addEventListener('resize', computePills);

      return () => {
        window.removeEventListener('resize', computePills);
        pillTweenRefs.current.forEach((tw) => tw?.kill());
        pillTlRefs.current.forEach((tl) => tl?.kill());
      };
    },
    { scope: rootRef, dependencies: [acts, activeActId, prefersReducedMotion] },
  );

  const handlePillEnter = (index: number) => {
    if (prefersReducedMotion) return;
    const tl = pillTlRefs.current[index];
    if (!tl) return;
    pillTweenRefs.current[index]?.kill();
    pillTweenRefs.current[index] = tl.tweenTo(tl.duration(), {
      duration: 0.28,
      ease: 'power3.out',
      overwrite: 'auto',
    });
  };

  const handlePillLeave = (index: number) => {
    if (prefersReducedMotion) return;
    const tl = pillTlRefs.current[index];
    if (!tl) return;
    pillTweenRefs.current[index]?.kill();
    pillTweenRefs.current[index] = tl.tweenTo(0, {
      duration: 0.2,
      ease: 'power3.out',
      overwrite: 'auto',
    });
  };

  const activeDossier = dossiers.find((d) => d.id === activeDossierId) ?? dossiers[0];

  return (
    <div ref={rootRef} className={`relative w-full ${className}`}>
      {/* Push-Down Editorial Dossier Drawer (AnimMaster Navigation Menus 20) */}
      <aside
        ref={drawerRef}
        id={drawerId}
        aria-label="Dossier Switcher & Archival Controls"
        aria-hidden={!isDrawerOpen}
        className="relative z-30 w-full overflow-hidden border-b border-[var(--color-base-300,#D1C3B8)] bg-[var(--color-base-200,#E6DAD1)] text-[var(--color-base-content,#1C1815)]"
        style={{ display: 'none' }}
      >
        <div className="yira-container px-2 py-8 sm:px-6 sm:py-10">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12">
            {/* Left Column: Dossier Switcher */}
            <div className="lg:col-span-6">
              <div className="mb-4 flex items-center justify-between border-b border-[var(--color-base-300,#D1C3B8)] pb-2">
                <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--color-secondary,#6B6B49)]">
                  Dossier Switcher
                </span>
                <span className="text-xs text-[var(--color-neutral,#332F2B)] opacity-75">
                  Select dataset fixture
                </span>
              </div>

              <ul className="space-y-3" role="listbox" aria-label="Available review dossiers">
                {dossiers.map((dossier) => {
                  const isActive = dossier.id === activeDossierId;
                  return (
                    <li key={dossier.id}>
                      <button
                        type="button"
                        role="option"
                        aria-selected={isActive}
                        onClick={() => {
                          onSelectDossier(dossier.id);
                          setDrawerOpen(false);
                        }}
                        className={`group flex w-full items-center justify-between rounded-[var(--shape-radius-box,0.875rem)] border px-4 py-3 text-left transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary,#258185)] ${
                          isActive
                            ? 'border-[var(--color-primary,#258185)] bg-[var(--color-base-100,#F2EAE4)] shadow-sm'
                            : 'border-[var(--color-base-300,#D1C3B8)] bg-[var(--color-base-100,#F2EAE4)]/50 hover:border-[var(--color-secondary,#6B6B49)] hover:bg-[var(--color-base-100,#F2EAE4)]'
                        }`}
                      >
                        <div className="min-w-0 pr-3">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-base font-semibold tracking-tight text-[var(--color-base-content,#1C1815)] sm:text-lg">
                              {dossier.title}
                            </span>
                            {dossier.badge && (
                              <span
                                className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium ${
                                  isActive
                                    ? 'bg-[var(--color-primary,#258185)] text-[var(--color-primary-content,#FFFFFF)]'
                                    : 'bg-[var(--color-base-300,#D1C3B8)]/70 text-[var(--color-neutral,#332F2B)]'
                                }`}
                              >
                                {dossier.badge}
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 truncate text-xs text-[var(--color-neutral,#332F2B)] opacity-80 sm:text-sm">
                            {dossier.subtitle}
                          </p>
                        </div>

                        <div className="flex shrink-0 items-center gap-3 text-xs text-[var(--color-secondary,#6B6B49)]">
                          <span className="hidden sm:inline-flex items-center gap-1 font-mono">
                            {dossier.scopeLabel === 'team' ? (
                              <Users className="h-3.5 w-3.5" aria-hidden="true" />
                            ) : (
                              <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                            )}
                            {dossier.year}
                          </span>
                          <ArrowUpRight
                            className={`h-4 w-4 transition-transform ${
                              isActive
                                ? 'text-[var(--color-primary,#258185)]'
                                : 'opacity-50 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100'
                            }`}
                            aria-hidden="true"
                          />
                        </div>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            {/* Right Column: Archival Ledger Context & Mobile Act Links */}
            <div className="flex flex-col justify-between lg:col-span-6">
              <div>
                <div className="mb-4 flex items-center justify-between border-b border-[var(--color-base-300,#D1C3B8)] pb-2">
                  <span className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--color-secondary,#6B6B49)]">
                    Ledger Telemetry & Chapters
                  </span>
                  <span className="font-mono text-xs text-[var(--color-primary,#258185)]">
                    {shareSafeMode ? 'SHARE-SAFE ON' : 'PRIVATE WORKING'}
                  </span>
                </div>

                {/* Mobile 3-Act Quick Jump (mirrors rb-pill-nav on small screens) */}
                <div className="mb-6 flex flex-wrap gap-2 md:hidden">
                  {acts.map((act) => {
                    const active = act.id === activeActId;
                    return (
                      <button
                        key={act.id}
                        type="button"
                        onClick={() => {
                          onSelectAct(act.id);
                          setDrawerOpen(false);
                        }}
                        className={`rounded-full px-3.5 py-2 text-xs font-semibold transition-colors ${
                          active
                            ? 'bg-[var(--color-neutral,#332F2B)] text-[var(--color-neutral-content,#FAF2EB)]'
                            : 'bg-[var(--color-base-100,#F2EAE4)] text-[var(--color-base-content,#1C1815)]'
                        }`}
                      >
                        {act.label}
                      </button>
                    );
                  })}
                </div>

                <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {metadataDetails.map((item) => (
                    <div
                      key={item.label}
                      className="rounded-[var(--shape-radius-box,0.875rem)] border border-[var(--color-base-300,#D1C3B8)] bg-[var(--color-base-100,#F2EAE4)]/70 p-3.5"
                    >
                      <dt className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--color-secondary,#6B6B49)]">
                        {item.label}
                      </dt>
                      <dd className="mt-1 text-sm font-semibold text-[var(--color-base-content,#1C1815)]">
                        {item.value}
                      </dd>
                      {item.hint && (
                        <p className="mt-0.5 text-xs text-[var(--color-neutral,#332F2B)] opacity-75">
                          {item.hint}
                        </p>
                      )}
                    </div>
                  ))}
                </dl>
              </div>

              {drawerFooterSlot ? (
                <div className="mt-6 border-t border-[var(--color-base-300,#D1C3B8)] pt-4 space-y-3">
                  {drawerFooterSlot}
                  {(currentUserLabel || onLogout) && (
                    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-base-300,#D1C3B8)]/60 pt-3">
                      <span className="font-mono text-xs text-[var(--color-secondary,#6B6B49)]">
                        Signed in as <strong className="text-[var(--color-base-content,#1C1815)]">{currentUserLabel || 'Curator'}</strong>
                      </span>
                      {onLogout && (
                        <button
                          type="button"
                          onClick={() => {
                            setDrawerOpen(false);
                            onLogout();
                          }}
                          className="inline-flex items-center gap-1.5 rounded-[var(--shape-radius-field,0.5rem)] border border-[var(--color-base-300,#D1C3B8)] px-3 py-1.5 font-mono text-xs text-[var(--color-base-content,#1C1815)] hover:bg-[var(--color-base-100,#F2EAE4)]"
                        >
                          <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                          Sign Out
                        </button>
                      )}
                    </div>
                  )}
                </div>
              ) : (
                onQuickAction && (
                  <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-[var(--color-base-300,#D1C3B8)] pt-4">
                    <button
                      type="button"
                      onClick={() => {
                        onQuickAction('export-story');
                        setDrawerOpen(false);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-[var(--shape-radius-field,0.5rem)] bg-[var(--color-primary,#258185)] px-3.5 py-2 text-xs font-semibold text-[var(--color-primary-content,#FFFFFF)] transition-opacity hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary,#258185)]"
                    >
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                      Open Shareable Story Vault
                    </button>
                  </div>
                )
              )}
            </div>
          </div>
        </div>
      </aside>

      {/* Persistent Archival Masthead Bar */}
      <header className="sticky top-0 z-40 w-full border-b border-[var(--color-base-300,#D1C3B8)] bg-[var(--color-base-100,#F2EAE4)]/92 backdrop-blur-md">
        <div className="yira-container flex h-20 items-center justify-between gap-4 px-2 sm:h-24 sm:px-6">
          {/* Brand + Active Dossier Indicator */}
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setDrawerOpen(!isDrawerOpen)}
              className="group flex min-w-0 items-center gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary,#258185)] rounded-[var(--shape-radius-field,0.5rem)] px-1 py-1"
              aria-expanded={isDrawerOpen}
              aria-controls={drawerId}
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-[var(--shape-radius-field,0.5rem)] bg-[var(--color-neutral,#332F2B)] text-sm font-bold tracking-wider text-[var(--color-neutral-content,#FAF2EB)]">
                AK
              </span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-bold uppercase tracking-[0.2em] text-[var(--color-base-content,#1C1815)] sm:text-base">
                  {brandTitle}
                </span>
                <span className="block truncate text-xs font-medium text-[var(--color-secondary,#6B6B49)] sm:text-sm">
                  {activeDossier ? activeDossier.title : brandSubtitle}
                </span>
              </span>
            </button>
          </div>

          {/* Fused rb-pill-nav: Horizontal 3-Act Chapter Rail */}
          <nav
            aria-label="Chronicle chapters"
            className="hidden items-center rounded-full border border-[var(--color-base-300,#D1C3B8)] bg-[var(--color-base-200,#E6DAD1)] p-1 md:flex"
          >
            <ul className="flex items-center gap-1" role="menubar">
              {acts.map((act, idx) => {
                const isActive = act.id === activeActId;
                return (
                  <li key={act.id} role="none">
                    <button
                      type="button"
                      role="menuitem"
                      aria-current={isActive ? 'page' : undefined}
                      aria-label={act.ariaLabel ?? act.label}
                      onClick={() => {
                        pillTweenRefs.current[idx]?.kill();
                        pillTlRefs.current[idx]?.pause(0);
                        onSelectAct(act.id);
                      }}
                      onMouseEnter={() => handlePillEnter(idx)}
                      onMouseLeave={() => handlePillLeave(idx)}
                      className={`relative inline-flex h-11 items-center justify-center overflow-hidden rounded-full px-5 text-xs sm:text-sm font-semibold uppercase tracking-[0.1em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary,#258185)] ${
                        isActive
                          ? 'bg-[var(--color-neutral,#332F2B)] text-[var(--color-neutral-content,#FAF2EB)]'
                          : 'bg-transparent text-[var(--color-base-content,#1C1815)]'
                      }`}
                    >
                      {/* Expanding GSAP circle fill from rb-pill-nav */}
                      {!isActive && (
                        <span
                          ref={(el) => {
                            pillCircleRefs.current[idx] = el;
                          }}
                          aria-hidden="true"
                          className="pointer-events-none absolute left-1/2 z-0 rounded-full bg-[var(--color-neutral,#332F2B)]"
                        />
                      )}
                      <span className="relative z-10 inline-block leading-none">
                        <span className="pill-label relative inline-block">
                          {act.shortLabel ?? act.label}
                        </span>
                        {!isActive && (
                          <span
                            aria-hidden="true"
                            className="pill-label-hover absolute left-0 top-0 inline-block whitespace-nowrap text-[var(--color-neutral-content,#FAF2EB)] opacity-0"
                          >
                            {act.shortLabel ?? act.label}
                          </span>
                        )}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </nav>

          {/* Right Controls: Fused uiverse-dull-dolphin-3 Switch + AnimMaster Toggle */}
          <div className="flex shrink-0 items-center gap-3 sm:gap-4">
            {/* Mechanical SVG Stroke-Trace Private / Share-Safe Switch (uiverse-dull-dolphin-3) */}
            <div className="flex items-center gap-2">
              <span className="hidden items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-[var(--color-secondary,#6B6B49)] lg:inline-flex">
                {shareSafeMode ? (
                  <>
                    <Shield className="h-3.5 w-3.5 text-[var(--color-primary,#258185)]" aria-hidden="true" />
                    Share-Safe
                  </>
                ) : (
                  <>
                    <Lock className="h-3.5 w-3.5 text-[var(--color-warning,#8A5E13)]" aria-hidden="true" />
                    Private
                  </>
                )}
              </span>

              <label
                className="relative block h-[36px] w-[60px] cursor-pointer select-none focus-within:ring-2 focus-within:ring-[var(--color-primary,#258185)] focus-within:ring-offset-2 focus-within:ring-offset-[var(--color-base-100,#F2EAE4)] rounded-full"
                title={shareSafeMode ? 'Share-Safe Redaction Active (Click to switch to Private Working Mode)' : 'Private Working Mode (Click to enable Share-Safe Redaction)'}
              >
                <input
                  type="checkbox"
                  role="switch"
                  aria-checked={shareSafeMode}
                  aria-label="Toggle Share-Safe Redaction Mode"
                  checked={shareSafeMode}
                  onChange={(e) => onToggleShareSafe(e.target.checked)}
                  className="peer sr-only"
                />

                {/* Outer & Inner Sculpted Bezel */}
                <span
                  aria-hidden="true"
                  className="absolute inset-[2px] rounded-full border border-[var(--color-base-300,#D1C3B8)] bg-[var(--color-base-200,#E6DAD1)] shadow-inner"
                />
                <span
                  aria-hidden="true"
                  className="absolute inset-[5px] rounded-full bg-[var(--color-neutral,#332F2B)]/90 shadow-inner"
                />

                {/* Perimeter SVG Stroke-Trace (uiverse-dull-dolphin-3 signature) */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 40 24"
                  className="pointer-events-none absolute inset-0 h-full w-full overflow-visible"
                >
                  <defs>
                    <filter id={glowId}>
                      <feGaussianBlur result="coloredBlur" stdDeviation="0.8" />
                      <feMerge>
                        <feMergeNode in="coloredBlur" />
                        <feMergeNode in="SourceGraphic" />
                      </feMerge>
                    </filter>
                    <linearGradient id={gradBaseId} x1="0" y1="0" x2="1" y2="0">
                      <stop offset="0%" stopColor="var(--color-primary, #258185)" />
                      <stop offset="100%" stopColor="var(--color-accent, #365D8F)" />
                    </linearGradient>
                    <linearGradient id={gradKnobId} x1="0.7" y1="0" x2="0.3" y2="1">
                      <stop offset="25%" stopColor="var(--color-primary, #258185)" stopOpacity="0" />
                      <stop offset="55%" stopColor="var(--color-primary, #258185)" stopOpacity="0.45" />
                      <stop offset="100%" stopColor="var(--color-accent, #365D8F)" stopOpacity="0.6" />
                    </linearGradient>
                  </defs>
                  <path
                    fill="none"
                    filter={`url(#${glowId})`}
                    stroke={`url(#${gradBaseId})`}
                    strokeWidth="1.25"
                    strokeLinecap="round"
                    d="m.5,12C.5,5.649,5.649.5,12,.5h16c6.351,0,11.5,5.149,11.5,11.5s-5.149,11.5-11.5,11.5H12C5.649,23.5.5,18.351.5,12Z"
                    style={{
                      strokeDasharray: shareSafeMode ? '52.13 0 52.13' : '0 104.26 0',
                      strokeDashoffset: 0.01,
                      transition: prefersReducedMotion
                        ? 'none'
                        : 'stroke-dasharray 0.55s cubic-bezier(0.65, 0, 0.35, 1)',
                    }}
                  />
                </svg>

                {/* Status LED */}
                <span
                  aria-hidden="true"
                  className="absolute left-0 top-0 h-[5px] w-[5px] rounded-full"
                  style={{
                    backgroundColor: shareSafeMode
                      ? 'var(--color-primary, #258185)'
                      : 'var(--color-warning, #8A5E13)',
                    boxShadow: shareSafeMode
                      ? '0 0 6px var(--color-primary, #258185)'
                      : '0 0 4px var(--color-warning, #8A5E13)',
                    transition: prefersReducedMotion ? 'none' : 'background-color 0.4s ease',
                  }}
                />

                {/* Sliding Mechanical Knob + Inner SVG Ring */}
                <span
                  aria-hidden="true"
                  className="absolute left-[6px] top-[6px] block h-[24px] w-[48px] overflow-hidden rounded-full"
                >
                  <span
                    className="flex h-[24px] w-[24px] items-center justify-center rounded-full border border-[var(--color-base-300,#D1C3B8)]/40 bg-[var(--color-base-100,#F2EAE4)] shadow-md"
                    style={{
                      transform: shareSafeMode ? 'translateX(24px)' : 'translateX(0px)',
                      transition: prefersReducedMotion
                        ? 'none'
                        : 'transform 0.55s cubic-bezier(0.65, 0, 0.35, 1)',
                    }}
                  >
                    <svg viewBox="0 0 48 48" className="h-5 w-5">
                      <circle
                        fill="none"
                        stroke={`url(#${gradKnobId})`}
                        strokeLinecap="round"
                        strokeWidth="2"
                        r="21"
                        cx="24"
                        cy="24"
                        transform="rotate(-112.5,24,24)"
                        style={{
                          opacity: shareSafeMode ? 1 : 0,
                          strokeDasharray: shareSafeMode ? '45.16 0 45.16 54.19' : '0 90.32 0 54.19',
                          transition: prefersReducedMotion
                            ? 'none'
                            : 'opacity 0.4s ease, stroke-dasharray 0.55s cubic-bezier(0.65, 0, 0.35, 1)',
                        }}
                      />
                    </svg>
                  </span>
                </span>
              </label>
            </div>

            {/* AnimMaster Hamburger / SVG Close Morph Toggle */}
            <div className="relative flex h-11 items-center justify-center">
              <button
                ref={openBtnRef}
                type="button"
                aria-label="Open Dossiers menu"
                aria-expanded={isDrawerOpen}
                aria-controls={drawerId}
                onClick={() => setDrawerOpen(true)}
                className={`flex h-11 items-center gap-2.5 rounded-full border border-[var(--color-base-300,#D1C3B8)] bg-[var(--color-base-200,#E6DAD1)]/80 px-4 text-xs sm:text-sm font-medium text-[var(--color-base-content,#1C1815)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary,#258185)] ${
                  isDrawerOpen ? 'pointer-events-none opacity-0' : ''
                }`}
              >
                <span className="hidden sm:inline">Dossiers</span>
                <span className="flex flex-col items-center justify-center gap-1.5">
                  <span
                    ref={hamburgerLine1Ref}
                    className="block h-[2px] w-5 bg-[var(--color-base-content,#1C1815)]"
                  />
                  <span
                    ref={hamburgerLine2Ref}
                    className="block h-[2px] w-5 bg-[var(--color-base-content,#1C1815)]"
                  />
                </span>
              </button>

              <button
                ref={closeBtnRef}
                type="button"
                aria-label="Close dossier switcher drawer"
                onClick={() => {
                  setDrawerOpen(false);
                  openBtnRef.current?.focus();
                }}
                className="absolute inset-0 flex h-11 w-11 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-primary,#258185)]"
                style={{ opacity: 0, visibility: 'hidden', pointerEvents: 'none' }}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="44"
                  height="44"
                  viewBox="0 0 64 64"
                  fill="none"
                  aria-hidden="true"
                >
                  <line
                    ref={svgLineRef}
                    y1="14.91"
                    transform="translate(32 24.788)"
                    stroke="var(--color-base-content, #1C1815)"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2.5"
                  />
                  <path
                    ref={svgPath1Ref}
                    d="M6,9.155,10.949,5"
                    transform="translate(21.051 19.302)"
                    stroke="var(--color-base-content, #1C1815)"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2.5"
                  />
                  <path
                    ref={svgPath2Ref}
                    d="M10.949,5,15.9,9.155"
                    transform="translate(21.051 19.302)"
                    stroke="var(--color-base-content, #1C1815)"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2.5"
                  />
                  <circle
                    ref={svgCircleRef}
                    cx="32"
                    cy="32"
                    r="30.75"
                    stroke="var(--color-secondary, #6B6B49)"
                    strokeOpacity="0.45"
                    strokeWidth="2.5"
                  />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Push-Down Content Wrapper (used when pushTargetRef is not supplied externally) */}
      {children !== undefined && (
        <div ref={internalPushRef} className="relative z-10">
          {children}
        </div>
      )}
    </div>
  );
};

export default DossierMastheadDrawer;
