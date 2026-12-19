import React, { useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, EyeOff, MessageSquare, RotateCcw, Send } from 'lucide-react';
import { ReviewWorkspace } from '../types/review';
import { ComposedEvidenceTimeline, FindingRingChart, PlanNotchGauge } from '../components/ported/ArchivalCharts';
import { RevisionControlPill } from '../components/ported/RevisionControlPill';
import {
  CitationAccordion,
  GooeySettleText,
  LeaveDayCodeSlots,
  MaskedEditorialLineRise,
  ProvenanceRibbon,
  RefineFrame,
  TabularCounter,
  ThoughtLine,
} from '../components/ported/FindingsMotionKit';

interface EvidenceAndPlanScreenProps {
  workspace: ReviewWorkspace;
  onAskQuestion: (q: string) => Promise<void>;
  onApplyLeaveDays: (days: number, note?: string) => Promise<void>;
  onApplyTeamClarification: (note: string) => Promise<void>;
  onToggleFindingDismiss: (findingId: string) => Promise<void>;
  onUpdatePlanAction: (
    actionId: string,
    patch: Partial<{ title: string; firstStep: string; owner: string; status: 'edited' | 'removed' }>
  ) => Promise<void>;
  onRunAiAnalysis?: () => Promise<void>;
  onNavigateStory: () => void;
}

export const EvidenceAndPlanScreen: React.FC<EvidenceAndPlanScreenProps> = ({
  workspace,
  onAskQuestion,
  onApplyLeaveDays,
  onApplyTeamClarification,
  onToggleFindingDismiss,
  onUpdatePlanAction,
  onRunAiAnalysis,
  onNavigateStory,
}) => {
  const [questionInput, setQuestionInput] = useState('');
  const [aiAnalyzing, setAiAnalyzing] = useState(false);
  const [clarificationInput, setClarificationInput] = useState('');
  const [editingPlanId, setEditingPlanId] = useState<string | null>(null);
  const [planDraftTitle, setPlanDraftTitle] = useState('');
  const [planDraftOwner, setPlanDraftOwner] = useState('');
  const qaRef = useRef<HTMLDivElement | null>(null);

  const isTeam = workspace.scope === 'team';
  const octWorkdays = Math.max(1, 20 - workspace.octoberLeaveDays);
  const octPace = Number((10 / octWorkdays).toFixed(1));

  const handleQuestionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!questionInput.trim()) return;
    await onAskQuestion(questionInput);
    setQuestionInput('');
  };

  const handleClarificationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clarificationInput.trim()) return;
    await onApplyTeamClarification(clarificationInput);
    setClarificationInput('');
  };

  const ribbonItems = [
    `REVISION v${workspace.revisionVersion}`,
    `${workspace.findings.filter((f) => f.status !== 'dismissed').length} VERIFIED FINDINGS`,
    isTeam
      ? `APPROVAL LOGS 18.4h–18.6h${workspace.teamClarificationNote ? ' · CLARIFICATION APPLIED' : ''}`
      : `OCT PACE ${octPace.toFixed(1)}/DAY (${workspace.octoberLeaveDays} LEAVE DAYS)`,
    `PRIVACY REDACTION READY`,
  ];

  return (
    <div className="space-y-14 pb-20">
      {/* Above-the-fold Primary Anchor */}
      <section className="border-b border-[var(--color-base-300)] bg-[var(--color-base-100)] px-4 py-14 sm:px-8 sm:py-20">
        <div className="yira-container flex flex-wrap items-end justify-between gap-8">
          <div className="max-w-3xl space-y-4">
            <div className="flex flex-wrap items-baseline gap-3">
              <p className="font-mono text-xs sm:text-sm uppercase tracking-[0.16em] text-[var(--color-secondary)]">
                Act II · Findings, Revisions &amp; Next-Year Plan
              </p>
              <span className="font-script text-2xl sm:text-3xl text-[var(--color-primary)]">
                verified &amp; personal
              </span>
            </div>
            <MaskedEditorialLineRise
              lines={
                isTeam
                  ? ['Traceable team outcomes,', 'distinct from single voices.']
                  : ['Every pattern cited,', 'every revision propagated.']
              }
              className="font-display text-[clamp(3.15rem,5.8vw,5.4rem)] font-bold uppercase leading-[0.94] tracking-[0.012em] text-[var(--color-base-content)]"
            />
            <p className="max-w-[60ch] text-base sm:text-lg leading-relaxed text-[var(--color-neutral)]">
              Observations remain separated from interpretations. Challenge any claim or supply missing context below to
              watch metrics, plans, and the shareable story update together.
            </p>
          </div>
          <button
            type="button"
            onClick={() => qaRef.current?.scrollIntoView({ behavior: 'smooth' })}
            className="inline-flex items-center gap-2.5 rounded-[var(--radius-field)] bg-[var(--color-primary)] px-7 py-4 text-base font-semibold text-[var(--color-primary-content)] shadow-sm hover:opacity-95"
          >
            <MessageSquare className="h-5 w-5" />
            Ask or Challenge Findings
          </button>
        </div>
      </section>

      <ProvenanceRibbon items={ribbonItems} />

      <div className="yira-container space-y-14 px-2 sm:px-6">
        {/* Reversible Evidence Timeline + Blooming Corner Revision Pill */}
        <section className="relative rounded-[var(--radius-box)] border border-[var(--color-base-300)] bg-[var(--color-base-100)] p-6">
          <div className="mb-6 flex flex-wrap items-start justify-between gap-4 pr-32">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--color-secondary)]">
                R6 · Reversible Evidence Timeline
              </p>
              <h2 className="font-serif text-2xl font-medium text-[var(--color-base-content)]">
                {isTeam ? 'Retro Sentiment vs. Approval Latency Log' : 'Monthly Totals vs. Working-Day Pace'}
              </h2>
            </div>
            {!isTeam && (
              <div className="flex items-center gap-4 rounded-[var(--radius-field)] border border-[var(--color-base-300)] bg-[var(--color-base-200)]/60 px-4 py-2">
                <div>
                  <div className="font-mono text-[10px] uppercase text-[var(--color-secondary)]">Oct Working Pace</div>
                  <div className="text-xl font-semibold text-[var(--color-primary)]">
                    <TabularCounter value={octPace} suffix=" / day" />
                  </div>
                </div>
                <div className="h-8 w-px bg-[var(--color-base-300)]" />
                <div>
                  <div className="font-mono text-[10px] uppercase text-[var(--color-neutral)]">Raw Monthly</div>
                  <div className="font-mono text-sm font-semibold tabular-nums text-[var(--color-base-content)]">
                    20 Sep · 10 Oct
                  </div>
                </div>
              </div>
            )}
          </div>

          {!isTeam && (
            <RevisionControlPill
              positioning="absolute"
              closedLabel="Revise Lens"
              title="Timeline Context"
              subtitle="Apply leave days without altering raw monthly totals."
              leaveDays={workspace.octoberLeaveDays}
              onLeaveDaysChange={(days) => onApplyLeaveDays(days)}
              items={[
                {
                  id: 'raw',
                  label: 'Raw Counts (0 Leave)',
                  meta: '20 -> 10 (-50%)',
                  active: workspace.octoberLeaveDays === 0,
                  onSelect: () => onApplyLeaveDays(0),
                },
                {
                  id: 'leave-10',
                  label: '10 Oct Leave Days',
                  meta: '1.0 / working day',
                  active: workspace.octoberLeaveDays === 10,
                  onSelect: () => onApplyLeaveDays(10, 'Ten October weekdays were leave days with no work.'),
                },
              ]}
            />
          )}

          <ComposedEvidenceTimeline
            timeline={workspace.timeline}
            scope={workspace.scope}
            octoberLeaveDays={workspace.octoberLeaveDays}
          />
        </section>

        {/* Findings Bento Ledger */}
        <section className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--color-secondary)]">
                R5–R6 · Synthesized Findings
              </p>
              <h2 className="font-serif text-3xl font-medium text-[var(--color-base-content)]">
                Patterns, Turning Points &amp; Blind Spots
              </h2>
            </div>
            {onRunAiAnalysis && (
              <button
                type="button"
                disabled={aiAnalyzing}
                onClick={async () => {
                  setAiAnalyzing(true);
                  try {
                    await onRunAiAnalysis();
                  } finally {
                    setAiAnalyzing(false);
                  }
                }}
                className="rounded-[var(--radius-field)] border border-[var(--color-accent)]/40 bg-[var(--color-base-200)] px-4 py-2 text-xs font-semibold text-[var(--color-accent)] hover:bg-[var(--color-base-200)]/80 disabled:opacity-60"
              >
                {aiAnalyzing ? 'Analyzing with Gemini 4 Hydrogen…' : 'Analyze Report with Gemini AI'}
              </button>
            )}
          </div>

          {workspace.aiReportSummary && (
            <div className="rounded-[var(--radius-box)] border border-[var(--color-accent)]/35 bg-[var(--color-base-200)]/65 p-5">
              <div className="mb-1.5 flex items-center justify-between gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--color-accent)]">
                <span>AI Executive Synthesis</span>
                <span className="font-mono text-[11px]">
                  {workspace.aiProviderMeta?.model || 'gemini-4-hydrogen'} ·{' '}
                  {workspace.aiProviderMeta?.live ? 'LIVE' : 'GROUNDED FALLBACK'}
                </span>
              </div>
              <p className="text-sm leading-relaxed text-[var(--color-base-content)]">{workspace.aiReportSummary}</p>
            </div>
          )}

          <div className="grid gap-6 md:grid-cols-2">
            {workspace.findings.map((finding) => (
              <RefineFrame
                key={finding.id}
                state={finding.status}
                label={`${finding.kind.replace('_', ' ')} · ${finding.id}`}
                className="p-6"
              >
                <div className="flex items-start justify-between gap-4">
                  <h3 className="font-serif text-xl font-medium leading-snug text-[var(--color-base-content)]">
                    {finding.title}
                  </h3>
                  {finding.measureValue && (
                    <FindingRingChart
                      valueLabel={finding.measureValue}
                      subLabel={finding.measureLabel || 'Measure'}
                      ratio={finding.status === 'revised' ? 1 : 0.65}
                    />
                  )}
                </div>

                <div className="mt-4 space-y-2.5 text-sm leading-relaxed">
                  <p className="text-[var(--color-base-content)]">
                    <strong className="font-mono text-[11px] uppercase tracking-wider text-[var(--color-secondary)]">
                      Observation:{' '}
                    </strong>
                    {finding.observation}
                  </p>
                  <div className="text-[var(--color-neutral)]">
                    <strong className="font-mono text-[11px] uppercase tracking-wider text-[var(--color-accent)]">
                      Interpretation:{' '}
                    </strong>
                    <GooeySettleText text={finding.interpretation} className="inline" />
                  </div>
                  <p className="font-mono text-xs text-[var(--color-secondary)]">{finding.confidenceNote}</p>
                </div>

                {finding.userRevisionNote && (
                  <div className="mt-3 rounded-[var(--radius-field)] border border-[var(--color-primary)]/35 bg-[var(--color-primary)]/8 px-3 py-2 font-mono text-xs text-[var(--color-primary)]">
                    User Context Applied: {finding.userRevisionNote}
                  </div>
                )}

                {finding.conflictingEvidence && finding.conflictingEvidence.length > 0 && (
                  <div className="mt-3 rounded-[var(--radius-field)] border border-[var(--color-warning)]/35 bg-[var(--color-warning-content)] p-3 text-xs text-[var(--color-warning)]">
                    <p className="font-mono font-semibold uppercase">Conflicting Evidence</p>
                    <ul className="mt-1 list-disc space-y-0.5 pl-4">
                      {finding.conflictingEvidence.map((c, idx) => (
                        <li key={idx}>{c}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <CitationAccordion title="Inspect Cited Records" count={finding.citations.length}>
                  {finding.citations.map((cit) => (
                    <div
                      key={cit.id}
                      className="rounded-[var(--radius-field)] border border-[var(--color-base-300)] bg-[var(--color-base-200)]/55 p-2.5 font-mono text-xs"
                    >
                      <div className="flex items-center justify-between text-[var(--color-secondary)]">
                        <span>
                          {cit.label} · {cit.locator}
                        </span>
                        <span>{cit.date || 'Undated'}</span>
                      </div>
                      <p className="mt-1 text-[var(--color-base-content)]">“{cit.excerpt}”</p>
                    </div>
                  ))}
                </CitationAccordion>

                <div className="mt-4 flex flex-wrap items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => onToggleFindingDismiss(finding.id)}
                    className="inline-flex items-center gap-1.5 rounded-[var(--radius-field)] border border-[var(--color-base-300)] px-3 py-1.5 font-mono text-xs text-[var(--color-neutral)] hover:bg-[var(--color-base-200)]"
                  >
                    {finding.status === 'dismissed' ? (
                      <>
                        <RotateCcw className="h-3.5 w-3.5" /> Restore Finding
                      </>
                    ) : (
                      <>
                        <EyeOff className="h-3.5 w-3.5" /> Dismiss Claim
                      </>
                    )}
                  </button>
                </div>
              </RefineFrame>
            ))}
          </div>
        </section>

        {/* Contextual Q&A & Revision Propagation Lab (Calm Reading/Editing Zone) */}
        <section ref={qaRef} className="grid gap-8 lg:grid-cols-12">
          <div className="space-y-5 rounded-[var(--radius-box)] border border-[var(--color-base-300)] bg-[var(--color-base-100)] p-6 lg:col-span-7">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--color-secondary)]">
                R7–R8 · Contextual Q&amp;A &amp; Disputes
              </p>
              <h3 className="font-serif text-2xl font-medium text-[var(--color-base-content)]">
                Ask Follow-Ups or Supply Context
              </h3>
            </div>

            {/* Quick Prompt Chips */}
            <div className="flex flex-wrap gap-2">
              {(isTeam
                ? [
                    'Why did retrospectives praise reviews if approval time stayed flat?',
                    'Was that also true in May?',
                  ]
                : [
                    'Was October my most draining month?',
                    'Ten October weekdays were leave days with no work',
                    'What about per working day?',
                    'Was that also true in May?',
                  ]
              ).map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => onAskQuestion(prompt)}
                  className="rounded-[var(--radius-selector)] border border-[var(--color-base-300)] bg-[var(--color-base-200)]/65 px-3 py-1 font-mono text-[11px] text-[var(--color-base-content)] hover:border-[var(--color-primary)]"
                >
                  {prompt}
                </button>
              ))}
            </div>

            <form onSubmit={handleQuestionSubmit} className="flex gap-2">
              <input
                type="text"
                value={questionInput}
                onChange={(e) => setQuestionInput(e.target.value)}
                placeholder="Ask a follow-up or enter a correction…"
                aria-label="Ask a follow-up question"
                className="flex-1 rounded-[var(--radius-field)] border border-[var(--color-base-300)] bg-[var(--color-base-100)] px-3.5 py-2.5 text-sm text-[var(--color-base-content)]"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-[var(--radius-field)] bg-[var(--color-secondary)] px-4 py-2.5 text-xs font-semibold text-[var(--color-secondary-content)]"
              >
                <Send className="h-3.5 w-3.5" /> Ask
              </button>
            </form>

            <div className="space-y-3">
              {workspace.questions.map((turn) => (
                <div
                  key={turn.id}
                  className="rounded-[var(--radius-field)] border border-[var(--color-base-300)] bg-[var(--color-base-200)]/45 p-4 text-sm"
                >
                  <div className="flex items-center justify-between font-mono text-[11px] text-[var(--color-secondary)]">
                    <span>
                      Topic: {turn.carriedTopic} · {turn.carriedPeriod}
                    </span>
                    <span>{turn.createdAt}</span>
                  </div>
                  <p className="mt-1 font-semibold text-[var(--color-base-content)]">Q: {turn.question}</p>
                  <p className="mt-2 leading-relaxed text-[var(--color-base-content)]">{turn.answer}</p>
                  {turn.clarificationPrompt && (
                    <p className="mt-2 font-mono text-xs text-[var(--color-accent)]">
                      Clarification prompt: {turn.clarificationPrompt}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-4 lg:col-span-5">
            {!isTeam ? (
              <LeaveDayCodeSlots
                value={workspace.octoberLeaveDays}
                onApply={(days) => onApplyLeaveDays(days, `${days} October weekdays were leave days with no work.`)}
              />
            ) : (
              <form
                onSubmit={handleClarificationSubmit}
                className="space-y-3 rounded-[var(--radius-box)] border border-[var(--color-base-300)] bg-[var(--color-base-100)] p-4"
              >
                <p className="font-mono text-[11px] uppercase tracking-wider text-[var(--color-secondary)]">
                  Test B · Team Clarification
                </p>
                <p className="text-xs text-[var(--color-neutral)]">
                  Clarify what improved in the review process while keeping 18.4h–18.6h approval logs intact.
                </p>
                <textarea
                  rows={2}
                  value={clarificationInput}
                  onChange={(e) => setClarificationInput(e.target.value)}
                  placeholder="e.g. Feedback became clearer with fewer revision loops."
                  className="w-full rounded-[var(--radius-field)] border border-[var(--color-base-300)] bg-[var(--color-base-100)] px-3 py-2 text-sm text-[var(--color-base-content)]"
                />
                <button
                  type="submit"
                  className="rounded-[var(--radius-field)] bg-[var(--color-primary)] px-4 py-2 text-xs font-medium text-[var(--color-primary-content)]"
                >
                  Apply Clarification
                </button>
              </form>
            )}

            <ThoughtLine steps={workspace.lastThoughtSteps} version={workspace.revisionVersion} />
          </div>
        </section>

        {/* Editable Next-Year Plan (R9) */}
        <section className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--color-secondary)]">
                R9 · Editable Next-Year Plan
              </p>
              <h2 className="font-serif text-3xl font-medium text-[var(--color-base-content)]">
                Feasible Priorities &amp; Experiments
              </h2>
            </div>
            <button
              type="button"
              onClick={onNavigateStory}
              className="inline-flex items-center gap-2 rounded-[var(--radius-field)] bg-[var(--color-primary)] px-5 py-2.5 text-xs font-semibold text-[var(--color-primary-content)]"
            >
              Preview Shareable Story <ArrowRight className="h-4 w-4" />
            </button>
          </div>

          <div className="space-y-4">
            {workspace.planActions
              .filter((a) => a.status !== 'removed')
              .map((action) => {
                const isEditing = editingPlanId === action.id;
                return (
                  <div
                    key={action.id}
                    className="rounded-[var(--radius-box)] border border-[var(--color-base-300)] bg-[var(--color-base-100)] p-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-4">
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2 font-mono text-[11px] text-[var(--color-secondary)]">
                          <span>Linked Finding: {action.findingTitle}</span>
                          {action.status === 'stale_justification' && (
                            <span className="rounded bg-[var(--color-warning-content)] px-2 py-0.5 text-[var(--color-warning)]">
                              Stale Justification
                            </span>
                          )}
                          {action.status === 'edited' && (
                            <span className="inline-flex items-center gap-1 rounded bg-[var(--color-success-content)] px-2 py-0.5 text-[var(--color-success)]">
                              <CheckCircle2 className="h-3 w-3" /> User Edited
                            </span>
                          )}
                        </div>
                        {isEditing ? (
                          <div className="mt-2 flex flex-wrap gap-2">
                            <input
                              type="text"
                              value={planDraftTitle}
                              onChange={(e) => setPlanDraftTitle(e.target.value)}
                              className="w-full max-w-md rounded-[var(--radius-field)] border border-[var(--color-base-300)] px-3 py-1.5 text-sm"
                            />
                            <input
                              type="text"
                              value={planDraftOwner}
                              onChange={(e) => setPlanDraftOwner(e.target.value)}
                              placeholder="Owner"
                              className="w-40 rounded-[var(--radius-field)] border border-[var(--color-base-300)] px-3 py-1.5 text-sm"
                            />
                            <button
                              type="button"
                              onClick={async () => {
                                await onUpdatePlanAction(action.id, {
                                  title: planDraftTitle,
                                  owner: planDraftOwner,
                                  status: 'edited',
                                });
                                setEditingPlanId(null);
                              }}
                              className="rounded-[var(--radius-field)] bg-[var(--color-primary)] px-3 py-1.5 text-xs font-medium text-[var(--color-primary-content)]"
                            >
                              Save
                            </button>
                          </div>
                        ) : (
                          <h3 className="font-serif text-xl font-medium text-[var(--color-base-content)]">
                            {action.title}
                          </h3>
                        )}
                      </div>

                      <PlanNotchGauge pct={action.progressPct} />
                    </div>

                    <div className="mt-3 grid gap-3 border-t border-[var(--color-base-300)]/70 pt-3 font-mono text-xs text-[var(--color-neutral)] sm:grid-cols-2 lg:grid-cols-4">
                      <div>
                        <span className="block text-[10px] uppercase text-[var(--color-secondary)]">First Step</span>
                        {action.firstStep}
                      </div>
                      <div>
                        <span className="block text-[10px] uppercase text-[var(--color-secondary)]">
                          Observable Measure
                        </span>
                        {action.observableMeasure}
                      </div>
                      <div>
                        <span className="block text-[10px] uppercase text-[var(--color-secondary)]">
                          Target / Reconsider
                        </span>
                        {action.targetDate} · Reconsider {action.reconsiderDate}
                      </div>
                      <div className="flex items-end justify-between gap-2">
                        <div>
                          <span className="block text-[10px] uppercase text-[var(--color-secondary)]">Owner</span>
                          {action.owner}
                        </div>
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingPlanId(action.id);
                              setPlanDraftTitle(action.title);
                              setPlanDraftOwner(action.owner);
                            }}
                            className="underline"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => onUpdatePlanAction(action.id, { status: 'removed' })}
                            className="text-[var(--color-error)] underline"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
          </div>
        </section>
      </div>
    </div>
  );
};
