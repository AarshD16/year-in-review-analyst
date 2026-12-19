import React, { useMemo, useRef, useState } from 'react';
import { AlertTriangle, CheckCircle2, FileUp, Lock, Plus, Sparkles, Unlock } from 'lucide-react';
import { ReviewWorkspace } from '../types/review';
import { ArchivalContourCanvas } from '../components/ported/ArchivalContourCanvas';
import { RedactionRevealHeadline } from '../components/ported/RedactionRevealHeadline';
import { ArchivalFolderGrid, ArchivalFolderItem } from '../components/ported/ArchivalFolderGrid';
import { CoverageHeatmap } from '../components/ported/ArchivalCharts';
import { LiveAuditTicker, SynthesisStepperLoader } from '../components/ported/FindingsMotionKit';

interface ChronicleLedgerScreenProps {
  workspace: ReviewWorkspace;
  isLoading: boolean;
  errorBanner: string | null;
  onDismissError: () => void;
  onNavigateFindings: () => void;
  onIngestNoteOrFile: (payload: { filename: string; content: string; isPrivate?: boolean }) => Promise<void>;
  onLoadEdgeCasePack: () => Promise<void>;
  onResolveDuplicate: (dupId: string, resolution: 'merged_duplicate' | 'kept_distinct') => Promise<void>;
  onToggleSourcePrivacy: (sourceId: string) => Promise<void>;
  onLoadFixture: (key: 'individual-2025' | 'team-2025' | 'blank-2025') => Promise<void>;
}

export const ChronicleLedgerScreen: React.FC<ChronicleLedgerScreenProps> = ({
  workspace,
  isLoading,
  errorBanner,
  onDismissError,
  onNavigateFindings,
  onIngestNoteOrFile,
  onLoadEdgeCasePack,
  onResolveDuplicate,
  onToggleSourcePrivacy,
  onLoadFixture,
}) => {
  const [noteTitle, setNoteTitle] = useState('reflection-note.md');
  const [noteBody, setNoteBody] = useState('');
  const [notePrivate, setNotePrivate] = useState(false);
  const [selectedFolderId, setSelectedFolderId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const isEmpty = workspace.sources.length === 0;

  const folders: ArchivalFolderItem[] = useMemo(() => {
    const groups: { id: string; index: string; title: string; subtitle: string; kinds: string[]; variant: 1 | 2 | 3 }[] = [
      { id: 'fld-journals', index: '01', title: 'Journals & Notes', subtitle: 'Dated & undated reflections', kinds: ['journal', 'user_context'], variant: 1 },
      { id: 'fld-calendars', index: '02', title: 'Calendars & Leave', subtitle: 'Scheduled weekdays & capacity', kinds: ['calendar'], variant: 2 },
      { id: 'fld-csvs', index: '03', title: 'Activity & Metrics', subtitle: 'Monthly completion CSVs', kinds: ['activity_csv'], variant: 3 },
      { id: 'fld-logs', index: '04', title: 'Project & Launch Logs', subtitle: 'Milestones & approval latency', kinds: ['project_log'], variant: 2 },
      { id: 'fld-retros', index: '05', title: 'Team Retrospectives', subtitle: 'Contributor qualitative notes', kinds: ['retrospective'], variant: 1 },
    ];

    return groups.map((g, idx) => {
      const matchingSources = workspace.sources.filter((s) => g.kinds.includes(s.kind));
      const matchingEntries = workspace.entries.filter((e) => matchingSources.some((s) => s.id === e.sourceId));
      return {
        id: g.id,
        indexLabel: `${g.index} · ${matchingSources.length} FILE${matchingSources.length === 1 ? '' : 'S'}`,
        title: g.title,
        subtitle: g.subtitle,
        countLabel: `${matchingEntries.length} cited`,
        variant: g.variant,
        flexWeight: idx === 3 ? 2 : idx === 4 ? 3 : 1,
        slips: matchingEntries.slice(0, 3).map((e) => ({
          id: e.id,
          title: e.summary,
          source: e.locator,
          date: e.date || 'Undated',
          excerpt: e.rawExcerpt,
          badge: e.isPrivate ? 'PRIVATE' : e.isUserContext ? 'USER CONTEXT' : 'CITED',
        })),
      };
    });
  }, [workspace.sources, workspace.entries]);

  const selectedFolder = folders.find((f) => f.id === selectedFolderId) || null;

  const handleNoteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteBody.trim()) return;
    await onIngestNoteOrFile({
      filename: noteTitle.trim() || 'pasted-note.md',
      content: noteBody,
      isPrivate: notePrivate,
    });
    setNoteBody('');
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    await onIngestNoteOrFile({
      filename: file.name,
      content: text,
      isPrivate: notePrivate,
    });
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const auditPrompts =
    workspace.scope === 'team'
      ? [
          'Why did retros praise reviews while approval wait stayed 18.5h?',
          'Distinguish Maya & Devon notes from team-wide approval logs',
        ]
      : [
          'Why did Oct tasks drop 20 -> 10 across 20 weekdays?',
          'Apply 10 Oct leave days -> 1.0 tasks/working day verified',
          'Redact Oct 23 journal & leave rates while keeping Nov launch',
        ];

  return (
    <div className="space-y-16 pb-20">
      {/* Above-the-fold Primary Anchor Stage */}
      <section className="relative overflow-hidden border-b border-[var(--color-base-300)]">
        <ArchivalContourCanvas
          className="flex min-h-[clamp(500px,62vh,680px)] items-center px-4 py-16 sm:px-8 sm:py-24"
          lineOpacity={0.14}
          waveAmpX={28}
          waveAmpY={14}
        >
          <div className="yira-container grid gap-12 lg:grid-cols-12 lg:items-end">
            <div className="space-y-6 lg:col-span-8">
              <div className="flex flex-wrap items-baseline gap-3">
                <p className="font-mono text-xs sm:text-sm uppercase tracking-[0.16em] text-[var(--color-secondary)]">
                  Act I · {workspace.reviewYear} {workspace.scope === 'team' ? 'Team' : 'Individual'} Chronicle Ledger
                </p>
                <span className="font-script text-2xl sm:text-3xl text-[var(--color-primary)]">
                  Archival Edition
                </span>
              </div>

              <RedactionRevealHeadline
                as="h1"
                animateOnScroll={false}
                duration={0.42}
                stagger={0.09}
                className="font-display text-[clamp(3.35rem,6.5vw,6.25rem)] font-bold uppercase leading-[0.92] tracking-[0.012em] text-[var(--color-base-content)]"
              >
                Declassify your year into verifiable evidence.
              </RedactionRevealHeadline>

              <p className="max-w-[62ch] text-base sm:text-lg leading-relaxed text-[var(--color-neutral)]">
                Combine scattered journals, calendars, CSVs, and retrospectives. Challenge conclusions with your own
                context, build an editable next-year plan, and export a story that keeps private notes private.
              </p>

              <div className="space-y-4 pt-2">
                <div>
                  <button
                    type="button"
                    onClick={onNavigateFindings}
                    disabled={isEmpty}
                    className="inline-flex items-center gap-2.5 rounded-[var(--radius-field)] bg-[var(--color-primary)] px-7 py-4 text-base font-semibold text-[var(--color-primary-content)] shadow-sm transition-opacity hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <Sparkles className="h-5 w-5" />
                    {isEmpty ? 'Import Records Below to Begin' : 'Inspect Verified Findings & Q&A'}
                  </button>
                </div>
                <LiveAuditTicker prompts={auditPrompts} />
              </div>
            </div>

            <div className="rounded-[var(--radius-box)] border border-[var(--color-base-300)] bg-[var(--color-base-200)]/88 p-6 sm:p-7 lg:col-span-4">
              <p className="font-mono text-xs uppercase tracking-[0.14em] text-[var(--color-secondary)]">
                Workspace Snapshot
              </p>
              <dl className="mt-5 grid grid-cols-2 gap-5">
                <div>
                  <dt className="font-mono text-xs sm:text-sm text-[var(--color-neutral)]">Readable Sources</dt>
                  <dd className="font-serif text-4xl font-medium tabular-nums text-[var(--color-base-content)]">
                    {workspace.coverage.includedSources}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-xs sm:text-sm text-[var(--color-neutral)]">Active Findings</dt>
                  <dd className="font-serif text-4xl font-medium tabular-nums text-[var(--color-base-content)]">
                    {workspace.findings.filter((f) => f.status !== 'dismissed').length}
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-xs sm:text-sm text-[var(--color-neutral)]">Months Covered</dt>
                  <dd className="font-mono text-xl font-semibold tabular-nums text-[var(--color-secondary)]">
                    {workspace.coverage.coveredMonths.length} / 12
                  </dd>
                </div>
                <div>
                  <dt className="font-mono text-xs sm:text-sm text-[var(--color-neutral)]">Failed Inputs</dt>
                  <dd className="font-mono text-xl font-semibold tabular-nums text-[var(--color-error)]">
                    {workspace.coverage.failedSources.length}
                  </dd>
                </div>
              </dl>
            </div>
          </div>
        </ArchivalContourCanvas>
      </section>

      <div className="yira-container space-y-14 px-2 sm:px-6">
        {/* Designed State Indicators: Error Banner + Synthesis Stepper */}
        {(errorBanner || workspace.coverage.failedSources.length > 0) && (
          <div
            role="alert"
            className="flex flex-wrap items-start justify-between gap-4 rounded-[var(--radius-box)] border border-[var(--color-error)]/40 bg-[var(--color-error-content)] p-4 text-[var(--color-error)]"
          >
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
              <div className="space-y-1 text-sm">
                <p className="font-semibold">
                  {errorBanner || `${workspace.coverage.failedSources.length} unreadable file(s) excluded safely`}
                </p>
                {workspace.coverage.failedSources.map((f) => (
                  <p key={f.filename} className="font-mono text-xs">
                    {f.filename}: {f.reason}
                  </p>
                ))}
                <p className="text-xs opacity-90">Usable records remain active and ready for review.</p>
              </div>
            </div>
            {errorBanner && (
              <button
                type="button"
                onClick={onDismissError}
                className="rounded-[var(--radius-field)] border border-[var(--color-error)]/40 px-3 py-1 font-mono text-xs"
              >
                Dismiss
              </button>
            )}
          </div>
        )}

        <SynthesisStepperLoader activeStep={isLoading ? 1 : 3} isLoading={isLoading} />

        {/* Empty State vs Populated Archive */}
        {isEmpty ? (
          <section className="rounded-[var(--radius-box)] border border-dashed border-[var(--color-base-300)] bg-[var(--color-base-200)]/55 p-8 text-center sm:p-12">
            <p className="font-mono text-xs uppercase tracking-[0.16em] text-[var(--color-secondary)]">
              Empty Workspace · R1–R3
            </p>
            <h2 className="mt-2 font-serif text-3xl font-medium text-[var(--color-base-content)]">
              No records imported yet for {workspace.reviewYear}
            </h2>
            <p className="mx-auto mt-3 max-w-[54ch] text-sm leading-relaxed text-[var(--color-neutral)]">
              Even a single dated note can support a limited reflection. Paste a note below, upload a file, or load one
              of the verified Acceptance Test dossiers.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <button
                type="button"
                onClick={() => onLoadFixture('individual-2025')}
                className="rounded-[var(--radius-field)] bg-[var(--color-secondary)] px-4 py-2.5 text-xs font-medium text-[var(--color-secondary-content)]"
              >
                Load Individual Test A Dossier
              </button>
              <button
                type="button"
                onClick={() => onLoadFixture('team-2025')}
                className="rounded-[var(--radius-field)] border border-[var(--color-base-300)] bg-[var(--color-base-100)] px-4 py-2.5 text-xs font-medium text-[var(--color-base-content)]"
              >
                Load Team Retro Test B Dossier
              </button>
            </div>
          </section>
        ) : (
          <>
            {/* Stepped Archival File-Folder Source Browser */}
            <section className="space-y-6">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--color-secondary)]">
                    R2 · Traceable Evidence Archive
                  </p>
                  <h2 className="font-serif text-3xl font-medium text-[var(--color-base-content)]">
                    Stepped Source Folders
                  </h2>
                </div>
                <p className="font-mono text-xs text-[var(--color-neutral)]">
                  Hover or select a folder to inspect cited slips
                </p>
              </div>

              <ArchivalFolderGrid
                folders={folders}
                selectedId={selectedFolderId}
                onSelectFolder={(f) => setSelectedFolderId(f.id === selectedFolderId ? null : f.id)}
                steppedOverlap={false}
              />

              {selectedFolder && selectedFolder.slips && selectedFolder.slips.length > 0 && (
                <div className="rounded-[var(--radius-box)] border border-[var(--color-base-300)] bg-[var(--color-base-200)]/60 p-5">
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="font-serif text-xl font-medium text-[var(--color-base-content)]">
                      {selectedFolder.title} — Cited Slips
                    </h3>
                    <button
                      type="button"
                      onClick={() => setSelectedFolderId(null)}
                      className="font-mono text-xs text-[var(--color-neutral)] underline"
                    >
                      Close
                    </button>
                  </div>
                  <div className="grid gap-3 md:grid-cols-3">
                    {selectedFolder.slips.map((slip) => (
                      <div
                        key={slip.id}
                        className="rounded-[var(--radius-field)] border border-[var(--color-base-300)] bg-[var(--color-base-100)] p-3.5"
                      >
                        <div className="flex items-center justify-between gap-2 font-mono text-[10px] text-[var(--color-secondary)]">
                          <span>{slip.date}</span>
                          <span>{slip.badge}</span>
                        </div>
                        <p className="mt-1.5 text-sm font-medium text-[var(--color-base-content)]">{slip.title}</p>
                        <p className="mt-1 font-mono text-[11px] text-[var(--color-neutral)]">{slip.excerpt}</p>
                        <p className="mt-2 font-mono text-[10px] text-[var(--color-accent)]">{slip.source}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </section>

            {/* 12-Month Coverage Heatmap */}
            <CoverageHeatmap coverage={workspace.coverage} />
          </>
        )}

        {/* Duplicate Resolution (R3) */}
        {workspace.duplicates.length > 0 && (
          <section className="rounded-[var(--radius-box)] border border-[var(--color-warning)]/40 bg-[var(--color-warning-content)] p-5">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--color-warning)]">
              R3 · Duplicate Resolution Required
            </p>
            <div className="mt-3 space-y-3">
              {workspace.duplicates.map((dup) => (
                <div
                  key={dup.id}
                  className="flex flex-wrap items-center justify-between gap-4 rounded-[var(--radius-field)] border border-[var(--color-base-300)] bg-[var(--color-base-100)] p-4"
                >
                  <div>
                    <p className="text-sm font-semibold text-[var(--color-base-content)]">{dup.title}</p>
                    <p className="font-mono text-xs text-[var(--color-neutral)]">{dup.similarityReason}</p>
                    <p className="mt-1 font-mono text-[11px] text-[var(--color-secondary)]">
                      Status: <strong>{dup.resolution}</strong>
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => onResolveDuplicate(dup.id, 'merged_duplicate')}
                      className="rounded-[var(--radius-field)] bg-[var(--color-secondary)] px-3 py-1.5 text-xs font-medium text-[var(--color-secondary-content)]"
                    >
                      Count Once (Merge)
                    </button>
                    <button
                      type="button"
                      onClick={() => onResolveDuplicate(dup.id, 'kept_distinct')}
                      className="rounded-[var(--radius-field)] border border-[var(--color-base-300)] px-3 py-1.5 text-xs text-[var(--color-base-content)]"
                    >
                      Keep Distinct
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Calm Intake Form & Source Privacy Ledger */}
        <section className="grid gap-8 lg:grid-cols-12">
          <form
            onSubmit={handleNoteSubmit}
            className="space-y-4 rounded-[var(--radius-box)] border border-[var(--color-base-300)] bg-[var(--color-base-100)] p-6 lg:col-span-5"
          >
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--color-secondary)]">
                R2 · Add Evidence
              </p>
              <h3 className="font-serif text-2xl font-medium text-[var(--color-base-content)]">
                Paste Note or Upload File
              </h3>
            </div>

            <div>
              <label htmlFor="note-title" className="block font-mono text-xs text-[var(--color-neutral)]">
                Source Name
              </label>
              <input
                id="note-title"
                type="text"
                value={noteTitle}
                onChange={(e) => setNoteTitle(e.target.value)}
                className="mt-1 w-full rounded-[var(--radius-field)] border border-[var(--color-base-300)] bg-[var(--color-base-100)] px-3 py-2 text-sm text-[var(--color-base-content)]"
              />
            </div>

            <div>
              <label htmlFor="note-body" className="block font-mono text-xs text-[var(--color-neutral)]">
                Dated or Undated Passage (ISO YYYY-MM-DD optional)
              </label>
              <textarea
                id="note-body"
                rows={4}
                value={noteBody}
                onChange={(e) => setNoteBody(e.target.value)}
                placeholder="e.g. 2025-06-12: Shipped design system cleanup ahead of schedule."
                className="mt-1 w-full rounded-[var(--radius-field)] border border-[var(--color-base-300)] bg-[var(--color-base-100)] px-3 py-2 text-sm text-[var(--color-base-content)]"
              />
            </div>

            <label className="flex items-center gap-2 text-xs text-[var(--color-neutral)]">
              <input
                type="checkbox"
                checked={notePrivate}
                onChange={(e) => setNotePrivate(e.target.checked)}
                className="h-4 w-4 accent-[var(--color-primary)]"
              />
              Mark private immediately (excluded from shareable story)
            </label>

            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-[var(--radius-field)] bg-[var(--color-secondary)] px-4 py-2 text-xs font-medium text-[var(--color-secondary-content)]"
              >
                <Plus className="h-3.5 w-3.5" /> Add Note
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".md,.txt,.csv,.ics,.json,.corrupt"
                onChange={handleFileChange}
                className="hidden"
                aria-label="Upload record file"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-[var(--radius-field)] border border-[var(--color-base-300)] px-3.5 py-2 text-xs font-medium text-[var(--color-base-content)] hover:bg-[var(--color-base-200)]"
              >
                <FileUp className="h-3.5 w-3.5" /> Upload File
              </button>
              <button
                type="button"
                onClick={onLoadEdgeCasePack}
                className="inline-flex items-center gap-1.5 rounded-[var(--radius-field)] border border-[var(--color-base-300)] px-3.5 py-2 text-xs font-medium text-[var(--color-accent)] hover:bg-[var(--color-base-200)]"
              >
                Load R1–R4 Edge-Case Pack
              </button>
            </div>
          </form>

          {/* Source Privacy & Status Table */}
          <div className="rounded-[var(--radius-box)] border border-[var(--color-base-300)] bg-[var(--color-base-100)] p-6 lg:col-span-7">
            <div className="mb-4 flex items-center justify-between gap-2">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--color-secondary)]">
                  R4 &amp; R11 · Source Privacy Ledger
                </p>
                <h3 className="font-serif text-2xl font-medium text-[var(--color-base-content)]">
                  Included Sources ({workspace.sources.length})
                </h3>
              </div>
            </div>

            {workspace.sources.length === 0 ? (
              <p className="font-mono text-xs text-[var(--color-neutral)]">No sources loaded.</p>
            ) : (
              <div className="divide-y divide-[var(--color-base-300)]">
                {workspace.sources.map((src) => (
                  <div key={src.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-semibold text-[var(--color-base-content)]">
                          {src.filename}
                        </span>
                        <span className="rounded-[var(--radius-selector)] bg-[var(--color-base-200)] px-2 py-0.5 font-mono text-[10px] uppercase text-[var(--color-secondary)]">
                          {src.kind}
                        </span>
                        {src.status === 'unreadable' ? (
                          <span className="font-mono text-[10px] font-semibold text-[var(--color-error)]">
                            UNREADABLE
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 font-mono text-[10px] text-[var(--color-success)]">
                            <CheckCircle2 className="h-3 w-3" /> {src.entryCount} entry
                          </span>
                        )}
                      </div>
                      {src.contributor && (
                        <p className="mt-0.5 font-mono text-[11px] text-[var(--color-neutral)]">
                          Contributor: {src.contributor}
                        </p>
                      )}
                    </div>

                    {src.status !== 'unreadable' && (
                      <button
                        type="button"
                        onClick={() => onToggleSourcePrivacy(src.id)}
                        className={`inline-flex items-center gap-1.5 rounded-[var(--radius-field)] border px-3 py-1.5 font-mono text-xs transition-colors ${
                          src.isPrivate
                            ? 'border-[var(--color-accent)] bg-[var(--color-accent)] text-[var(--color-accent-content)]'
                            : 'border-[var(--color-base-300)] bg-[var(--color-base-200)]/60 text-[var(--color-base-content)]'
                        }`}
                      >
                        {src.isPrivate ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
                        {src.isPrivate ? 'Private' : 'Shareable'}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
