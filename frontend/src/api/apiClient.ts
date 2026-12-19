import { ReviewWorkspace } from '../types/review';
import { mockApiClient } from './mockClient';

export type FixtureKey = 'almanak-2025' | 'studio-team-2025';

export interface AuthUser {
  username: string;
  displayName: string;
  email: string;
}

export interface AuthStatusResponse {
  authenticated: boolean;
  user: AuthUser | null;
}

const FORCE_SHOWCASE_LOCAL = import.meta.env.VITE_SHOWCASE_ONLY === 'true';
let useLocalShowcase = FORCE_SHOWCASE_LOCAL;
let cachedLocalWs: ReviewWorkspace | null = null;

function getCsrfToken(): string | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(/(?:^|;\s*)csrftoken=([^;]+)/);
  return match ? decodeURIComponent(match[1]) : null;
}

async function apiFetch<T>(url: string, init?: RequestInit): Promise<T> {
  const method = (init?.method || 'GET').toUpperCase();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((init?.headers as Record<string, string>) || {}),
  };
  if (!['GET', 'HEAD', 'OPTIONS', 'TRACE'].includes(method)) {
    const csrf = getCsrfToken();
    if (csrf) {
      headers['X-CSRFToken'] = csrf;
    }
  }

  const res = await fetch(url, {
    ...init,
    credentials: 'same-origin',
    headers,
  });
  if (!res.ok) {
    const text = await res.text().catch(() => '');
    let message = text || res.statusText;
    try {
      const parsed = JSON.parse(text);
      if (parsed && typeof parsed.detail === 'string') {
        message = parsed.detail;
      }
    } catch {
      // Keep raw text fallback
    }
    throw new Error(message);
  }
  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new Error('NON_JSON_RESPONSE');
  }
  return (await res.json()) as T;
}

async function ensureLocalWs(slug: string): Promise<ReviewWorkspace> {
  if (cachedLocalWs && cachedLocalWs.id === slug) {
    return cachedLocalWs;
  }
  const key: FixtureKey = slug === 'studio-team-2025' ? 'studio-team-2025' : 'almanak-2025';
  cachedLocalWs = await mockApiClient.loadWorkspace(key);
  return cachedLocalWs;
}

export const apiClient = {
  isShowcaseLocalMode(): boolean {
    return useLocalShowcase;
  },

  async getAuthMe(): Promise<AuthStatusResponse> {
    if (useLocalShowcase) {
      return mockApiClient.getAuthMe();
    }
    try {
      return await apiFetch<AuthStatusResponse>('/api/auth/me/');
    } catch {
      useLocalShowcase = true;
      return mockApiClient.getAuthMe();
    }
  },

  async login(username: string, password: string): Promise<AuthStatusResponse> {
    if (useLocalShowcase) {
      return mockApiClient.login(username, password);
    }
    return apiFetch<AuthStatusResponse>('/api/auth/login/', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
  },

  async register(username: string, password: string, displayName?: string): Promise<AuthStatusResponse> {
    if (useLocalShowcase) {
      return mockApiClient.register(username, password, displayName);
    }
    return apiFetch<AuthStatusResponse>('/api/auth/register/', {
      method: 'POST',
      body: JSON.stringify({ username, password, displayName }),
    });
  },

  async logout(): Promise<AuthStatusResponse> {
    if (useLocalShowcase) {
      return mockApiClient.logout();
    }
    return apiFetch<AuthStatusResponse>('/api/auth/logout/', {
      method: 'POST',
    });
  },

  async loadWorkspace(fixtureKey: FixtureKey = 'almanak-2025'): Promise<ReviewWorkspace> {
    if (useLocalShowcase) {
      const ws = await mockApiClient.loadWorkspace(fixtureKey);
      cachedLocalWs = ws;
      return ws;
    }
    return apiFetch<ReviewWorkspace>(`/api/reviews/${fixtureKey}/`);
  },

  async resetWorkspace(fixtureKey: FixtureKey): Promise<ReviewWorkspace> {
    if (useLocalShowcase) {
      const ws = await mockApiClient.resetWorkspace(fixtureKey);
      cachedLocalWs = ws;
      return ws;
    }
    return apiFetch<ReviewWorkspace>(`/api/reviews/${fixtureKey}/reset/`, { method: 'POST' });
  },

  async ingestNoteOrFile(
    slug: string,
    payload: { filename: string; content: string; isPrivate?: boolean }
  ): Promise<ReviewWorkspace> {
    if (useLocalShowcase) {
      const ws = await ensureLocalWs(slug);
      cachedLocalWs = await mockApiClient.ingestNoteOrFile(ws, payload);
      return cachedLocalWs;
    }
    return apiFetch<ReviewWorkspace>(`/api/reviews/${slug}/sources/`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async resolveDuplicate(
    slug: string,
    dupId: string,
    resolution: 'merged_duplicate' | 'kept_distinct'
  ): Promise<ReviewWorkspace> {
    if (useLocalShowcase) {
      const ws = await ensureLocalWs(slug);
      cachedLocalWs = await mockApiClient.resolveDuplicate(ws, dupId, resolution);
      return cachedLocalWs;
    }
    return apiFetch<ReviewWorkspace>(`/api/reviews/${slug}/duplicates/${dupId}/resolve/`, {
      method: 'POST',
      body: JSON.stringify({ resolution }),
    });
  },

  async toggleSourcePrivacy(slug: string, sourceId: string): Promise<ReviewWorkspace> {
    if (useLocalShowcase) {
      const ws = await ensureLocalWs(slug);
      cachedLocalWs = await mockApiClient.toggleSourcePrivacy(ws, sourceId);
      return cachedLocalWs;
    }
    return apiFetch<ReviewWorkspace>(`/api/reviews/${slug}/sources/${sourceId}/privacy/`, {
      method: 'PATCH',
    });
  },

  async togglePrivacyMode(slug: string, strictPrivacyRedaction: boolean): Promise<ReviewWorkspace> {
    if (useLocalShowcase) {
      const ws = await ensureLocalWs(slug);
      cachedLocalWs = await mockApiClient.togglePrivacyMode(ws, strictPrivacyRedaction);
      return cachedLocalWs;
    }
    return apiFetch<ReviewWorkspace>(`/api/reviews/${slug}/privacy-mode/`, {
      method: 'PATCH',
      body: JSON.stringify({ strictPrivacyRedaction }),
    });
  },

  async askQuestion(slug: string, question: string): Promise<ReviewWorkspace> {
    if (useLocalShowcase) {
      const ws = await ensureLocalWs(slug);
      cachedLocalWs = await mockApiClient.askQuestion(ws, question);
      return cachedLocalWs;
    }
    return apiFetch<ReviewWorkspace>(`/api/reviews/${slug}/questions/`, {
      method: 'POST',
      body: JSON.stringify({ question }),
    });
  },

  async applyLeaveRevision(slug: string, leaveDays: number, note?: string): Promise<ReviewWorkspace> {
    if (useLocalShowcase) {
      const ws = await ensureLocalWs(slug);
      cachedLocalWs = await mockApiClient.applyLeaveRevision(ws, leaveDays, note);
      return cachedLocalWs;
    }
    return apiFetch<ReviewWorkspace>(`/api/reviews/${slug}/revisions/leave/`, {
      method: 'POST',
      body: JSON.stringify({ leaveDays, note }),
    });
  },

  async applyTeamClarification(slug: string, clarification: string): Promise<ReviewWorkspace> {
    if (useLocalShowcase) {
      const ws = await ensureLocalWs(slug);
      cachedLocalWs = await mockApiClient.applyTeamClarification(ws, clarification);
      return cachedLocalWs;
    }
    return apiFetch<ReviewWorkspace>(`/api/reviews/${slug}/revisions/team-clarification/`, {
      method: 'POST',
      body: JSON.stringify({ clarification }),
    });
  },

  async toggleFindingDismiss(slug: string, findingId: string): Promise<ReviewWorkspace> {
    if (useLocalShowcase) {
      const ws = await ensureLocalWs(slug);
      cachedLocalWs = await mockApiClient.toggleFindingDismiss(ws, findingId);
      return cachedLocalWs;
    }
    return apiFetch<ReviewWorkspace>(`/api/reviews/${slug}/findings/${findingId}/dismiss/`, {
      method: 'POST',
    });
  },

  async updatePlanAction(
    slug: string,
    actionId: string,
    patch: Partial<{ title: string; firstStep: string; owner: string; status: 'edited' | 'removed' }>
  ): Promise<ReviewWorkspace> {
    if (useLocalShowcase) {
      const ws = await ensureLocalWs(slug);
      cachedLocalWs = await mockApiClient.updatePlanAction(ws, actionId, patch);
      return cachedLocalWs;
    }
    return apiFetch<ReviewWorkspace>(`/api/reviews/${slug}/plan/${actionId}/`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    });
  },

  async runAiReportAnalysis(slug: string): Promise<ReviewWorkspace> {
    if (useLocalShowcase) {
      const ws = await ensureLocalWs(slug);
      cachedLocalWs = await mockApiClient.runAiReportAnalysis(ws);
      return cachedLocalWs;
    }
    return apiFetch<ReviewWorkspace>(`/api/reviews/${slug}/analyze/`, { method: 'POST' });
  },

  async runAiShareableStory(slug: string): Promise<ReviewWorkspace> {
    if (useLocalShowcase) {
      const ws = await ensureLocalWs(slug);
      cachedLocalWs = await mockApiClient.runAiShareableStory(ws);
      return cachedLocalWs;
    }
    return apiFetch<ReviewWorkspace>(`/api/reviews/${slug}/story/generate/`, { method: 'POST' });
  },
};
