import { ReviewWorkspace } from '../types/review';

export type FixtureKey = 'individual-2025' | 'team-2025' | 'showcase-2025' | 'blank-2025';

export interface AuthUser {
  username: string;
  displayName: string;
  email: string;
}

export interface AuthStatusResponse {
  authenticated: boolean;
  user: AuthUser | null;
}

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
  return (await res.json()) as T;
}

export const apiClient = {
  async getAuthMe(): Promise<AuthStatusResponse> {
    return apiFetch<AuthStatusResponse>('/api/auth/me/');
  },

  async login(username: string, password: string): Promise<AuthStatusResponse> {
    return apiFetch<AuthStatusResponse>('/api/auth/login/', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
  },

  async register(username: string, password: string, displayName?: string): Promise<AuthStatusResponse> {
    return apiFetch<AuthStatusResponse>('/api/auth/register/', {
      method: 'POST',
      body: JSON.stringify({ username, password, displayName }),
    });
  },

  async logout(): Promise<AuthStatusResponse> {
    return apiFetch<AuthStatusResponse>('/api/auth/logout/', {
      method: 'POST',
    });
  },

  async loadWorkspace(fixtureKey: FixtureKey = 'individual-2025'): Promise<ReviewWorkspace> {
    return apiFetch<ReviewWorkspace>(`/api/reviews/${fixtureKey}/`);
  },

  async resetWorkspace(fixtureKey: FixtureKey): Promise<ReviewWorkspace> {
    return apiFetch<ReviewWorkspace>(`/api/reviews/${fixtureKey}/reset/`, { method: 'POST' });
  },

  async ingestNoteOrFile(
    slug: string,
    payload: { filename: string; content: string; isPrivate?: boolean }
  ): Promise<ReviewWorkspace> {
    return apiFetch<ReviewWorkspace>(`/api/reviews/${slug}/sources/`, {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  async loadEdgeCasePack(slug: string): Promise<ReviewWorkspace> {
    return apiFetch<ReviewWorkspace>(`/api/reviews/${slug}/sources/edge-pack/`, { method: 'POST' });
  },

  async resolveDuplicate(
    slug: string,
    dupId: string,
    resolution: 'merged_duplicate' | 'kept_distinct'
  ): Promise<ReviewWorkspace> {
    return apiFetch<ReviewWorkspace>(`/api/reviews/${slug}/duplicates/${dupId}/resolve/`, {
      method: 'POST',
      body: JSON.stringify({ resolution }),
    });
  },

  async toggleSourcePrivacy(slug: string, sourceId: string): Promise<ReviewWorkspace> {
    return apiFetch<ReviewWorkspace>(`/api/reviews/${slug}/sources/${sourceId}/privacy/`, {
      method: 'PATCH',
    });
  },

  async togglePrivacyMode(slug: string, strictPrivacyRedaction: boolean): Promise<ReviewWorkspace> {
    return apiFetch<ReviewWorkspace>(`/api/reviews/${slug}/privacy-mode/`, {
      method: 'PATCH',
      body: JSON.stringify({ strictPrivacyRedaction }),
    });
  },

  async askQuestion(slug: string, question: string): Promise<ReviewWorkspace> {
    return apiFetch<ReviewWorkspace>(`/api/reviews/${slug}/questions/`, {
      method: 'POST',
      body: JSON.stringify({ question }),
    });
  },

  async applyLeaveRevision(slug: string, leaveDays: number, note?: string): Promise<ReviewWorkspace> {
    return apiFetch<ReviewWorkspace>(`/api/reviews/${slug}/revisions/leave/`, {
      method: 'POST',
      body: JSON.stringify({ leaveDays, note }),
    });
  },

  async applyTeamClarification(slug: string, clarification: string): Promise<ReviewWorkspace> {
    return apiFetch<ReviewWorkspace>(`/api/reviews/${slug}/revisions/team-clarification/`, {
      method: 'POST',
      body: JSON.stringify({ clarification }),
    });
  },

  async toggleFindingDismiss(slug: string, findingId: string): Promise<ReviewWorkspace> {
    return apiFetch<ReviewWorkspace>(`/api/reviews/${slug}/findings/${findingId}/dismiss/`, {
      method: 'POST',
    });
  },

  async updatePlanAction(
    slug: string,
    actionId: string,
    patch: Partial<{ title: string; firstStep: string; owner: string; status: 'edited' | 'removed' }>
  ): Promise<ReviewWorkspace> {
    return apiFetch<ReviewWorkspace>(`/api/reviews/${slug}/plan/${actionId}/`, {
      method: 'PATCH',
      body: JSON.stringify(patch),
    });
  },

  async runAiReportAnalysis(slug: string): Promise<ReviewWorkspace> {
    return apiFetch<ReviewWorkspace>(`/api/reviews/${slug}/analyze/`, { method: 'POST' });
  },

  async runAiShareableStory(slug: string): Promise<ReviewWorkspace> {
    return apiFetch<ReviewWorkspace>(`/api/reviews/${slug}/story/generate/`, { method: 'POST' });
  },
};
