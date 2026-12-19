import { useEffect, useState } from 'react';
import { apiClient, AuthUser, FixtureKey } from './api/apiClient';
import { ReviewWorkspace } from './types/review';
import { DossierMastheadDrawer, DossierOption } from './components/ported/DossierMastheadDrawer';
import { ChronicleLedgerScreen } from './screens/ChronicleLedgerScreen';
import { EvidenceAndPlanScreen } from './screens/EvidenceAndPlanScreen';
import { PrivacyStoryVaultScreen } from './screens/PrivacyStoryVaultScreen';
import { LoginScreen } from './screens/LoginScreen';

type ActId = 'chronicle-ledger' | 'evidence-and-plan' | 'privacy-story-vault';

const DOSSIER_OPTIONS: DossierOption[] = [
  {
    id: 'individual-2025',
    title: '2025 Individual Chronicle (Test A)',
    subtitle: 'Sept 20 / Oct 10 tasks · Oct 23 journal · Nov launch',
    scopeLabel: 'Individual',
    year: 2025,
    sourceCount: 4,
    findingCount: 3,
    badge: 'Test A',
  },
  {
    id: 'team-2025',
    title: '2025 Platform Team Retro (Test B)',
    subtitle: 'Q3–Q4 retros vs unchanged 18.5h approval log',
    scopeLabel: 'Team',
    year: 2025,
    sourceCount: 3,
    findingCount: 1,
    badge: 'Test B',
  },
  {
    id: 'showcase-2025',
    title: '2025 Full-Year Showcase (12 Months)',
    subtitle: '12-month cadence, 4 shipped launches, 2 private reflections',
    scopeLabel: 'Individual',
    year: 2025,
    sourceCount: 8,
    findingCount: 3,
    badge: 'Showcase',
  },
  {
    id: 'blank-2025',
    title: 'Blank 2025 Workspace',
    subtitle: 'Start from empty state with custom notes or files',
    scopeLabel: 'Individual',
    year: 2025,
    sourceCount: 0,
    findingCount: 0,
    badge: 'Empty',
  },
];

const ACTS: { id: ActId; label: string; shortLabel: string }[] = [
  { id: 'chronicle-ledger', label: '01 · Chronicle Ledger', shortLabel: '01 · Ledger' },
  { id: 'evidence-and-plan', label: '02 · Findings & Plan', shortLabel: '02 · Findings' },
  { id: 'privacy-story-vault', label: '03 · Privacy Vault', shortLabel: '03 · Story' },
];

export default function App() {
  const [activeAct, setActiveAct] = useState<ActId>('chronicle-ledger');
  const [authChecking, setAuthChecking] = useState(true);
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [workspace, setWorkspace] = useState<ReviewWorkspace | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorBanner, setErrorBanner] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;
    apiClient
      .getAuthMe()
      .then(async (auth) => {
        if (!mounted) return;
        if (auth.authenticated && auth.user) {
          setCurrentUser(auth.user);
          if (typeof window !== 'undefined' && window.location.pathname === '/login') {
            window.history.replaceState(null, '', '/workspace');
          }
          setIsLoading(true);
          const ws = await apiClient.loadWorkspace('individual-2025');
          if (!mounted) return;
          setWorkspace(ws);
          setIsLoading(false);
        } else {
          if (typeof window !== 'undefined' && window.location.pathname !== '/login') {
            window.history.replaceState(null, '', '/login');
          }
        }
        setAuthChecking(false);
      })
      .catch((err) => {
        if (!mounted) return;
        setErrorBanner(err instanceof Error ? err.message : 'Unable to check session.');
        setAuthChecking(false);
        setIsLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const handleAuthenticated = async (user: AuthUser) => {
    setCurrentUser(user);
    setErrorBanner(null);
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', '/workspace');
    }
    setIsLoading(true);
    try {
      const ws = await apiClient.loadWorkspace('individual-2025');
      setWorkspace(ws);
      setActiveAct('chronicle-ledger');
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Unable to load workspace.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await apiClient.logout();
    } catch {
      // Proceed to clear local session view cleanly
    }
    setCurrentUser(null);
    setWorkspace(null);
    setActiveAct('chronicle-ledger');
    if (typeof window !== 'undefined') {
      window.history.pushState(null, '', '/login');
    }
  };

  const handleSelectDossier = async (id: string) => {
    const key = id as FixtureKey;
    setIsLoading(true);
    setErrorBanner(null);
    try {
      const ws = await apiClient.loadWorkspace(key);
      setWorkspace(ws);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to switch dossier.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetFixture = async () => {
    if (!workspace) return;
    setIsLoading(true);
    setErrorBanner(null);
    try {
      const ws = await apiClient.resetWorkspace(workspace.fixtureKey);
      setWorkspace(ws);
    } catch (err) {
      setErrorBanner(err instanceof Error ? err.message : 'Failed to reset dossier.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleShareSafe = async (nextShareSafe: boolean) => {
    if (!workspace) return;
    const updated = await apiClient.togglePrivacyMode(workspace.id, nextShareSafe);
    setWorkspace(updated);
    if (nextShareSafe && activeAct !== 'privacy-story-vault') {
      setActiveAct('privacy-story-vault');
    }
  };

  if (authChecking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--color-base-100)] text-xs font-medium uppercase tracking-[0.2em] text-[var(--color-secondary)]">
        Opening ALMANAK Archive…
      </div>
    );
  }

  if (!currentUser) {
    return <LoginScreen onAuthenticated={handleAuthenticated} />;
  }

  if (!workspace) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[var(--color-base-100)] text-xs font-medium uppercase tracking-[0.2em] text-[var(--color-secondary)]">
        {errorBanner ? `Error: ${errorBanner}` : 'Loading ALMANAK Ledger…'}
      </div>
    );
  }

  return (
    <DossierMastheadDrawer
      brandTitle="ALMANAK"
      brandSubtitle="Archival Year-in-Review Analyst"
      dossiers={DOSSIER_OPTIONS}
      activeDossierId={workspace.fixtureKey}
      onSelectDossier={handleSelectDossier}
      acts={ACTS}
      activeActId={activeAct}
      onSelectAct={(id) => setActiveAct(id as ActId)}
      shareSafeMode={workspace.strictPrivacyRedaction}
      onToggleShareSafe={handleToggleShareSafe}
      currentUserLabel={currentUser.displayName}
      onLogout={handleLogout}
      drawerFooterSlot={
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-mono text-[11px] text-[var(--color-neutral)]">
            Connected to Django + PostgreSQL + Redis + Gemini 4 Hydrogen
          </span>
          <button
            type="button"
            onClick={handleResetFixture}
            className="rounded-[var(--radius-field)] border border-[var(--color-base-300)] px-3 py-1 font-mono text-xs text-[var(--color-base-content)] hover:bg-[var(--color-base-200)]"
          >
            Reset Active Fixture
          </button>
        </div>
      }
    >
      <main className="min-h-screen bg-[var(--color-base-100)] text-[var(--color-base-content)]">
        {activeAct === 'chronicle-ledger' && (
          <ChronicleLedgerScreen
            workspace={workspace}
            isLoading={isLoading}
            errorBanner={errorBanner}
            onDismissError={() => setErrorBanner(null)}
            onNavigateFindings={() => setActiveAct('evidence-and-plan')}
            onIngestNoteOrFile={async (payload) => {
              setIsLoading(true);
              const next = await apiClient.ingestNoteOrFile(workspace.id, payload);
              setWorkspace(next);
              setIsLoading(false);
            }}
            onLoadEdgeCasePack={async () => {
              setIsLoading(true);
              const next = await apiClient.loadEdgeCasePack(workspace.id);
              setWorkspace(next);
              setIsLoading(false);
            }}
            onResolveDuplicate={async (dupId, resolution) => {
              const next = await apiClient.resolveDuplicate(workspace.id, dupId, resolution);
              setWorkspace(next);
            }}
            onToggleSourcePrivacy={async (sourceId) => {
              const next = await apiClient.toggleSourcePrivacy(workspace.id, sourceId);
              setWorkspace(next);
            }}
            onLoadFixture={handleSelectDossier}
          />
        )}

        {activeAct === 'evidence-and-plan' && (
          <EvidenceAndPlanScreen
            workspace={workspace}
            onAskQuestion={async (q) => {
              const next = await apiClient.askQuestion(workspace.id, q);
              setWorkspace(next);
            }}
            onApplyLeaveDays={async (days, note) => {
              const next = await apiClient.applyLeaveRevision(workspace.id, days, note);
              setWorkspace(next);
            }}
            onApplyTeamClarification={async (note) => {
              const next = await apiClient.applyTeamClarification(workspace.id, note);
              setWorkspace(next);
            }}
            onToggleFindingDismiss={async (fid) => {
              const next = await apiClient.toggleFindingDismiss(workspace.id, fid);
              setWorkspace(next);
            }}
            onUpdatePlanAction={async (aid, patch) => {
              const next = await apiClient.updatePlanAction(workspace.id, aid, patch);
              setWorkspace(next);
            }}
            onRunAiAnalysis={async () => {
              const next = await apiClient.runAiReportAnalysis(workspace.id);
              setWorkspace(next);
            }}
            onNavigateStory={() => setActiveAct('privacy-story-vault')}
          />
        )}

        {activeAct === 'privacy-story-vault' && (
          <PrivacyStoryVaultScreen
            workspace={workspace}
            onToggleSourcePrivacy={async (sourceId) => {
              const next = await apiClient.toggleSourcePrivacy(workspace.id, sourceId);
              setWorkspace(next);
            }}
            onToggleStrictRedaction={() => handleToggleShareSafe(!workspace.strictPrivacyRedaction)}
            onRunAiStory={async () => {
              const next = await apiClient.runAiShareableStory(workspace.id);
              setWorkspace(next);
            }}
          />
        )}
      </main>
    </DossierMastheadDrawer>
  );
}
