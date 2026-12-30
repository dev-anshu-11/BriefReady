// Canonical BriefReady domain contracts aligned with Instructions/SRS.md

export type Role = 'owner' | 'admin' | 'lead' | 'contributor' | 'viewer' | 'client';

export type SourceOrigin = 'client' | 'team' | 'unknown';

export type SourceType = 'paste' | 'upload_txt' | 'upload_md' | 'client_comment';

export type ProcessingState = 'queued' | 'processing' | 'ready' | 'failed';

/**
 * Mandatory four-class AI classification (SRS §9.1).
 * Strictly separate from ReviewState.
 */
export type ItemClassification =
  | 'confirmed'
  | 'unclear'
  | 'missing_decision'
  | 'ai_insight';

export type ReviewState = 'pending' | 'accepted' | 'rejected' | 'superseded';

export type RequirementType =
  | 'functional'
  | 'non_functional'
  | 'constraint'
  | 'business_rule'
  | 'data'
  | 'integration';

export type QuestionPriority = 'blocking' | 'important' | 'optional';

export type QuestionStatus = 'draft' | 'ready' | 'sent' | 'answered' | 'dismissed';

export type DecisionAuthority = 'client' | 'team';

export type DecisionStatus = 'proposed' | 'approved' | 'rejected' | 'superseded';

export type BriefStatus = 'draft' | 'approved' | 'superseded';

export type AssumptionStatus = 'unvalidated' | 'validated' | 'invalidated';

export type ExclusionStatus = 'proposed' | 'approved' | 'rejected';

export type ChangeType = 'added' | 'modified' | 'removed' | 'clarification';

export type ChangeProposalStatus = 'pending' | 'approved' | 'rejected' | 'deferred';

export type AnalysisMode = 'live_gemini' | 'precomputed_demo' | 'local_rule_based';

export type ProjectDomain =
  | 'Web Applications'
  | 'Mobile Applications'
  | 'Desktop Applications'
  | 'SaaS Platforms'
  | 'E-commerce Systems'
  | 'APIs and Backend Services'
  | 'AI / Machine Learning Products'
  | 'Cybersecurity Tools'
  | 'Cloud / DevOps Systems'
  | 'Data Platforms'
  | 'Games'
  | 'Enterprise Software'
  | 'Integrations / Automation'
  | 'Custom / Other';

export const PROJECT_DOMAINS: ProjectDomain[] = [
  'Web Applications',
  'Mobile Applications',
  'Desktop Applications',
  'SaaS Platforms',
  'E-commerce Systems',
  'APIs and Backend Services',
  'AI / Machine Learning Products',
  'Cybersecurity Tools',
  'Cloud / DevOps Systems',
  'Data Platforms',
  'Games',
  'Enterprise Software',
  'Integrations / Automation',
  'Custom / Other',
];

export const CLASSIFICATION_META: Record<
  ItemClassification,
  {
    label: string;
    shortLabel: string;
    helper: string;
    canEnterBaseline: boolean;
  }
> = {
  confirmed: {
    label: 'Confirmed Requirement',
    shortLabel: 'Confirmed',
    helper: 'The client said this, or it was approved through a recorded decision.',
    canEnterBaseline: true,
  },
  unclear: {
    label: 'Unclear Requirement',
    shortLabel: 'Unclear',
    helper: 'Mentioned in the source, but needs more detail before committing.',
    canEnterBaseline: false,
  },
  missing_decision: {
    label: 'Missing Decision',
    shortLabel: 'Missing Decision',
    helper: 'Nobody has chosen this yet. It is NOT a requirement.',
    canEnterBaseline: false,
  },
  ai_insight: {
    label: 'Proposed AI Insight',
    shortLabel: 'AI Insight',
    helper: 'A suggestion for your team to consider — never an approved requirement.',
    canEnterBaseline: false,
  },
};

export interface AuthUser {
  id: string;
  email: string;
  name: string;
  organizationId: string;
  organizationName: string;
  role: Role;
  isDemo: boolean;
}

export interface ProjectRecord {
  id: string;
  organizationId: string;
  name: string;
  clientName: string;
  domainProfiles: string[];
  customCategoryNote: string;
  description: string;
  language: string;
  archived: boolean;
  isDemo: boolean;
  createdAt: string;
  createdBy: string;
  updatedAt: string;
}

export interface ProjectCounts {
  sources: number;
  itemsTotal: number;
  pendingReview: number;
  confirmedAccepted: number;
  confirmedPending: number;
  unclearOpen: number;
  missingDecisionsOpen: number;
  aiInsights: number;
  questionsOpen: number;
  questionsBlocking: number;
  decisionsApproved: number;
  decisionsProposed: number;
  briefStatus: BriefStatus | 'none';
  briefVersion: number;
  briefStale: boolean;
  baselinesCount: number;
  pendingChanges: number;
  unresolvedConflicts: number;
  assumptionsCount: number;
  exclusionsCount: number;
}

export interface NextAction {
  label: string;
  description: string;
  stage: 'sources' | 'requirements' | 'clarify' | 'brief' | 'handoff';
  route: string;
}

export interface ProjectSummary extends ProjectRecord {
  counts: ProjectCounts;
  nextAction: NextAction;
}

export interface SourceRecord {
  id: string;
  organizationId: string;
  projectId: string;
  title: string;
  origin: SourceOrigin;
  type: SourceType;
  author: string;
  sourceDate: string;
  latestVersionId: string;
  processingState: ProcessingState;
  errorMessage?: string;
  content: string;
  contentHash: string;
  versionNumber: number;
  duplicateWarning?: boolean;
  createdAt: string;
  createdBy: string;
}

export interface SourceVersionRecord {
  id: string;
  organizationId: string;
  projectId: string;
  sourceId: string;
  versionNumber: number;
  content: string;
  contentHash: string;
  origin: SourceOrigin;
  author: string;
  createdAt: string;
  createdBy: string;
}

export interface EvidenceSpanRecord {
  id: string;
  sourceVersionId: string;
  sourceTitle: string;
  sourceOrigin: SourceOrigin;
  startOffset: number;
  endOffset: number;
  quote: string;
  verified: boolean;
}

export interface ItemRecord {
  id: string;
  organizationId: string;
  projectId: string;
  code: string;
  title: string;
  statement: string;
  type: RequirementType;
  classification: ItemClassification;
  reviewState: ReviewState;
  reason: string;
  origin: 'ai' | 'manual' | 'demo_seed' | 'local_rule';
  analysisMode?: AnalysisMode;
  approvalRecordId?: string;
  conflictWithItemIds: string[];
  duplicateOfItemId?: string;
  evidence: EvidenceSpanRecord[];
  createdAt: string;
  createdBy: string;
  updatedAt: string;
  updatedBy: string;
}

export interface AnswerRecord {
  id: string;
  questionId: string;
  body: string;
  provenance: 'client_reply' | 'recorded_by_team';
  recordedBy: string;
  recordedAt: string;
  sourceId?: string;
}

export interface ClarificationQuestionRecord {
  id: string;
  organizationId: string;
  projectId: string;
  code: string;
  itemId?: string;
  itemCode?: string;
  question: string;
  whyItMatters: string;
  suggestedOptions: string[];
  priority: QuestionPriority;
  status: QuestionStatus;
  dismissReason?: string;
  answers: AnswerRecord[];
  createdAt: string;
  createdBy: string;
}

export interface DecisionRecord {
  id: string;
  organizationId: string;
  projectId: string;
  code: string;
  title: string;
  statement: string;
  options: string[];
  rationale: string;
  authority: DecisionAuthority;
  status: DecisionStatus;
  linkedItemIds: string[];
  approverName?: string;
  approverId?: string;
  approvalNote?: string;
  approvedAt?: string;
  supersededById?: string;
  evidenceQuote?: string;
  createdAt: string;
  createdBy: string;
}

export interface AssumptionRecord {
  id: string;
  organizationId: string;
  projectId: string;
  code: string;
  statement: string;
  owner: string;
  impact: string;
  status: AssumptionStatus;
  linkedItemIds: string[];
  createdAt: string;
  createdBy: string;
}

export interface ExclusionRecord {
  id: string;
  organizationId: string;
  projectId: string;
  code: string;
  statement: string;
  rationale: string;
  status: ExclusionStatus;
  approvedBy?: string;
  createdAt: string;
  createdBy: string;
}

export interface BriefSections {
  overview: string;
  goals: string;
  users: string;
  nextSteps: string;
  risksNote: string;
}

export interface BriefVersionRecord {
  id: string;
  organizationId: string;
  projectId: string;
  versionNumber: number;
  status: BriefStatus;
  isStale: boolean;
  staleReason?: string;
  contentHash?: string;
  sections: BriefSections;
  snapshot: {
    confirmedItems: Array<{ code: string; title: string; statement: string; evidenceQuote?: string; authorityNote?: string }>;
    unclearItems: Array<{ code: string; title: string; statement: string; evidenceQuote?: string }>;
    missingDecisions: Array<{ code: string; title: string; reason: string }>;
    aiInsights: Array<{ code: string; title: string; reason: string }>;
    blockingQuestions: Array<{ code: string; question: string; priority: QuestionPriority }>;
    approvedDecisions: Array<{ code: string; title: string; statement: string; authority: DecisionAuthority; approverName?: string }>;
    assumptions: Array<{ code: string; statement: string; status: AssumptionStatus }>;
    exclusions: Array<{ code: string; statement: string; status: ExclusionStatus }>;
  };
  approvedBy?: string;
  approvedAt?: string;
  openItemsAcknowledged?: boolean;
  createdAt: string;
  createdBy: string;
}

export interface ScopeBaselineRecord {
  id: string;
  organizationId: string;
  projectId: string;
  versionNumber: number;
  briefVersionId: string;
  contentHash: string;
  itemsSnapshot: Array<{ id: string; code: string; title: string; statement: string; classification: ItemClassification }>;
  decisionsSnapshot: Array<{ id: string; code: string; title: string; statement: string; authority: DecisionAuthority }>;
  exclusionsSnapshot: Array<{ id: string; code: string; statement: string }>;
  approvedBy: string;
  approvedAt: string;
}

export interface ChangeProposalRecord {
  id: string;
  organizationId: string;
  projectId: string;
  baselineId: string;
  sourceId?: string;
  changeType: ChangeType;
  title: string;
  currentValue: string;
  proposedValue: string;
  evidenceQuote: string;
  impactSummary: string;
  status: ChangeProposalStatus;
  reviewedBy?: string;
  reviewedAt?: string;
  createdAt: string;
}

export interface HandoffWorkItem {
  id: string;
  itemId: string;
  itemCode: string;
  title: string;
  statement: string;
  acceptanceCriteria: string[];
  aiDraftedCriteria: boolean;
  evidenceQuote?: string;
  complexity: 'S' | 'M' | 'L' | 'XL';
  effortRange: string;
}

export interface HandoffPackageRecord {
  id: string;
  organizationId: string;
  projectId: string;
  briefVersionId: string;
  readinessWarnings: string[];
  overrideReason?: string;
  workItems: HandoffWorkItem[];
  approvedDecisions: Array<{ code: string; title: string; statement: string; authority: DecisionAuthority }>;
  assumptions: Array<{ code: string; statement: string; status: AssumptionStatus }>;
  exclusions: Array<{ code: string; statement: string }>;
  openQuestions: Array<{ code: string; question: string; priority: QuestionPriority }>;
  createdAt: string;
  createdBy: string;
}

export interface MemoryItemRecord {
  id: string;
  organizationId: string;
  projectId: string | null;
  scope: 'project' | 'organization';
  title: string;
  content: string;
  category: 'standard' | 'template' | 'glossary' | 'lesson' | 'project_fact';
  status: 'proposed' | 'approved' | 'deprecated';
  originLabel: string;
  approvedBy?: string;
  redactionChecked: boolean;
  createdAt: string;
  createdBy: string;
}

export interface ReviewLinkRecord {
  id: string;
  organizationId: string;
  projectId: string;
  briefVersionId: string;
  tokenPreview: string;
  expiresAt: string;
  revoked: boolean;
  reviewerEmail?: string;
  approvedAt?: string;
  createdBy: string;
  createdAt: string;
}

export interface AuditEventRecord {
  id: string;
  organizationId: string;
  projectId: string | null;
  actorType: 'human' | 'ai_service' | 'system';
  actorName: string;
  action: string;
  entityType: string;
  entityId: string;
  summary: string;
  metadata?: Record<string, unknown>;
  createdAt: string;
}

export interface AnalysisRunRecord {
  id: string;
  organizationId: string;
  projectId: string;
  mode: AnalysisMode;
  model: string;
  promptVersion: string;
  sourceVersionIds: string[];
  itemsCreated: number;
  questionsCreated: number;
  injectionWarnings: string[];
  outcome: 'success' | 'failed';
  errorMessage?: string;
  createdAt: string;
}

export interface ProjectDetailBundle {
  project: ProjectSummary;
  sources: SourceRecord[];
  items: ItemRecord[];
  questions: ClarificationQuestionRecord[];
  decisions: DecisionRecord[];
  assumptions: AssumptionRecord[];
  exclusions: ExclusionRecord[];
  briefVersions: BriefVersionRecord[];
  baselines: ScopeBaselineRecord[];
  changes: ChangeProposalRecord[];
  handoffs: HandoffPackageRecord[];
  analysisRuns: AnalysisRunRecord[];
  reviewLinks: ReviewLinkRecord[];
  auditEvents: AuditEventRecord[];
}

export interface AnalysisIntelligenceResult {
  risks: Array<{
    id: string;
    title: string;
    likelihood: 'Low' | 'Medium' | 'High';
    impact: 'Low' | 'Medium' | 'High';
    rationale: string;
    mitigation: string;
    linkedItemCodes: string[];
    status: 'proposed';
  }>;
  feasibility: Array<{
    itemCode: string;
    title: string;
    verdict: 'looks_feasible' | 'needs_investigation' | 'conflicts_with_constraint';
    basis: string;
  }>;
  estimates: Array<{
    itemCode: string;
    title: string;
    classification: ItemClassification;
    complexity: 'S' | 'M' | 'L' | 'XL' | 'N/A';
    effortRange: string;
    basis: string;
  }>;
  dependencies: Array<{
    fromCode: string;
    toCode: string;
    reason: string;
  }>;
  cycles: string[][];
  compatibility: Array<{
    topic: string;
    status: 'compatible' | 'unverified' | 'conflict';
    basis: string;
  }>;
}

export interface TraceabilityRow {
  itemId: string;
  itemCode: string;
  title: string;
  classification: ItemClassification;
  reviewState: ReviewState;
  sourceTitle: string | null;
  evidenceVerified: boolean;
  questionCodes: string[];
  decisionCodes: string[];
  inBrief: boolean;
  inHandoff: boolean;
  orphanReason: string | null;
}
