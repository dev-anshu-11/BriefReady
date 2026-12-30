import type {
  AnalysisIntelligenceResult,
  AuthUser,
  BriefSections,
  BriefVersionRecord,
  DecisionAuthority,
  HandoffPackageRecord,
  ItemClassification,
  MemoryItemRecord,
  ProjectDetailBundle,
  ProjectSummary,
  QuestionPriority,
  RequirementType,
  ReviewState,
  SourceOrigin,
  SourceType,
  TraceabilityRow,
} from '../types/domain';

const TOKEN_KEY = 'briefready-auth-token';

export function getStoredToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setStoredToken(token: string | null): void {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token);
    else localStorage.removeItem(TOKEN_KEY);
  } catch {
    // ignore
  }
}

export class ApiError extends Error {
  code: string;
  status: number;
  retryable: boolean;

  constructor(message: string, status: number, code = 'API_ERROR', retryable = false) {
    super(message);
    this.status = status;
    this.code = code;
    this.retryable = retryable;
  }
}

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) ?? {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(path, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(
      data?.message || data?.error || `Request failed (${res.status})`,
      res.status,
      data?.code || 'REQUEST_FAILED',
      Boolean(data?.retryable)
    );
  }
  return data as T;
}

export const briefApi = {
  health: () => request<{ ok: boolean; database: string; aiConfigured: boolean; aiMode: string }>('/api/health'),

  // Auth & Demo
  me: () => request<{ user: AuthUser }>('/api/auth/me'),
  register: (body: { email: string; name: string; password: string; workspaceName?: string }) =>
    request<{ token: string; user: AuthUser }>('/api/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body: { email: string; password: string }) =>
    request<{ token: string; user: AuthUser }>('/api/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  logout: () => request<{ ok: boolean }>('/api/auth/logout', { method: 'POST' }),
  startDemoSession: () => request<{ token: string; user: AuthUser }>('/api/demo/session', { method: 'POST' }),
  resetDemo: () => request<{ ok: boolean; message: string }>('/api/demo/reset', { method: 'POST' }),

  // Projects
  listProjects: (includeArchived = false) =>
    request<{ projects: ProjectSummary[] }>(`/api/projects?includeArchived=${includeArchived}`),
  getProject: (id: string) => request<ProjectDetailBundle>(`/api/projects/${id}`),
  createProject: (body: {
    name: string;
    clientName?: string;
    domainProfiles?: string[];
    customCategoryNote?: string;
    description?: string;
  }) => request<ProjectDetailBundle>('/api/projects', { method: 'POST', body: JSON.stringify(body) }),
  archiveProject: (id: string) => request<{ ok: boolean }>(`/api/projects/${id}/archive`, { method: 'POST' }),
  restoreProject: (id: string) => request<{ ok: boolean }>(`/api/projects/${id}/restore`, { method: 'POST' }),

  // Sources & Analysis
  addSource: (
    projectId: string,
    body: {
      title: string;
      content: string;
      origin: SourceOrigin;
      type?: SourceType;
      author?: string;
      sourceDate?: string;
    }
  ) =>
    request<{ source: unknown; duplicateWarning: boolean; injectionWarnings: string[] }>(
      `/api/projects/${projectId}/sources`,
      { method: 'POST', body: JSON.stringify(body) }
    ),
  analyze: (projectId: string, sourceIds?: string[]) =>
    request<{
      mode: string;
      honestNotice: string;
      itemsCreated: number;
      questionsCreated: number;
      injectionWarnings: string[];
      bundle: ProjectDetailBundle;
    }>(`/api/projects/${projectId}/analyze`, { method: 'POST', body: JSON.stringify({ sourceIds }) }),

  // Items
  createManualItem: (
    projectId: string,
    body: {
      title: string;
      statement: string;
      type: RequirementType;
      classification: ItemClassification;
      reason?: string;
      sourceVersionId?: string;
      evidenceQuote?: string;
    }
  ) => request(`/api/projects/${projectId}/items`, { method: 'POST', body: JSON.stringify(body) }),
  reviewItem: (
    projectId: string,
    itemId: string,
    body: { reviewState?: ReviewState; classification?: ItemClassification; title?: string; statement?: string }
  ) =>
    request(`/api/projects/${projectId}/items/${itemId}/review`, {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  // Questions & Decisions
  createQuestion: (
    projectId: string,
    body: { question: string; whyItMatters?: string; priority: QuestionPriority; itemId?: string; itemCode?: string }
  ) => request(`/api/projects/${projectId}/questions`, { method: 'POST', body: JSON.stringify(body) }),
  answerQuestion: (
    projectId: string,
    questionId: string,
    body: { body?: string; provenance?: 'client_reply' | 'recorded_by_team'; dismissReason?: string }
  ) =>
    request(`/api/projects/${projectId}/questions/${questionId}/answer`, {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  createDecision: (
    projectId: string,
    body: {
      title: string;
      statement: string;
      rationale?: string;
      authority: DecisionAuthority;
      linkedItemIds?: string[];
    }
  ) => request(`/api/projects/${projectId}/decisions`, { method: 'POST', body: JSON.stringify(body) }),
  approveDecision: (
    projectId: string,
    decisionId: string,
    body: { approvalNote?: string; authority?: DecisionAuthority }
  ) =>
    request(`/api/projects/${projectId}/decisions/${decisionId}/approve`, {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  supersedeDecision: (
    projectId: string,
    decisionId: string,
    body: { statement: string; rationale?: string; authority?: DecisionAuthority }
  ) =>
    request(`/api/projects/${projectId}/decisions/${decisionId}/supersede`, {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  // Brief
  generateBrief: (projectId: string, sections?: Partial<BriefSections>) =>
    request<{ brief: BriefVersionRecord }>(`/api/projects/${projectId}/brief/generate`, {
      method: 'POST',
      body: JSON.stringify({ sections }),
    }),
  saveBriefSections: (projectId: string, sections: Partial<BriefSections>) =>
    request<{ brief: BriefVersionRecord; createdNewDraft: boolean }>(`/api/projects/${projectId}/brief`, {
      method: 'PATCH',
      body: JSON.stringify({ sections }),
    }),
  approveBrief: (projectId: string, openItemsAcknowledged: boolean) =>
    request<{ brief: BriefVersionRecord }>(`/api/projects/${projectId}/brief/approve`, {
      method: 'POST',
      body: JSON.stringify({ openItemsAcknowledged }),
    }),

  // Assumptions, Exclusions, Baselines, Changes
  addAssumption: (projectId: string, body: { statement: string; owner?: string; impact?: string }) =>
    request(`/api/projects/${projectId}/assumptions`, { method: 'POST', body: JSON.stringify(body) }),
  addExclusion: (projectId: string, body: { statement: string; rationale?: string; approve?: boolean }) =>
    request(`/api/projects/${projectId}/exclusions`, { method: 'POST', body: JSON.stringify(body) }),
  createBaseline: (projectId: string) =>
    request(`/api/projects/${projectId}/baselines`, { method: 'POST' }),
  proposeChange: (
    projectId: string,
    body: { title: string; proposedValue: string; changeType?: string; currentValue?: string; evidenceQuote?: string }
  ) => request(`/api/projects/${projectId}/changes/propose`, { method: 'POST', body: JSON.stringify(body) }),
  reviewChange: (projectId: string, changeId: string, status: 'approved' | 'rejected' | 'deferred') =>
    request(`/api/projects/${projectId}/changes/${changeId}/review`, {
      method: 'POST',
      body: JSON.stringify({ status }),
    }),

  // Handoff, Traceability, Intelligence, Review Links
  generateHandoff: (projectId: string, overrideReason?: string) =>
    request<{ handoff: HandoffPackageRecord }>(`/api/projects/${projectId}/handoff`, {
      method: 'POST',
      body: JSON.stringify({ overrideReason }),
    }),
  getTraceability: (projectId: string) =>
    request<{ rows: TraceabilityRow[] }>(`/api/projects/${projectId}/traceability`),
  getIntelligence: (projectId: string) =>
    request<AnalysisIntelligenceResult>(`/api/projects/${projectId}/intelligence`),
  createReviewLink: (projectId: string) =>
    request<{ id: string; token: string; expiresAt: string; briefVersion: number }>(
      `/api/projects/${projectId}/review-links`,
      { method: 'POST' }
    ),
  revokeReviewLink: (projectId: string, linkId: string) =>
    request<{ ok: boolean }>(`/api/projects/${projectId}/review-links/${linkId}/revoke`, { method: 'POST' }),
  getSharedReview: (token: string) =>
    request<{
      projectName: string;
      clientName: string;
      isDemo: boolean;
      expiresAt: string;
      reviewerEmail: string | null;
      approvedAt: string | null;
      brief: {
        versionNumber: number;
        status: string;
        contentHash: string;
        sections: BriefSections;
        snapshot: {
          confirmedItems: Array<{ code: string; title: string; statement: string }>;
          unclearItems: Array<{ code: string; title: string; statement: string }>;
          missingDecisions: Array<{ code: string; title: string; reason: string }>;
          approvedDecisions: Array<{ code: string; title: string; statement: string; authority: DecisionAuthority }>;
          exclusions: Array<{ code: string; statement: string; status: string }>;
          blockingQuestions: Array<{ code: string; question: string; priority: QuestionPriority }>;
        };
      };
    }>(`/api/review/${encodeURIComponent(token)}`),
  submitReviewComment: (token: string, body: { name: string; email: string; comment: string }) =>
    request<{ ok: boolean; message: string }>(`/api/review/${encodeURIComponent(token)}/comment`, {
      method: 'POST',
      body: JSON.stringify(body),
    }),
  approveSharedReview: (token: string, body: { name: string; email: string }) =>
    request<{ ok: boolean; approvedAt: string; contentHash?: string }>(`/api/review/${encodeURIComponent(token)}/approve`, {
      method: 'POST',
      body: JSON.stringify(body),
    }),

  // Lifecycle & Handover Assistant
  getLifecycle: (projectId: string) =>
    request<{
      stage: string;
      staleBrief: boolean;
      staleReason: string | null;
      changesSinceBaseline: number;
      approvedDecisionsCount: number;
      ageingQuestions: Array<{ code: string; question: string; priority: QuestionPriority; ageHours: number }>;
      lessonsDraft: Array<{ title: string; content: string; originLabel: string }>;
    }>(`/api/projects/${projectId}/lifecycle`),
  askHandoverAssistant: (projectId: string, question: string) =>
    request<{
      found: boolean;
      answer: string;
      citations: Array<{ code: string; kind: string; text: string }>;
    }>(`/api/projects/${projectId}/handover-assistant`, {
      method: 'POST',
      body: JSON.stringify({ question }),
    }),

  // Memory
  getMemory: (projectId?: string) =>
    request<{ organizationMemory: MemoryItemRecord[]; projectMemory: MemoryItemRecord[] }>(
      `/api/memory${projectId ? `?projectId=${encodeURIComponent(projectId)}` : ''}`
    ),
  addMemory: (body: {
    scope: 'project' | 'organization';
    projectId?: string;
    title: string;
    content: string;
    category?: string;
    originLabel?: string;
    redactionChecked?: boolean;
  }) => request(`/api/memory`, { method: 'POST', body: JSON.stringify(body) }),
  approveMemory: (id: string) => request(`/api/memory/${id}/approve`, { method: 'POST' }),
  deleteMemory: (id: string) => request(`/api/memory/${id}`, { method: 'DELETE' }),
};
