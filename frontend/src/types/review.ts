export type ReviewScope = 'individual' | 'team';

export type SourceKind =
  | 'journal'
  | 'calendar'
  | 'activity_csv'
  | 'project_log'
  | 'retrospective'
  | 'user_context';

export interface RecordEntry {
  id: string;
  sourceId: string;
  date: string | null; // ISO YYYY-MM-DD or null if undated
  year: number | null;
  monthIndex: number | null; // 0..11
  summary: string;
  rawExcerpt: string;
  locator: string;
  contributor?: string;
  isPrivate: boolean;
  isUserContext: boolean;
  duplicateGroupId?: string;
  metrics?: {
    tasksCompleted?: number;
    weekdays?: number;
    leaveDays?: number;
    approvalHours?: number;
    sentimentScore?: number; // -1..+1
    milestone?: string;
  };
}

export interface EvidenceSource {
  id: string;
  filename: string;
  kind: SourceKind;
  status: 'parsed' | 'partial_failure' | 'unreadable';
  statusNote?: string;
  isPrivate: boolean;
  isUserContext?: boolean;
  contributor?: string;
  entryCount: number;
}

export interface DuplicateCandidate {
  id: string;
  entryIds: [string, string];
  title: string;
  similarityReason: string;
  resolution: 'pending' | 'merged_duplicate' | 'kept_distinct';
}

export interface CoverageSummary {
  reviewYear: number;
  scope: ReviewScope;
  includedSources: number;
  failedSources: { filename: string; reason: string }[];
  coveredMonths: number[]; // 0..11
  missingMonths: number[]; // 0..11
  undatedContextCount: number;
  priorYearAvailable: boolean;
  includePriorYearComparison: boolean;
  monthDensity: {
    month: string;
    monthIndex: number;
    records: number;
    privateCount: number;
    covered: boolean;
  }[];
}

export type FindingKind = 'pattern' | 'turning_point' | 'blind_spot' | 'milestone' | 'conflict';

export interface Citation {
  id: string;
  label: string;
  locator: string;
  date: string | null;
  excerpt: string;
  sourceId: string;
  entryId: string;
  isPrivate: boolean;
  isUserContext: boolean;
}

export interface Finding {
  id: string;
  kind: FindingKind;
  title: string;
  observation: string;
  interpretation: string;
  confidenceNote: string;
  measureLabel?: string;
  measureValue?: string;
  citations: Citation[];
  conflictingEvidence?: string[];
  status: 'active' | 'revised' | 'dismissed';
  isPrivate: boolean;
  dependsOnPrivate: boolean;
  userRevisionNote?: string;
}

export interface QuestionTurn {
  id: string;
  question: string;
  carriedTopic: string;
  carriedPeriod: string;
  answer: string;
  citations: Citation[];
  clarificationPrompt?: string;
  isRevised?: boolean;
  createdAt: string;
}

export interface RevisionEvent {
  id: string;
  label: string;
  userContext: string;
  affectedRegions: string[];
  timestamp: string;
}

export interface PlanAction {
  id: string;
  findingId: string;
  findingTitle: string;
  title: string;
  firstStep: string;
  targetDate: string;
  observableMeasure: string;
  reconsiderDate: string;
  owner: string;
  progressPct: number;
  status: 'active' | 'edited' | 'stale_justification' | 'removed';
  dependsOnPrivate: boolean;
}

export interface StorySection {
  id: string;
  heading: string;
  body: string;
  citationLabels: string[];
  isRedacted: boolean;
  redactedReason?: string;
}

export interface ShareableStory {
  title: string;
  subtitle: string;
  sections: StorySection[];
  redactedItems: { label: string; reason: string }[];
  shareableMarkdown: string;
  emptyReason: string | null;
}

export interface TimelinePoint {
  month: string;
  monthIndex: number;
  tasksCompleted: number;
  weekdays: number;
  leaveDays: number;
  effectiveRate: number | null;
  milestone?: string;
  approvalHours?: number;
  sentimentScore?: number;
}

export interface ReviewWorkspace {
  id: string;
  fixtureKey: 'individual-2025' | 'team-2025' | 'showcase-2025' | 'blank-2025';
  title: string;
  scope: ReviewScope;
  reviewYear: number;
  revisionVersion: number;
  octoberLeaveDays: number;
  teamClarificationNote: string;
  includePriorYearComparison: boolean;
  strictPrivacyRedaction: boolean;
  sources: EvidenceSource[];
  entries: RecordEntry[];
  duplicates: DuplicateCandidate[];
  coverage: CoverageSummary;
  findings: Finding[];
  questions: QuestionTurn[];
  revisions: RevisionEvent[];
  planActions: PlanAction[];
  timeline: TimelinePoint[];
  story: ShareableStory;
  activeTopic: string;
  activePeriod: string;
  lastThoughtSteps: string[];
  aiReportSummary?: string;
  aiProviderMeta?: { provider?: string; model?: string; live?: boolean };
}
