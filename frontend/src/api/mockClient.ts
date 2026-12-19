import { ReviewWorkspace } from '../types/review';
import { EDGE_CASE_PACK } from '../data/fixtures';
import {
  answerQuestionInWorkspace,
  applyOctoberLeaveRevision,
  createWorkspaceFromSeed,
  getSeedByKey,
  recomputeWorkspace,
} from '../engine/reviewEngine';

const STORAGE_KEY = 'yira_workspace_v1';

export type FixtureKey = 'individual-2025' | 'team-2025' | 'blank-2025';

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export const mockApiClient = {
  async loadWorkspace(fixtureKey: FixtureKey = 'individual-2025'): Promise<ReviewWorkspace> {
    await wait(120);
    if (typeof window !== 'undefined') {
      const raw = window.localStorage.getItem(`${STORAGE_KEY}:${fixtureKey}`);
      if (raw) {
        try {
          return JSON.parse(raw) as ReviewWorkspace;
        } catch {
          // ignore corrupt cache
        }
      }
    }
    const ws = createWorkspaceFromSeed(getSeedByKey(fixtureKey));
    this.saveWorkspace(ws);
    return ws;
  },

  saveWorkspace(ws: ReviewWorkspace): void {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(`${STORAGE_KEY}:${ws.fixtureKey}`, JSON.stringify(ws));
    }
  },

  async resetWorkspace(fixtureKey: FixtureKey): Promise<ReviewWorkspace> {
    await wait(150);
    const ws = createWorkspaceFromSeed(getSeedByKey(fixtureKey));
    this.saveWorkspace(ws);
    return ws;
  },

  async ingestNoteOrFile(
    ws: ReviewWorkspace,
    payload: { filename: string; content: string; isPrivate?: boolean }
  ): Promise<ReviewWorkspace> {
    await wait(240);
    const isCorrupt =
      payload.filename.toLowerCase().endsWith('.corrupt') ||
      payload.content.includes('\u0000') ||
      !payload.content.trim();

    const sourceId = `src-${Date.now()}`;
    if (isCorrupt) {
      const next = recomputeWorkspace(
        {
          ...ws,
          sources: [
            ...ws.sources,
            {
              id: sourceId,
              filename: payload.filename,
              kind: 'activity_csv',
              status: 'unreadable',
              statusNote: 'Unreadable or empty file payload — excluded safely without blocking valid records.',
              isPrivate: false,
              entryCount: 0,
            },
          ],
        },
        [`Detected unreadable input "${payload.filename}"`, 'Kept existing usable records intact']
      );
      this.saveWorkspace(next);
      return next;
    }

    const dateMatch = payload.content.match(/(20\d{2})-(\d{2})-(\d{2})/);
    const parsedYear = dateMatch ? Number(dateMatch[1]) : ws.reviewYear;
    const parsedMonth = dateMatch ? Math.max(0, Math.min(11, Number(dateMatch[2]) - 1)) : null;
    const parsedDate = dateMatch ? dateMatch[0] : null;

    const next = recomputeWorkspace(
      {
        ...ws,
        sources: [
          ...ws.sources,
          {
            id: sourceId,
            filename: payload.filename,
            kind: 'journal',
            status: 'parsed',
            isPrivate: Boolean(payload.isPrivate),
            entryCount: 1,
          },
        ],
        entries: [
          ...ws.entries,
          {
            id: `ent-${Date.now()}`,
            sourceId,
            date: parsedDate,
            year: parsedYear,
            monthIndex: parsedMonth,
            summary: payload.content.trim().slice(0, 72),
            rawExcerpt: payload.content.trim(),
            locator: `${payload.filename}#L1`,
            isPrivate: Boolean(payload.isPrivate),
            isUserContext: false,
          },
        ],
      },
      [`Parsed "${payload.filename}"`, 'Recalculated coverage, findings & privacy boundary']
    );
    this.saveWorkspace(next);
    return next;
  },

  async loadEdgeCasePack(ws: ReviewWorkspace): Promise<ReviewWorkspace> {
    await wait(220);
    const existingIds = new Set(ws.sources.map((s) => s.id));
    const newSources = EDGE_CASE_PACK.sources.filter((s) => !existingIds.has(s.id));
    const newEntries = EDGE_CASE_PACK.entries.filter((e) => !ws.entries.some((x) => x.id === e.id));
    const newDups = EDGE_CASE_PACK.duplicates.filter((d) => !ws.duplicates.some((x) => x.id === d.id));

    const next = recomputeWorkspace(
      {
        ...ws,
        sources: [...ws.sources, ...newSources],
        entries: [...ws.entries, ...newEntries],
        duplicates: [...ws.duplicates, ...newDups],
      },
      [
        'Loaded R1–R4 Edge-Case Pack (duplicate Apr–Jun notes, corrupt file, undated reflection)',
        'Isolated unreadable file and flagged possible duplicate for resolution',
      ]
    );
    this.saveWorkspace(next);
    return next;
  },

  async resolveDuplicate(
    ws: ReviewWorkspace,
    dupId: string,
    resolution: 'merged_duplicate' | 'kept_distinct'
  ): Promise<ReviewWorkspace> {
    await wait(120);
    const next = recomputeWorkspace(
      {
        ...ws,
        duplicates: ws.duplicates.map((d) => (d.id === dupId ? { ...d, resolution } : d)),
      },
      [`Duplicate ${dupId} marked "${resolution}"`, 'Recalculated monthly totals without double-counting']
    );
    this.saveWorkspace(next);
    return next;
  },

  async toggleSourcePrivacy(ws: ReviewWorkspace, sourceId: string): Promise<ReviewWorkspace> {
    await wait(100);
    const target = ws.sources.find((s) => s.id === sourceId);
    if (!target) return ws;
    const nextPrivate = !target.isPrivate;

    const next = recomputeWorkspace(
      {
        ...ws,
        revisionVersion: ws.revisionVersion + 1,
        sources: ws.sources.map((s) => (s.id === sourceId ? { ...s, isPrivate: nextPrivate } : s)),
        entries: ws.entries.map((e) => (e.sourceId === sourceId ? { ...e, isPrivate: nextPrivate } : e)),
      },
      [
        `Marked "${target.filename}" ${nextPrivate ? 'PRIVATE' : 'SHAREABLE'}`,
        'Recalculated shareable story & omitted private-derived disclosures',
      ]
    );
    this.saveWorkspace(next);
    return next;
  },

  async askQuestion(ws: ReviewWorkspace, question: string): Promise<ReviewWorkspace> {
    await wait(200);
    const next = answerQuestionInWorkspace(ws, question);
    this.saveWorkspace(next);
    return next;
  },

  async applyLeaveRevision(ws: ReviewWorkspace, leaveDays: number, note?: string): Promise<ReviewWorkspace> {
    await wait(200);
    const next = applyOctoberLeaveRevision(ws, leaveDays, note);
    this.saveWorkspace(next);
    return next;
  },

  async applyTeamClarification(ws: ReviewWorkspace, clarification: string): Promise<ReviewWorkspace> {
    await wait(200);
    const next = recomputeWorkspace(
      {
        ...ws,
        revisionVersion: ws.revisionVersion + 1,
        teamClarificationNote: clarification,
        revisions: [
          {
            id: `rev-${Date.now()}`,
            label: 'Team clarification updated lesson without claiming faster approvals',
            userContext: clarification,
            affectedRegions: ['r-findings-bento', 'r-plan-measures', 'r-vault-shutter-hero'],
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          },
          ...ws.revisions,
        ],
      },
      [
        'Recorded team clarification separately from approval-time logs',
        'Updated lesson & Next-Year Plan while keeping 18.4h–18.6h approval latency intact',
      ]
    );
    this.saveWorkspace(next);
    return next;
  },

  async toggleFindingDismiss(ws: ReviewWorkspace, findingId: string): Promise<ReviewWorkspace> {
    await wait(120);
    const next = recomputeWorkspace(
      {
        ...ws,
        revisionVersion: ws.revisionVersion + 1,
        findings: ws.findings.map((f) =>
          f.id === findingId ? { ...f, status: f.status === 'dismissed' ? 'active' : 'dismissed' } : f
        ),
      },
      [`Toggled dismissal state for finding ${findingId}`, 'Updated downstream Plan & Shareable Story']
    );
    this.saveWorkspace(next);
    return next;
  },

  async updatePlanAction(
    ws: ReviewWorkspace,
    actionId: string,
    patch: Partial<{ title: string; firstStep: string; owner: string; status: 'edited' | 'removed' }>
  ): Promise<ReviewWorkspace> {
    await wait(100);
    const next = recomputeWorkspace(
      {
        ...ws,
        planActions: ws.planActions.map((a) =>
          a.id === actionId ? { ...a, ...patch, status: patch.status ?? 'edited' } : a
        ),
      },
      [`Updated Next-Year Plan action ${actionId}`]
    );
    this.saveWorkspace(next);
    return next;
  },
};
