import React, { useState } from 'react';
import { Check, Copy, Download, Lock, Unlock, X } from 'lucide-react';
import { ReviewWorkspace } from '../types/review';
import { PrivacyRedactionVaultStage } from '../components/ported/PrivacyRedactionVaultStage';
import { ShareableStoryStudio } from '../components/ShareableStoryStudio';

interface PrivacyStoryVaultScreenProps {
  workspace: ReviewWorkspace;
  onToggleSourcePrivacy: (sourceId: string) => Promise<void>;
  onToggleStrictRedaction: () => void;
  onRunAiStory?: () => Promise<void>;
}

export const PrivacyStoryVaultScreen: React.FC<PrivacyStoryVaultScreenProps> = ({
  workspace,
  onToggleSourcePrivacy,
  onToggleStrictRedaction,
  onRunAiStory,
}) => {
  const [modalOpen, setModalOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!workspace.story.shareableMarkdown) return;
    try {
      await navigator.clipboard.writeText(workspace.story.shareableMarkdown);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(true);
    }
  };

  const handleDownload = () => {
    if (!workspace.story.shareableMarkdown) return;
    const blob = new Blob([workspace.story.shareableMarkdown], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${workspace.id}-shareable-story.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-12 pb-20">
      <div className="yira-container space-y-8 px-2 pt-8 sm:px-6">
        {/* Quick Source Privacy Controls (R11) */}
        <section className="rounded-[var(--radius-box)] border border-[var(--color-base-300)] bg-[var(--color-base-100)] p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--color-secondary)]">
                R11 · Privacy Boundary Controls
              </p>
              <h2 className="font-serif text-2xl font-medium text-[var(--color-base-content)]">
                Toggle Private Sources Before Exporting
              </h2>
            </div>
            <p className="font-mono text-xs text-[var(--color-neutral)]">
              Private items and derived metrics are strictly stripped from both preview &amp; export.
            </p>
          </div>

          <div className="mt-4 flex flex-wrap gap-2.5">
            {workspace.sources
              .filter((s) => s.status !== 'unreadable')
              .map((src) => (
                <button
                  key={src.id}
                  type="button"
                  onClick={() => onToggleSourcePrivacy(src.id)}
                  className={`inline-flex items-center gap-2 rounded-[var(--radius-field)] border px-3.5 py-2 font-mono text-xs transition-colors ${
                    src.isPrivate
                      ? 'border-[var(--color-accent)] bg-[var(--color-accent)] text-[var(--color-accent-content)]'
                      : 'border-[var(--color-base-300)] bg-[var(--color-base-200)]/60 text-[var(--color-base-content)]'
                  }`}
                >
                  {src.isPrivate ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
                  <span>{src.filename}</span>
                  <span className="opacity-80">({src.isPrivate ? 'Private' : 'Shareable'})</span>
                </button>
              ))}
          </div>
        </section>

        {/* Mascot-Illustrated 4-Template Shareable Story Studio */}
        <ShareableStoryStudio
          story={workspace.story}
          reviewYear={workspace.reviewYear}
          scope={workspace.scope}
          onOpenExportModal={() => setModalOpen(true)}
          onRunAiStory={onRunAiStory}
        />

        {/* Reverse-Out Warm Charcoal Privacy Redaction Vault */}
        <PrivacyRedactionVaultStage
          story={workspace.story}
          strictPrivacyRedaction={workspace.strictPrivacyRedaction}
          onToggleStrictRedaction={onToggleStrictRedaction}
          onOpenPreviewModal={() => setModalOpen(true)}
        />
      </div>

      {/* Calm Recipient Copy Inspection & Export Modal */}
      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="share-modal-title"
        >
          <div className="max-h-[88vh] w-full max-w-2xl overflow-y-auto rounded-[var(--radius-box)] border border-[var(--color-base-300)] bg-[var(--color-base-100)] p-6 shadow-xl">
            <div className="flex items-start justify-between gap-4 border-b border-[var(--color-base-300)] pb-4">
              <div>
                <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--color-secondary)]">
                  R10–R11 · Actual Recipient Copy
                </p>
                <h3 id="share-modal-title" className="font-serif text-2xl font-medium text-[var(--color-base-content)]">
                  Verified Shareable Story Export
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close export modal"
                className="rounded-[var(--radius-field)] border border-[var(--color-base-300)] p-1.5 text-[var(--color-neutral)] hover:bg-[var(--color-base-200)]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {workspace.story.emptyReason ? (
              <div className="my-6 rounded-[var(--radius-field)] border border-[var(--color-warning)]/40 bg-[var(--color-warning-content)] p-4 text-sm text-[var(--color-warning)]">
                {workspace.story.emptyReason}
              </div>
            ) : (
              <pre
                data-testid="exported-shareable-copy"
                className="my-5 max-h-80 overflow-y-auto whitespace-pre-wrap rounded-[var(--radius-field)] border border-[var(--color-base-300)] bg-[var(--color-base-200)]/65 p-4 font-mono text-xs leading-relaxed text-[var(--color-base-content)]"
              >
                {workspace.story.shareableMarkdown}
              </pre>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-base-300)] pt-4">
              <p className="font-mono text-[11px] text-[var(--color-neutral)]">
                Nothing is shared automatically; copies sent cannot be recalled.
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={!workspace.story.shareableMarkdown}
                  onClick={handleCopy}
                  className="inline-flex items-center gap-1.5 rounded-[var(--radius-field)] border border-[var(--color-base-300)] px-3.5 py-2 text-xs font-medium text-[var(--color-base-content)] disabled:opacity-50"
                >
                  {copied ? <Check className="h-3.5 w-3.5 text-[var(--color-success)]" /> : <Copy className="h-3.5 w-3.5" />}
                  {copied ? 'Copied' : 'Copy Markdown'}
                </button>
                <button
                  type="button"
                  disabled={!workspace.story.shareableMarkdown}
                  onClick={handleDownload}
                  className="inline-flex items-center gap-1.5 rounded-[var(--radius-field)] bg-[var(--color-primary)] px-4 py-2 text-xs font-semibold text-[var(--color-primary-content)] disabled:opacity-50"
                >
                  <Download className="h-3.5 w-3.5" />
                  Export .md
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
