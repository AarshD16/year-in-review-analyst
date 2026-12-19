import React, { useMemo, useState } from 'react';
import { Bookmark, Download, Eye, Lock, Sparkles } from 'lucide-react';
import { ReviewScope, ShareableStory } from '../types/review';

export type StoryTemplateId =
  | 'morning-chronicle'
  | 'studio-monitor'
  | 'directors-chair'
  | 'desk-victory';

interface ShareableStoryStudioProps {
  story: ShareableStory;
  reviewYear: number;
  scope: ReviewScope;
  onOpenExportModal: () => void;
  onRunAiStory?: () => Promise<void>;
}

const TEMPLATES: {
  id: StoryTemplateId;
  label: string;
  subtitle: string;
  image: string;
}[] = [
  {
    id: 'morning-chronicle',
    label: '01 · Morning Chronicle',
    subtitle: 'Frosted editorial glass card over warm sunlight',
    image: '/story-assets/mascot-morning-tea.jpg',
  },
  {
    id: 'studio-monitor',
    label: '02 · Studio Monitor',
    subtitle: 'Warm gallery poster with CRT verification monitor',
    image: '/story-assets/mascot-studio-monitor.jpg',
  },
  {
    id: 'directors-chair',
    label: "03 · Director's Chair",
    subtitle: 'Monumental magazine cover with scanline backdrop',
    image: '/story-assets/mascot-directors-chair.jpg',
  },
  {
    id: 'desk-victory',
    label: '04 · Desk Victory',
    subtitle: 'Bright minimalist studio feature & 3-pillar strip',
    image: '/story-assets/mascot-desk-victory.jpg',
  },
];

async function exportStoryPosterPng(params: {
  template: StoryTemplateId;
  imageSrc: string;
  headline: string;
  signOff: string;
  year: number;
  leadBody: string;
  secondaryBody: string;
  isLocked: boolean;
}) {
  if (typeof document === 'undefined') return;
  await document.fonts?.ready;

  const canvas = document.createElement('canvas');
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // Base Warm Parchment fill
  ctx.fillStyle = '#F2EAE4';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const img = new Image();
  img.crossOrigin = 'anonymous';
  await new Promise<void>((resolve) => {
    img.onload = () => resolve();
    img.onerror = () => resolve();
    img.src = params.imageSrc;
  });

  if (img.naturalWidth > 0) {
    const scale = Math.max(canvas.width / img.naturalWidth, canvas.height / img.naturalHeight);
    const dw = img.naturalWidth * scale;
    const dh = img.naturalHeight * scale;
    const dx = (canvas.width - dw) / 2;
    const dy = (canvas.height - dh) / 2;
    ctx.drawImage(img, dx, dy, dw, dh);
  }

  // Editorial header overlay card for crisp legibility
  ctx.fillStyle = params.template === 'morning-chronicle' ? 'rgba(28, 24, 21, 0.84)' : 'rgba(242, 234, 228, 0.90)';
  ctx.fillRect(64, 64, canvas.width - 128, 360);

  const ink = params.template === 'morning-chronicle' ? '#FAF2EB' : '#1C1815';
  const accent = '#258185';

  ctx.fillStyle = accent;
  ctx.font = '600 28px "Space Grotesk", sans-serif';
  ctx.fillText(`${params.year} ALMANAK · SHAREABLE EDITION`, 104, 128);

  ctx.fillStyle = ink;
  ctx.font = '700 84px "Mango Grotesque", "Space Grotesk", sans-serif';
  ctx.fillText(params.headline.slice(0, 34).toUpperCase(), 104, 224);

  ctx.fillStyle = ink;
  ctx.font = '400 28px "Space Grotesk", sans-serif';
  const bodyLine = params.isLocked
    ? 'All remaining sections are marked private.'
    : params.leadBody.slice(0, 95);
  ctx.fillText(bodyLine, 104, 290);

  ctx.fillStyle = accent;
  ctx.font = '400 44px "Creme Espana", cursive';
  ctx.fillText(params.signOff, 104, 370);

  const url = canvas.toDataURL('image/png');
  const a = document.createElement('a');
  a.href = url;
  a.download = `almanak-${params.year}-${params.template}.png`;
  a.click();
}

export const ShareableStoryStudio: React.FC<ShareableStoryStudioProps> = ({
  story,
  reviewYear,
  scope,
  onOpenExportModal,
  onRunAiStory,
}) => {
  const [activeTemplate, setActiveTemplate] = useState<StoryTemplateId>('morning-chronicle');
  const [customHeadline, setCustomHeadline] = useState('');
  const [customSignOff, setCustomSignOff] = useState(
    scope === 'team' ? 'Platform Team Chronicle' : 'Verified Personal Archive'
  );
  const [exportingPng, setExportingPng] = useState(false);
  const [generatingAi, setGeneratingAi] = useState(false);

  const publicSections = useMemo(
    () => story.sections.filter((s) => !s.isRedacted),
    [story.sections]
  );

  const isLocked = Boolean(story.emptyReason) || publicSections.length === 0;
  const leadSection = publicSections[0];
  const secondarySection = publicSections[1];

  const defaultHeadline =
    leadSection?.heading || `${reviewYear} Verified Chronicle`;
  const effectiveHeadline = customHeadline.trim() || defaultHeadline;

  const activeMeta = TEMPLATES.find((t) => t.id === activeTemplate) ?? TEMPLATES[0];

  const handleDownloadPng = async () => {
    setExportingPng(true);
    try {
      await exportStoryPosterPng({
        template: activeTemplate,
        imageSrc: activeMeta.image,
        headline: effectiveHeadline,
        signOff: customSignOff,
        year: reviewYear,
        leadBody: leadSection?.body || '',
        secondaryBody: secondarySection?.body || '',
        isLocked,
      });
    } finally {
      setExportingPng(false);
    }
  };

  return (
    <section className="rounded-[var(--radius-box)] border border-[var(--color-base-300)] bg-[var(--color-base-100)] p-6 sm:p-8">
      {/* Studio Header & Template Switcher */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[var(--color-base-300)] pb-5">
        <div>
          <div className="flex flex-wrap items-baseline gap-3">
            <p className="font-mono text-xs uppercase tracking-[0.14em] text-[var(--color-secondary)]">
              R10–R11 · Mascot Shareable Story Studio
            </p>
            <span className="font-script text-2xl text-[var(--color-primary)]">
              Editorial Poster Editions
            </span>
          </div>
          <h2 className="mt-1 font-display text-4xl sm:text-5xl font-bold uppercase leading-[0.94] text-[var(--color-base-content)]">
            Preview &amp; Export Your Shareable Story
          </h2>
        </div>

        <div className="flex flex-wrap gap-2.5">
          {onRunAiStory && (
            <button
              type="button"
              disabled={generatingAi || isLocked}
              onClick={async () => {
                setGeneratingAi(true);
                try {
                  await onRunAiStory();
                } finally {
                  setGeneratingAi(false);
                }
              }}
              className="inline-flex items-center gap-2 rounded-[var(--radius-field)] border border-[var(--color-accent)]/40 bg-[var(--color-base-200)] px-4 py-2.5 text-sm font-medium text-[var(--color-accent)] hover:bg-[var(--color-base-300)]/50 disabled:opacity-50"
            >
              <Sparkles className="h-4 w-4" />
              {generatingAi ? 'Generating AI Story…' : 'Generate AI Story Copy'}
            </button>
          )}
          <button
            type="button"
            onClick={handleDownloadPng}
            disabled={exportingPng || isLocked}
            className="inline-flex items-center gap-2 rounded-[var(--radius-field)] border border-[var(--color-base-300)] bg-[var(--color-base-200)] px-4 py-2.5 text-sm font-medium text-[var(--color-base-content)] hover:bg-[var(--color-base-300)]/50 disabled:opacity-50"
          >
            <Download className="h-4 w-4" />
            {exportingPng ? 'Rendering PNG…' : 'Download Poster PNG'}
          </button>
          <button
            type="button"
            onClick={onOpenExportModal}
            className="inline-flex items-center gap-2 rounded-[var(--radius-field)] bg-[var(--color-primary)] px-5 py-2.5 text-sm font-semibold text-[var(--color-primary-content)] shadow-sm hover:opacity-95"
          >
            <Eye className="h-4 w-4" />
            Inspect Recipient Copy &amp; Export
          </button>
        </div>
      </div>

      {/* 4 Reference Template Selector Pills */}
      <div
        className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
        role="tablist"
        aria-label="Shareable story poster templates"
      >
        {TEMPLATES.map((tpl) => {
          const active = tpl.id === activeTemplate;
          return (
            <button
              key={tpl.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setActiveTemplate(tpl.id)}
              className={`rounded-[var(--radius-field)] border p-3.5 text-left transition-colors ${
                active
                  ? 'border-[var(--color-neutral)] bg-[var(--color-neutral)] text-[var(--color-neutral-content)]'
                  : 'border-[var(--color-base-300)] bg-[var(--color-base-200)]/55 text-[var(--color-base-content)] hover:bg-[var(--color-base-200)]'
              }`}
            >
              <div className="text-sm font-semibold">{tpl.label}</div>
              <div className={`mt-0.5 text-xs ${active ? 'opacity-85' : 'text-[var(--color-neutral)]'}`}>
                {tpl.subtitle}
              </div>
            </button>
          );
        })}
      </div>

      {/* Live Wording Customization + Poster Canvas */}
      <div className="mt-8 grid gap-8 lg:grid-cols-12 lg:items-start">
        {/* Left: Editable Story Wording & Public Inclusion Summary (R10) */}
        <div className="space-y-5 rounded-[var(--radius-box)] border border-[var(--color-base-300)] bg-[var(--color-base-200)]/50 p-5 lg:col-span-4">
          <div>
            <p className="font-mono text-xs uppercase tracking-wider text-[var(--color-secondary)]">
              R10 · Customize Story Wording
            </p>
            <p className="mt-1 text-sm text-[var(--color-neutral)]">
              Tailor the poster headline and signature. Private items are automatically stripped.
            </p>
          </div>

          <div>
            <label htmlFor="story-headline-input" className="block text-xs font-medium text-[var(--color-base-content)]">
              Poster Headline
            </label>
            <input
              id="story-headline-input"
              type="text"
              value={customHeadline}
              onChange={(e) => setCustomHeadline(e.target.value)}
              placeholder={defaultHeadline}
              className="mt-1.5 w-full rounded-[var(--radius-field)] border border-[var(--color-base-300)] bg-[var(--color-base-100)] px-3.5 py-2.5 text-sm text-[var(--color-base-content)]"
            />
          </div>

          <div>
            <label htmlFor="story-signoff-input" className="block text-xs font-medium text-[var(--color-base-content)]">
              Signature Flourish
            </label>
            <input
              id="story-signoff-input"
              type="text"
              value={customSignOff}
              onChange={(e) => setCustomSignOff(e.target.value)}
              className="mt-1.5 w-full rounded-[var(--radius-field)] border border-[var(--color-base-300)] bg-[var(--color-base-100)] px-3.5 py-2.5 text-sm text-[var(--color-base-content)]"
            />
          </div>

          <div className="rounded-[var(--radius-field)] border border-[var(--color-base-300)] bg-[var(--color-base-100)] p-4 text-xs space-y-2">
            <div className="flex items-center justify-between font-semibold text-[var(--color-base-content)]">
              <span>Public Sections Included</span>
              <span className="text-[var(--color-primary)]">{publicSections.length}</span>
            </div>
            <div className="flex items-center justify-between text-[var(--color-neutral)]">
              <span>Private / Derived Redacted</span>
              <span>{story.redactedItems.length}</span>
            </div>
          </div>
        </div>

        {/* Right: The Rendered Editorial Poster */}
        <div className="lg:col-span-8">
          <div
            data-testid="shareable-story-poster"
            className="mx-auto w-full max-w-2xl overflow-hidden rounded-[var(--radius-box)] border border-[var(--color-base-300)] shadow-lg"
          >
            {/* TEMPLATE 1: MORNING CHRONICLE (Reference: 5af11341...) */}
            {activeTemplate === 'morning-chronicle' && (
              <div className="relative aspect-[4/5] w-full overflow-hidden bg-[var(--color-base-200)]">
                <img
                  src="/story-assets/mascot-morning-tea.jpg"
                  alt="Mascot seated holding warm tea"
                  className="h-full w-full object-cover object-center"
                />
                <div className="absolute inset-x-5 top-5 flex justify-center sm:inset-x-8 sm:top-8">
                  <div className="w-full rounded-2xl border border-white/15 bg-[#1C1815]/80 p-5 text-[#FAF2EB] backdrop-blur-md sm:p-7">
                    <div className="flex items-center justify-between gap-2 text-xs text-[#E6DAD1]/80">
                      <div className="flex items-center gap-3">
                        <span>Chronicle</span>
                        <span>Evidence</span>
                        <span className="rounded border border-[#E6DAD1]/45 px-2 py-0.5 text-[11px] font-medium text-[#FAF2EB]">
                          Verified {reviewYear}
                        </span>
                      </div>
                      <Bookmark className="h-4 w-4 text-[#FAF2EB]" />
                    </div>

                    <div className="mt-5 grid gap-5 sm:grid-cols-12 sm:items-start">
                      <div className="space-y-3 sm:col-span-5">
                        <h3 className="font-display text-4xl sm:text-5xl font-bold uppercase leading-[0.9] text-[#FAF2EB]">
                          {effectiveHeadline}
                        </h3>
                        <span className="inline-block rounded-full border border-[#E6DAD1]/60 px-3.5 py-1 text-[11px] uppercase tracking-[0.2em] text-[#E6DAD1]">
                          {reviewYear} · PUBLIC
                        </span>
                      </div>
                      <div className="space-y-3 text-sm leading-relaxed text-[#F2EAE4]/95 sm:col-span-7">
                        {isLocked ? (
                          <p className="flex items-center gap-2 text-[#E6DAD1]">
                            <Lock className="h-4 w-4 shrink-0" />
                            {story.emptyReason}
                          </p>
                        ) : (
                          <>
                            <p>{leadSection?.body}</p>
                            {secondarySection && <p className="text-[#E6DAD1]/90">{secondarySection.body}</p>}
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="absolute inset-x-0 bottom-4 text-center">
                  <span className="rounded-full bg-[#1C1815]/65 px-4 py-1 text-xs text-[#FAF2EB] backdrop-blur-sm">
                    archive by <span className="font-script text-lg text-[#FAF2EB] ml-1">{customSignOff}</span>
                  </span>
                </div>
              </div>
            )}

            {/* TEMPLATE 2: STUDIO MONITOR POSTER (Reference: 8afb6f5c...) */}
            {activeTemplate === 'studio-monitor' && (
              <div className="relative flex min-h-[620px] flex-col justify-between bg-[#F2EAE4] p-6 text-[#1C1815] sm:p-8">
                <div className="flex justify-center">
                  <span className="rounded-full border border-[#1C1815]/30 px-4 py-1 text-xs font-medium text-[#1C1815]">
                    almanak.archive · {reviewYear}
                  </span>
                </div>

                <div className="relative my-4 grid gap-6 sm:grid-cols-12 sm:items-center">
                  <div className="z-10 space-y-2 sm:col-span-6">
                    <h3 className="font-display text-5xl sm:text-6xl font-bold uppercase leading-[0.88] text-[#1C1815]">
                      {effectiveHeadline}
                    </h3>
                    <p className="font-script text-3xl text-[#258185]">{customSignOff}</p>
                  </div>

                  <div className="z-10 flex items-center gap-2 sm:col-span-6 sm:justify-end">
                    <Sparkles className="h-7 w-7 text-[#258185]" />
                    <div className="text-right">
                      <div className="text-xs uppercase tracking-widest text-[#6B6B49]">Verified Public</div>
                      <div className="font-display text-2xl font-bold uppercase text-[#1C1815]">
                        {publicSections.length} CHAPTERS
                      </div>
                    </div>
                  </div>

                  <div className="sm:col-span-7">
                    <img
                      src="/story-assets/mascot-studio-monitor.jpg"
                      alt="Mascot seated facing studio monitor"
                      className="h-80 w-full rounded-[var(--radius-box)] object-cover object-center sm:h-96"
                    />
                  </div>

                  <div className="space-y-3 text-sm leading-relaxed text-[#332F2B] sm:col-span-5">
                    {isLocked ? (
                      <p className="rounded-[var(--radius-field)] border border-[#D1C3B8] bg-[#E6DAD1]/70 p-3">
                        {story.emptyReason}
                      </p>
                    ) : (
                      <>
                        <p className="font-medium text-[#1C1815]">{leadSection?.body}</p>
                        {secondarySection && <p className="text-[#258185] font-medium">{secondarySection.body}</p>}
                      </>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#D1C3B8] pt-4 text-xs text-[#6B6B49]">
                  <span className="rounded bg-[#258185] px-2.5 py-1 font-semibold text-white">Share-Safe</span>
                  <span>Zero Private Leakage · {reviewYear} Edition</span>
                </div>
              </div>
            )}

            {/* TEMPLATE 3: DIRECTOR'S CHAIR COVER (Reference: c1ed6418...) */}
            {activeTemplate === 'directors-chair' && (
              <div
                className="relative flex min-h-[640px] flex-col justify-between overflow-hidden bg-[#F2EAE4] p-6 text-[#1C1815] sm:p-8"
                style={{
                  backgroundImage:
                    'repeating-linear-gradient(to bottom, transparent, transparent 10px, rgba(209,195,184,0.22) 10px, rgba(209,195,184,0.22) 11px)',
                }}
              >
                <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.18em] text-[#6B6B49]">
                  <span>Archival Review</span>
                  <span>@{scope}-chronicle</span>
                  <span>{reviewYear} Edition</span>
                </div>

                <div className="relative my-4 flex items-center justify-center">
                  {/* Giant Monumental Year Numerals Behind Mascot */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 flex items-center justify-center font-display text-[11rem] sm:text-[15rem] font-black leading-none tracking-tight text-[#258185]/22 select-none"
                  >
                    {reviewYear}
                  </div>

                  <div className="relative z-10 grid w-full gap-4 sm:grid-cols-12 sm:items-center">
                    <div className="space-y-2 sm:col-span-4">
                      <p className="font-display text-3xl font-bold uppercase leading-[0.95] text-[#1C1815]">
                        <span className="bg-[#1C1815] px-2 py-0.5 text-[#FAF2EB]">VERIFIED</span>{' '}
                        {effectiveHeadline}
                      </p>
                      <p className="font-script text-2xl text-[#258185]">{customSignOff}</p>
                    </div>

                    <div className="sm:col-span-4">
                      <img
                        src="/story-assets/mascot-directors-chair.jpg"
                        alt="Mascot seated in director's chair holding teal mug"
                        className="mx-auto h-80 w-full rounded-[var(--radius-box)] object-cover object-top shadow-md sm:h-96"
                      />
                    </div>

                    <div className="space-y-3 sm:col-span-4">
                      {isLocked ? (
                        <p className="border-b border-[#1C1815]/30 pb-2 text-xs text-[#332F2B]">
                          {story.emptyReason}
                        </p>
                      ) : (
                        publicSections.slice(0, 2).map((sec) => (
                          <div key={sec.id} className="border-b border-[#1C1815]/25 pb-2">
                            <div className="text-[11px] font-semibold uppercase tracking-wider text-[#258185]">
                              {sec.heading}
                            </div>
                            <p className="mt-1 text-xs leading-relaxed text-[#1C1815]">{sec.body}</p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.18em] text-[#6B6B49]">
                  <span>Privacy Audited</span>
                  <span>{publicSections.length} Public Blocks</span>
                  <span>{story.redactedItems.length} Redacted</span>
                </div>
              </div>
            )}

            {/* TEMPLATE 4: DESK VICTORY MAGAZINE (Reference: ec34cd07...) */}
            {activeTemplate === 'desk-victory' && (
              <div className="flex min-h-[640px] flex-col justify-between bg-[#F2EAE4] p-6 text-[#1C1815] sm:p-8">
                <div className="flex items-center justify-between text-[11px] uppercase tracking-[0.18em] text-[#6B6B49]">
                  <span>{scope === 'team' ? 'Team Retrospective' : 'Personal Chronicle'}</span>
                  <span>Share-Safe Summary</span>
                </div>

                <div className="mt-4 space-y-2">
                  <h3 className="font-display text-5xl sm:text-6xl font-extrabold uppercase leading-[0.9] text-[#1C1815]">
                    {effectiveHeadline}{' '}
                    <span className="text-[#258185]">100% CITED</span>
                  </h3>
                  <p className="font-script text-3xl text-[#6B6B49]">{customSignOff}</p>
                </div>

                <div className="my-5 overflow-hidden rounded-[var(--radius-box)] border border-[#D1C3B8]">
                  <img
                    src="/story-assets/mascot-desk-victory.jpg"
                    alt="Mascot kicked back at minimalist studio desk"
                    className="h-72 w-full object-cover object-center sm:h-80"
                  />
                </div>

                <div className="grid gap-4 border-t border-[#D1C3B8] pt-4 sm:grid-cols-3">
                  {isLocked ? (
                    <div className="sm:col-span-3 text-sm text-[#85241D]">{story.emptyReason}</div>
                  ) : (
                    <>
                      <div>
                        <div className="font-display text-2xl font-bold text-[#1C1815]">✱ MILESTONE</div>
                        <p className="mt-1 text-xs leading-relaxed text-[#332F2B]">
                          {leadSection?.body || 'Verified annual milestone.'}
                        </p>
                      </div>
                      <div>
                        <div className="font-display text-2xl font-bold text-[#258185]">✦ PRIVACY</div>
                        <p className="mt-1 text-xs leading-relaxed text-[#332F2B]">
                          {story.redactedItems.length} private item(s) omitted before export.
                        </p>
                      </div>
                      <div>
                        <div className="font-display text-2xl font-bold text-[#1C1815]">&amp; NEXT YEAR</div>
                        <p className="mt-1 text-xs leading-relaxed text-[#332F2B]">
                          {secondarySection?.body || 'Realistic, measure-backed commitments.'}
                        </p>
                      </div>
                    </>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
