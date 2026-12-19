import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';

gsap.registerPlugin(useGSAP);

export interface ArchivalEvidenceSlip {
  id: string;
  title: string;
  source?: string;
  date?: string;
  excerpt?: string;
  badge?: string;
  imageUrl?: string;
  imageAlt?: string;
}

export interface ArchivalFolderItem {
  id: string;
  indexLabel: string;
  title: string;
  subtitle?: string;
  countLabel?: string;
  variant?: 1 | 2 | 3;
  flexWeight?: number;
  slips?: ArchivalEvidenceSlip[];
}

export interface ArchivalFolderGridProps {
  folders: ArchivalFolderItem[];
  selectedId?: string | null;
  onSelectFolder?: (folder: ArchivalFolderItem) => void;
  onHoverFolder?: (folder: ArchivalFolderItem | null) => void;
  renderSlip?: (
    slip: ArchivalEvidenceSlip,
    slipIndex: number,
    folder: ArchivalFolderItem
  ) => React.ReactNode;
  columnsPerRow?: number;
  steppedOverlap?: boolean;
  mobileBreakpoint?: number;
  className?: string;
  ariaLabel?: string;
}

const VARIANT_STYLES: Record<
  1 | 2 | 3,
  { bg: string; fg: string; mutedFg: string; border: string }
> = {
  1: {
    bg: 'var(--color-secondary, #6B6B49)',
    fg: 'var(--color-secondary-content, #FAFAEB)',
    mutedFg: 'color-mix(in srgb, var(--color-secondary-content, #FAFAEB) 78%, transparent)',
    border: 'color-mix(in srgb, var(--color-base-content, #1C1815) 14%, transparent)',
  },
  2: {
    bg: 'var(--color-base-200, #E6DAD1)',
    fg: 'var(--color-base-content, #1C1815)',
    mutedFg: 'color-mix(in srgb, var(--color-base-content, #1C1815) 68%, transparent)',
    border: 'var(--color-base-300, #D1C3B8)',
  },
  3: {
    bg: 'var(--color-base-300, #D1C3B8)',
    fg: 'var(--color-base-content, #1C1815)',
    mutedFg: 'color-mix(in srgb, var(--color-base-content, #1C1815) 72%, transparent)',
    border: 'color-mix(in srgb, var(--color-base-content, #1C1815) 18%, transparent)',
  },
};

const DISABLED_STYLE = {
  bg: 'color-mix(in srgb, var(--color-base-200, #E6DAD1) 65%, var(--color-base-100, #F2EAE4))',
  fg: 'color-mix(in srgb, var(--color-base-content, #1C1815) 42%, transparent)',
  mutedFg: 'color-mix(in srgb, var(--color-base-content, #1C1815) 32%, transparent)',
  border: 'color-mix(in srgb, var(--color-base-300, #D1C3B8) 65%, transparent)',
};

const SLIP_REST_OFFSETS = ['16%', '50%', '84%'] as const;
const SLIP_ORIGINS = ['top left', 'center', 'top right'] as const;

export const ArchivalFolderGrid: React.FC<ArchivalFolderGridProps> = ({
  folders,
  selectedId = null,
  onSelectFolder,
  onHoverFolder,
  renderSlip,
  columnsPerRow = 2,
  steppedOverlap = true,
  mobileBreakpoint = 900,
  className = '',
  ariaLabel = 'Archival source folders',
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const folderRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const wrapperRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const slipRefs = useRef<Map<string, HTMLDivElement[]>>(new Map());

  const [activeId, setActiveId] = useState<string | null>(null);
  const [isMobile, setIsMobile] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.innerWidth < mobileBreakpoint : false
  );
  const [prefersReducedMotion, setPrefersReducedMotion] = useState<boolean>(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handleResize = () => {
      setIsMobile(window.innerWidth < mobileBreakpoint);
    };

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleMotionChange = (event: MediaQueryListEvent) => {
      setPrefersReducedMotion(event.matches);
    };

    handleResize();
    setPrefersReducedMotion(motionQuery.matches);

    window.addEventListener('resize', handleResize);
    motionQuery.addEventListener('change', handleMotionChange);

    return () => {
      window.removeEventListener('resize', handleResize);
      motionQuery.removeEventListener('change', handleMotionChange);
    };
  }, [mobileBreakpoint]);

  const rows = useMemo(() => {
    const safeCols = Math.max(1, columnsPerRow);
    const chunked: ArchivalFolderItem[][] = [];
    for (let i = 0; i < folders.length; i += safeCols) {
      chunked.push(folders.slice(i, i + safeCols));
    }
    return chunked;
  }, [folders, columnsPerRow]);

  const { contextSafe } = useGSAP(
    () => {
      const restY = isMobile || prefersReducedMotion ? 0 : 22;

      folders.forEach((folder) => {
        const wrapper = wrapperRefs.current.get(folder.id);
        const slips = slipRefs.current.get(folder.id) ?? [];

        if (wrapper) {
          gsap.set(wrapper, { y: restY });
        }
        if (slips.length > 0) {
          gsap.set(slips, { y: '0%', rotation: 0, opacity: 0 });
        }
      });
    },
    { scope: containerRef, dependencies: [folders, isMobile, prefersReducedMotion] }
  );

  const animateEnter = contextSafe((folderId: string) => {
    const wrapper = wrapperRefs.current.get(folderId);
    const slips = slipRefs.current.get(folderId) ?? [];

    if (prefersReducedMotion) {
      if (wrapper) gsap.set(wrapper, { y: 0 });
      slips.forEach((slip, i) => {
        const staticRot = i === 0 ? -6 : i === 1 ? 0 : 6;
        gsap.set(slip, { y: '-92%', rotation: staticRot, opacity: 1 });
      });
      return;
    }

    if (isMobile) return;

    if (wrapper) {
      gsap.killTweensOf(wrapper);
      gsap.to(wrapper, {
        y: 0,
        duration: 0.25,
        ease: 'back.out(1.7)',
        overwrite: 'auto',
      });
    }

    slips.forEach((slip, i) => {
      if (!slip) return;
      gsap.killTweensOf(slip);
      const rotation =
        i === 0
          ? gsap.utils.random(-16, -9)
          : i === 1
            ? gsap.utils.random(-5, 5)
            : gsap.utils.random(9, 16);

      gsap.to(slip, {
        y: '-102%',
        rotation,
        opacity: 1,
        duration: 0.28,
        ease: 'back.out(1.7)',
        delay: i * 0.025,
        overwrite: 'auto',
      });
    });
  });

  const animateLeave = contextSafe((folderId: string) => {
    const wrapper = wrapperRefs.current.get(folderId);
    const slips = slipRefs.current.get(folderId) ?? [];

    if (prefersReducedMotion) {
      if (wrapper) gsap.set(wrapper, { y: 0 });
      if (slips.length > 0) {
        gsap.set(slips, { y: '0%', rotation: 0, opacity: 0 });
      }
      return;
    }

    if (isMobile) return;

    if (wrapper) {
      gsap.killTweensOf(wrapper);
      gsap.to(wrapper, {
        y: 22,
        duration: 0.25,
        ease: 'back.out(1.7)',
        overwrite: 'auto',
      });
    }

    slips.forEach((slip, i) => {
      if (!slip) return;
      gsap.killTweensOf(slip);
      gsap.to(slip, {
        y: '0%',
        rotation: 0,
        opacity: 0,
        duration: 0.24,
        ease: 'power2.inOut',
        delay: i * 0.04,
        overwrite: 'auto',
      });
    });
  });

  const handleActivate = useCallback(
    (folder: ArchivalFolderItem) => {
      setActiveId(folder.id);
      onHoverFolder?.(folder);
      animateEnter(folder.id);
    },
    [animateEnter, onHoverFolder]
  );

  const handleDeactivate = useCallback(
    (folder: ArchivalFolderItem) => {
      setActiveId((prev) => (prev === folder.id ? null : prev));
      onHoverFolder?.(null);
      animateLeave(folder.id);
    },
    [animateLeave, onHoverFolder]
  );

  const setFolderRef = useCallback((id: string, el: HTMLButtonElement | null) => {
    if (el) {
      folderRefs.current.set(id, el);
    } else {
      folderRefs.current.delete(id);
    }
  }, []);

  const setWrapperRef = useCallback((id: string, el: HTMLDivElement | null) => {
    if (el) {
      wrapperRefs.current.set(id, el);
    } else {
      wrapperRefs.current.delete(id);
    }
  }, []);

  const setSlipRef = useCallback(
    (folderId: string, slipIndex: number, el: HTMLDivElement | null) => {
      const existing = slipRefs.current.get(folderId) ?? [];
      if (el) {
        existing[slipIndex] = el;
        slipRefs.current.set(folderId, existing);
      } else if (existing[slipIndex]) {
        delete existing[slipIndex];
      }
    },
    []
  );

  return (
    <div
      ref={containerRef}
      role="region"
      aria-label={ariaLabel}
      className={`relative w-full select-none ${className}`}
      style={{
        paddingTop: isMobile ? '0.5rem' : '7.5rem',
      }}
    >
      <div className="flex w-full flex-col justify-end overflow-visible">
        {rows.map((rowFolders, rowIndex) => {
          const rowOverlapMargin =
            !isMobile && steppedOverlap && rowIndex > 0 ? '-2.25rem' : '0px';

          return (
            <div
              key={`folder-row-${rowIndex}`}
              className="relative flex w-full"
              style={{
                flexDirection: isMobile ? 'column' : 'row',
                marginTop: rowOverlapMargin,
                zIndex: rowIndex + 1,
                gap: isMobile ? '0.5rem' : '0px',
              }}
            >
              {rowFolders.map((folder, colIndex) => {
                const isHoveredOrFocused = activeId === folder.id;
                const isSiblingDimmed =
                  activeId !== null && activeId !== folder.id;
                const isSelected = selectedId === folder.id;

                const defaultVariant = (((rowIndex + colIndex) % 3) + 1) as 1 | 2 | 3;
                const variantKey = folder.variant ?? defaultVariant;
                const palette = isSiblingDimmed
                  ? DISABLED_STYLE
                  : VARIANT_STYLES[variantKey];

                const slips = (folder.slips ?? []).slice(0, 3);
                const flexGrow =
                  isMobile
                    ? 1
                    : folder.flexWeight ??
                      (rowIndex === 1 && rowFolders.length === 2
                        ? colIndex === 0
                          ? 2
                          : 3
                        : 1);

                return (
                  <button
                    key={folder.id}
                    ref={(el) => setFolderRef(folder.id, el)}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => onSelectFolder?.(folder)}
                    onMouseEnter={() => handleActivate(folder)}
                    onMouseLeave={() => handleDeactivate(folder)}
                    onFocus={() => handleActivate(folder)}
                    onBlur={() => handleDeactivate(folder)}
                    className="group relative flex flex-col text-left focus:outline-none"
                    style={{
                      flex: `${flexGrow} 1 0%`,
                      minHeight: isMobile ? '8.5rem' : '12.5rem',
                      cursor: 'pointer',
                      zIndex: isHoveredOrFocused ? 20 : 1,
                    }}
                  >
                    {/* Fanned evidence slips (desktop hover/focus reveal) */}
                    {!isMobile && slips.length > 0 && (
                      <div
                        aria-hidden={!isHoveredOrFocused}
                        className="pointer-events-none absolute top-0 left-4 h-full w-[min(24rem,90%)]"
                        style={{ zIndex: 0 }}
                      >
                        {slips.map((slip, slipIdx) => (
                          <div
                            key={slip.id}
                            ref={(el) => setSlipRef(folder.id, slipIdx, el)}
                            className="absolute top-1/2 h-44 w-32 overflow-hidden rounded-[var(--shape-radius-field,0.5rem)] shadow-md"
                            style={{
                              left: SLIP_REST_OFFSETS[slipIdx] ?? '50%',
                              transform: 'translateX(-50%)',
                              transformOrigin: SLIP_ORIGINS[slipIdx] ?? 'center',
                              backgroundColor: 'var(--color-base-100, #F2EAE4)',
                              border: '1px solid var(--color-base-300, #D1C3B8)',
                              color: 'var(--color-base-content, #1C1815)',
                              willChange: 'transform, opacity',
                            }}
                          >
                            {renderSlip ? (
                              renderSlip(slip, slipIdx, folder)
                            ) : (
                              <DefaultEvidenceSlip slip={slip} />
                            )}
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Beveled folder body */}
                    <div
                      ref={(el) => setWrapperRef(folder.id, el)}
                      className="relative flex h-full w-full flex-col"
                      style={{
                        zIndex: 2,
                        willChange: 'transform',
                      }}
                    >
                      {/* Top-left beveled index tab */}
                      <div className="relative flex items-stretch">
                        <div
                          className="relative flex items-center justify-between gap-2 px-3.5 py-2.5 transition-colors duration-200"
                          style={{
                            width: isMobile ? '52%' : '42%',
                            backgroundColor: palette.bg,
                            color: palette.fg,
                            borderTopLeftRadius: 'var(--shape-radius-field, 0.5rem)',
                            borderTop: `1px solid ${
                              isSelected
                                ? 'var(--color-primary, #258185)'
                                : palette.border
                            }`,
                            borderLeft: `1px solid ${
                              isSelected
                                ? 'var(--color-primary, #258185)'
                                : palette.border
                            }`,
                          }}
                        >
                          <span className="font-mono text-xs font-medium tracking-wider uppercase">
                            {folder.indexLabel}
                          </span>
                          {folder.countLabel && (
                            <span
                              className="rounded px-1.5 py-0.5 font-mono text-[10px] font-medium uppercase"
                              style={{
                                backgroundColor: isSelected
                                  ? 'var(--color-primary, #258185)'
                                  : 'color-mix(in srgb, currentColor 12%, transparent)',
                                color: isSelected
                                  ? 'var(--color-primary-content, #FFFFFF)'
                                  : palette.fg,
                              }}
                            >
                              {folder.countLabel}
                            </span>
                          )}
                          {/* 45-degree beveled wing matching AnimMaster clip-path */}
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute top-0 left-[99%] h-[101%] transition-colors duration-200"
                            style={{
                              aspectRatio: '1 / 1',
                              backgroundColor: palette.bg,
                              clipPath: 'polygon(0 0, 25% 0, 100% 100%, 0% 100%)',
                            }}
                          />
                        </div>
                      </div>

                      {/* Main folder face */}
                      <div
                        className="flex flex-1 flex-col justify-between px-6 pt-3 pb-6 transition-colors duration-200"
                        style={{
                          backgroundColor: palette.bg,
                          color: palette.fg,
                          borderTopRightRadius: 'var(--shape-radius-box, 0.875rem)',
                          borderBottomLeftRadius:
                            rowIndex === rows.length - 1
                              ? 'var(--shape-radius-box, 0.875rem)'
                              : '0px',
                          borderBottomRightRadius:
                            rowIndex === rows.length - 1
                              ? 'var(--shape-radius-box, 0.875rem)'
                              : '0px',
                          border: `1px solid ${
                            isSelected
                              ? 'var(--color-primary, #258185)'
                              : palette.border
                          }`,
                          boxShadow: isSelected
                            ? '0 0 0 2px color-mix(in srgb, var(--color-primary, #258185) 35%, transparent)'
                            : '0 -4px 18px color-mix(in srgb, var(--color-base-content, #1C1815) 6%, transparent)',
                        }}
                      >
                        <div className="flex items-start justify-between gap-4">
                          <h3
                            className="text-2xl font-normal tracking-tight md:text-4xl"
                            style={{ lineHeight: 1.05 }}
                          >
                            {folder.title}
                          </h3>
                          {isSelected && (
                            <span
                              className="mt-1 inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 font-mono text-[11px] font-medium uppercase"
                              style={{
                                backgroundColor: 'var(--color-primary, #258185)',
                                color: 'var(--color-primary-content, #FFFFFF)',
                              }}
                            >
                              Active
                            </span>
                          )}
                        </div>

                        {folder.subtitle && (
                          <p
                            className="mt-2 max-w-md text-xs leading-relaxed md:text-sm"
                            style={{ color: palette.mutedFg }}
                          >
                            {folder.subtitle}
                          </p>
                        )}

                        {/* Mobile compact evidence slip summary */}
                        {isMobile && slips.length > 0 && (
                          <div className="mt-3 flex flex-wrap gap-1.5">
                            {slips.map((slip) => (
                              <span
                                key={slip.id}
                                className="inline-flex items-center rounded px-2 py-0.5 font-mono text-[10px]"
                                style={{
                                  backgroundColor:
                                    'color-mix(in srgb, var(--color-base-100, #F2EAE4) 80%, transparent)',
                                  color: 'var(--color-base-content, #1C1815)',
                                  border: '1px solid var(--color-base-300, #D1C3B8)',
                                }}
                              >
                                {slip.title}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
};

const DefaultEvidenceSlip: React.FC<{ slip: ArchivalEvidenceSlip }> = ({
  slip,
}) => {
  if (slip.imageUrl) {
    return (
      <div className="relative h-full w-full">
        <img
          src={slip.imageUrl}
          alt={slip.imageAlt ?? slip.title}
          className="h-full w-full object-cover"
        />
        <div
          className="absolute inset-x-0 bottom-0 px-2 py-1.5"
          style={{
            background:
              'linear-gradient(to top, color-mix(in srgb, var(--color-neutral, #332F2B) 88%, transparent), transparent)',
            color: 'var(--color-neutral-content, #FAF2EB)',
          }}
        >
          <p className="truncate font-mono text-[10px] font-medium">
            {slip.title}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-full w-full flex-col justify-between p-2.5 text-left">
      <div className="flex items-center justify-between gap-1">
        <span
          className="truncate font-mono text-[9px] font-semibold tracking-wider uppercase"
          style={{ color: 'var(--color-primary, #258185)' }}
        >
          {slip.badge ?? slip.source ?? 'Evidence'}
        </span>
        {slip.date && (
          <span
            className="shrink-0 font-mono text-[9px]"
            style={{
              color:
                'color-mix(in srgb, var(--color-base-content, #1C1815) 55%, transparent)',
            }}
          >
            {slip.date}
          </span>
        )}
      </div>

      <div className="my-auto">
        <p className="line-clamp-2 text-xs font-medium leading-snug">
          {slip.title}
        </p>
        {slip.excerpt && (
          <p
            className="mt-1 line-clamp-3 text-[10px] leading-relaxed"
            style={{
              color:
                'color-mix(in srgb, var(--color-base-content, #1C1815) 70%, transparent)',
            }}
          >
            {slip.excerpt}
          </p>
        )}
      </div>

      <div
        className="border-t pt-1 font-mono text-[9px]"
        style={{
          borderColor: 'var(--color-base-300, #D1C3B8)',
          color:
            'color-mix(in srgb, var(--color-base-content, #1C1815) 60%, transparent)',
        }}
      >
        {slip.source ?? 'Cited record'}
      </div>
    </div>
  );
};

export default ArchivalFolderGrid;
