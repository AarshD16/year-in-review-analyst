import { ReviewWorkspace } from '../types/review';
import {
  answerQuestionInWorkspace,
  applyOctoberLeaveRevision,
  createWorkspaceFromSeed,
  getSeedByKey,
  recomputeWorkspace,
} from '../engine/reviewEngine';
import type { AuthStatusResponse, AuthUser } from './apiClient';

const STORAGE_KEY = 'almanak_showcase_v2';
const AUTH_STORAGE_KEY = 'almanak_showcase_auth_v1';

export type FixtureKey = 'almanak-2025' | 'studio-team-2025';

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export const mockApiClient = {
  async getAuthMe(): Promise<AuthStatusResponse> {
    if (typeof window !== 'undefined') {
      const raw = window.sessionStorage.getItem(AUTH_STORAGE_KEY);
      if (raw) {
        try {
          const user = JSON.parse(raw) as AuthUser;
          return { authenticated: true, user };
        } catch {
          // ignore malformed session
        }
      }
    }
    return { authenticated: false, user: null };
  },

  async login(username: string, password: string): Promise<AuthStatusResponse> {
    await wait(120);
    const trimmed = username.trim();
    if (!trimmed || !password) {
      throw new Error('Username and password are required.');
    }
    if (trimmed === 'curator' && password === 'almanak2025') {
      const user: AuthUser = {
        username: 'curator',
        displayName: 'Archival Curator',
        email: 'curator@almanak.local',
      };
      if (typeof window !== 'undefined') {
        window.sessionStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
      }
      return { authenticated: true, user };
    }
    throw new Error('Invalid username or password. Use curator / almanak2025 or create an account.');
  },

  async register(username: string, password: string, displayName?: string): Promise<AuthStatusResponse> {
    await wait(120);
    const trimmed = username.trim();
    if (!/^[a-zA-Z0-9._-]{3,40}$/.test(trimmed)) {
      throw new Error('Username must be 3–40 characters (letters, numbers, ., _, -).');
    }
    if (password.length < 6) {
      throw new Error('Password must be at least 6 characters.');
    }
    const user: AuthUser = {
      username: trimmed,
      displayName: displayName?.trim() || trimmed,
      email: '',
    };
    if (typeof window !== 'undefined') {
      window.sessionStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(user));
    }
    return { authenticated: true, user };
  },

  async logout(): Promise<AuthStatusResponse> {
    if (typeof window !== 'undefined') {
      window.sessionStorage.removeItem(AUTH_STORAGE_KEY);
    }
    return { authenticated: false, user: null };
  },

  async loadWorkspace(fixtureKey: FixtureKey = 'almanak-2025'): Promise<ReviewWorkspace> {
    await wait(80);
    const safeKey: FixtureKey = fixtureKey === 'studio-team-2025' ? 'studio-team-2025' : 'almanak-2025';
    if (typeof window !== 'undefined') {
      const raw = window.localStorage.getItem(`${STORAGE_KEY}:${safeKey}`);
      if (raw) {
        try {
          return JSON.parse(raw) as ReviewWorkspace;
        } catch {
          // ignore corrupt cache
        }
      }
    }
    const ws = createWorkspaceFromSeed(getSeedByKey(safeKey));
    this.saveWorkspace(ws);
    return ws;
  },

  saveWorkspace(ws: ReviewWorkspace): void {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(`${STORAGE_KEY}:${ws.fixtureKey}`, JSON.stringify(ws));
    }
  },

  async resetWorkspace(fixtureKey: FixtureKey): Promise<ReviewWorkspace> {
    await wait(100);
    const safeKey: FixtureKey = fixtureKey === 'studio-team-2025' ? 'studio-team-2025' : 'almanak-2025';
    const ws = createWorkspaceFromSeed(getSeedByKey(safeKey));
    this.saveWorkspace(ws);
    return ws;
  },

  async ingestNoteOrFile(
    ws: ReviewWorkspace,
    payload: { filename: string; content: string; isPrivate?: boolean }
  ): Promise<ReviewWorkspace> {
    await wait(160);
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

  async resolveDuplicate(
    ws: ReviewWorkspace,
    dupId: string,
    resolution: 'merged_duplicate' | 'kept_distinct'
  ): Promise<ReviewWorkspace> {
    await wait(100);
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
    await wait(90);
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

  async togglePrivacyMode(ws: ReviewWorkspace, strictPrivacyRedaction: boolean): Promise<ReviewWorkspace> {
    await wait(80);
    const next = recomputeWorkspace({
      ...ws,
      strictPrivacyRedaction,
    });
    this.saveWorkspace(next);
    return next;
  },

  async askQuestion(ws: ReviewWorkspace, question: string): Promise<ReviewWorkspace> {
    await wait(140);
    const next = answerQuestionInWorkspace(ws, question);
    this.saveWorkspace(next);
    return next;
  },

  async applyLeaveRevision(ws: ReviewWorkspace, leaveDays: number, note?: string): Promise<ReviewWorkspace> {
    await wait(140);
    const next = applyOctoberLeaveRevision(ws, leaveDays, note);
    this.saveWorkspace(next);
    return next;
  },

  async applyTeamClarification(ws: ReviewWorkspace, clarification: string): Promise<ReviewWorkspace> {
    await wait(140);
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
    await wait(90);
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
    await wait(90);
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

  async runAiReportAnalysis(ws: ReviewWorkspace): Promise<ReviewWorkspace> {
    await wait(180);
    const summary =
      ws.scope === 'team'
        ? `Synthesized ${ws.coverage.coveredMonths.length}/12 months of studio engineering telemetry: contributors praised review clarity${ws.teamClarificationNote ? ` ("${ws.teamClarificationNote}")` : ''}, while mean PR approval wait stayed steady at 18.4h–18.6h.`
        : `Synthesized ${ws.coverage.coveredMonths.length}/12 months of 2025 delivery: 4 production launches shipped cleanly, Q2 deep-work blocks peaked at 33 study sessions, and ${ws.octoberLeaveDays > 0 ? `October pace held at 1.0/working day across ${20 - ws.octoberLeaveDays} active days` : 'autumn output reflected 20 -> 10 raw completions'}.`;
    const next: ReviewWorkspace = {
      ...ws,
      aiReportSummary: summary,
      aiProviderMeta: { provider: 'almanak-synthesis', model: 'gemini-4-hydrogen', live: false },
    };
    this.saveWorkspace(next);
    return next;
  },

  async runAiShareableStory(ws: ReviewWorkspace): Promise<ReviewWorkspace> {
    await wait(180);
    const next = recomputeWorkspace(ws, [
      'Refreshed Shareable Story strictly from public-safe citations',
      `Omitted ${ws.story.redactedItems.length} private source/derived item(s)`,
    ]);
    this.saveWorkspace(next);
    return next;
  },
};
