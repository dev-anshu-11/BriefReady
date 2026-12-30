import { getDb } from '../db.ts';
import { writeAuditEvent } from '../auth.ts';
import {
  computeNextAction,
  findContradictionPairs,
  findDuplicatePairs,
  nowIso,
  sha256,
  uid,
} from '../domain/policy.ts';
import type {
  AnalysisIntelligenceResult,
  AnalysisRunRecord,
  AssumptionRecord,
  AuditEventRecord,
  BriefSections,
  BriefVersionRecord,
  ChangeProposalRecord,
  ClarificationQuestionRecord,
  DecisionRecord,
  EvidenceSpanRecord,
  ExclusionRecord,
  HandoffPackageRecord,
  HandoffWorkItem,
  ItemRecord,
  ProjectCounts,
  ProjectDetailBundle,
  ProjectRecord,
  ProjectSummary,
  ReviewLinkRecord,
  ScopeBaselineRecord,
  SourceRecord,
  TraceabilityRow,
} from '../../src/types/domain.ts';

function safeJson<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function getProjectRow(orgId: string, projectId: string): ProjectRecord | null {
  const db = getDb();
  const row = db
    .prepare('SELECT * FROM projects WHERE id = ? AND organization_id = ?')
    .get(projectId, orgId) as Record<string, unknown> | undefined;
  if (!row) return null;
  return mapProjectRow(row);
}

function mapProjectRow(r: Record<string, unknown>): ProjectRecord {
  return {
    id: String(r.id),
    organizationId: String(r.organization_id),
    name: String(r.name),
    clientName: String(r.client_name ?? ''),
    domainProfiles: safeJson<string[]>(r.domain_profiles_json as string, []),
    customCategoryNote: String(r.custom_category_note ?? ''),
    description: String(r.description ?? ''),
    language: String(r.language ?? 'en'),
    archived: Boolean(r.archived),
    isDemo: Boolean(r.is_demo),
    createdAt: String(r.created_at),
    createdBy: String(r.created_by),
    updatedAt: String(r.updated_at),
  };
}

export function getSources(orgId: string, projectId: string): SourceRecord[] {
  const db = getDb();
  const rows = db
    .prepare(`
      SELECT s.*, sv.version_number, sv.content, sv.content_hash
      FROM sources s
      JOIN source_versions sv ON sv.id = s.latest_version_id
      WHERE s.organization_id = ? AND s.project_id = ?
      ORDER BY s.created_at DESC
    `)
    .all(orgId, projectId) as Array<Record<string, unknown>>;

  return rows.map((r) => ({
    id: String(r.id),
    organizationId: String(r.organization_id),
    projectId: String(r.project_id),
    title: String(r.title),
    origin: String(r.origin) as SourceRecord['origin'],
    type: String(r.type) as SourceRecord['type'],
    author: String(r.author ?? ''),
    sourceDate: String(r.source_date ?? ''),
    latestVersionId: String(r.latest_version_id),
    processingState: String(r.processing_state) as SourceRecord['processingState'],
    errorMessage: r.error_message ? String(r.error_message) : undefined,
    content: String(r.content ?? ''),
    contentHash: String(r.content_hash ?? ''),
    versionNumber: Number(r.version_number ?? 1),
    duplicateWarning: Boolean(r.duplicate_warning),
    createdAt: String(r.created_at),
    createdBy: String(r.created_by),
  }));
}

export function getItems(orgId: string, projectId: string): ItemRecord[] {
  const db = getDb();
  const rows = db
    .prepare(`
      SELECT * FROM items
      WHERE organization_id = ? AND project_id = ?
      ORDER BY created_at ASC, code ASC
    `)
    .all(orgId, projectId) as Array<Record<string, unknown>>;

  const spanRows = db
    .prepare(`
      SELECT * FROM evidence_spans
      WHERE organization_id = ? AND project_id = ?
    `)
    .all(orgId, projectId) as Array<Record<string, unknown>>;

  const spansByItem = new Map<string, EvidenceSpanRecord[]>();
  for (const s of spanRows) {
    const itemId = String(s.item_id);
    const list = spansByItem.get(itemId) ?? [];
    list.push({
      id: String(s.id),
      sourceVersionId: String(s.source_version_id),
      sourceTitle: String(s.source_title),
      sourceOrigin: String(s.source_origin) as EvidenceSpanRecord['sourceOrigin'],
      startOffset: Number(s.start_offset),
      endOffset: Number(s.end_offset),
      quote: String(s.quote),
      verified: Boolean(s.verified),
    });
    spansByItem.set(itemId, list);
  }

  return rows.map((r) => ({
    id: String(r.id),
    organizationId: String(r.organization_id),
    projectId: String(r.project_id),
    code: String(r.code),
    title: String(r.title),
    statement: String(r.statement),
    type: String(r.type) as ItemRecord['type'],
    classification: String(r.classification) as ItemRecord['classification'],
    reviewState: String(r.review_state) as ItemRecord['reviewState'],
    reason: String(r.reason ?? ''),
    origin: String(r.origin) as ItemRecord['origin'],
    analysisMode: r.analysis_mode ? (String(r.analysis_mode) as ItemRecord['analysisMode']) : undefined,
    approvalRecordId: r.approval_record_id ? String(r.approval_record_id) : undefined,
    conflictWithItemIds: safeJson<string[]>(r.conflict_with_json as string, []),
    duplicateOfItemId: r.duplicate_of_item_id ? String(r.duplicate_of_item_id) : undefined,
    evidence: spansByItem.get(String(r.id)) ?? [],
    createdAt: String(r.created_at),
    createdBy: String(r.created_by),
    updatedAt: String(r.updated_at),
    updatedBy: String(r.updated_by),
  }));
}

export function getQuestions(orgId: string, projectId: string): ClarificationQuestionRecord[] {
  const db = getDb();
  const rows = db
    .prepare(`
      SELECT * FROM questions
      WHERE organization_id = ? AND project_id = ?
      ORDER BY
        CASE priority WHEN 'blocking' THEN 0 WHEN 'important' THEN 1 ELSE 2 END,
        created_at ASC
    `)
    .all(orgId, projectId) as Array<Record<string, unknown>>;

  const ansRows = db
    .prepare(`
      SELECT * FROM answers
      WHERE organization_id = ? AND project_id = ?
      ORDER BY recorded_at ASC
    `)
    .all(orgId, projectId) as Array<Record<string, unknown>>;

  const ansByQ = new Map<string, ClarificationQuestionRecord['answers']>();
  for (const a of ansRows) {
    const qId = String(a.question_id);
    const list = ansByQ.get(qId) ?? [];
    list.push({
      id: String(a.id),
      questionId: qId,
      body: String(a.body),
      provenance: String(a.provenance) as 'client_reply' | 'recorded_by_team',
      recordedBy: String(a.recorded_by),
      recordedAt: String(a.recorded_at),
      sourceId: a.source_id ? String(a.source_id) : undefined,
    });
    ansByQ.set(qId, list);
  }

  return rows.map((r) => ({
    id: String(r.id),
    organizationId: String(r.organization_id),
    projectId: String(r.project_id),
    code: String(r.code),
    itemId: r.item_id ? String(r.item_id) : undefined,
    itemCode: r.item_code ? String(r.item_code) : undefined,
    question: String(r.question),
    whyItMatters: String(r.why_it_matters ?? ''),
    suggestedOptions: safeJson<string[]>(r.suggested_options_json as string, []),
    priority: String(r.priority) as ClarificationQuestionRecord['priority'],
    status: String(r.status) as ClarificationQuestionRecord['status'],
    dismissReason: r.dismiss_reason ? String(r.dismiss_reason) : undefined,
    answers: ansByQ.get(String(r.id)) ?? [],
    createdAt: String(r.created_at),
    createdBy: String(r.created_by),
  }));
}

export function getDecisions(orgId: string, projectId: string): DecisionRecord[] {
  const db = getDb();
  const rows = db
    .prepare(`
      SELECT * FROM decisions
      WHERE organization_id = ? AND project_id = ?
      ORDER BY created_at DESC
    `)
    .all(orgId, projectId) as Array<Record<string, unknown>>;

  return rows.map((r) => ({
    id: String(r.id),
    organizationId: String(r.organization_id),
    projectId: String(r.project_id),
    code: String(r.code),
    title: String(r.title),
    statement: String(r.statement),
    options: safeJson<string[]>(r.options_json as string, []),
    rationale: String(r.rationale ?? ''),
    authority: String(r.authority) as DecisionRecord['authority'],
    status: String(r.status) as DecisionRecord['status'],
    linkedItemIds: safeJson<string[]>(r.linked_item_ids_json as string, []),
    approverName: r.approver_name ? String(r.approver_name) : undefined,
    approverId: r.approver_id ? String(r.approver_id) : undefined,
    approvalNote: r.approval_note ? String(r.approval_note) : undefined,
    approvedAt: r.approved_at ? String(r.approved_at) : undefined,
    supersededById: r.superseded_by_id ? String(r.superseded_by_id) : undefined,
    evidenceQuote: r.evidence_quote ? String(r.evidence_quote) : undefined,
    createdAt: String(r.created_at),
    createdBy: String(r.created_by),
  }));
}

export function getAssumptions(orgId: string, projectId: string): AssumptionRecord[] {
  const db = getDb();
  const rows = db
    .prepare('SELECT * FROM assumptions WHERE organization_id = ? AND project_id = ? ORDER BY created_at DESC')
    .all(orgId, projectId) as Array<Record<string, unknown>>;

  return rows.map((r) => ({
    id: String(r.id),
    organizationId: String(r.organization_id),
    projectId: String(r.project_id),
    code: String(r.code),
    statement: String(r.statement),
    owner: String(r.owner ?? ''),
    impact: String(r.impact ?? ''),
    status: String(r.status) as AssumptionRecord['status'],
    linkedItemIds: safeJson<string[]>(r.linked_item_ids_json as string, []),
    createdAt: String(r.created_at),
    createdBy: String(r.created_by),
  }));
}

export function getExclusions(orgId: string, projectId: string): ExclusionRecord[] {
  const db = getDb();
  const rows = db
    .prepare('SELECT * FROM exclusions WHERE organization_id = ? AND project_id = ? ORDER BY created_at DESC')
    .all(orgId, projectId) as Array<Record<string, unknown>>;

  return rows.map((r) => ({
    id: String(r.id),
    organizationId: String(r.organization_id),
    projectId: String(r.project_id),
    code: String(r.code),
    statement: String(r.statement),
    rationale: String(r.rationale ?? ''),
    status: String(r.status) as ExclusionRecord['status'],
    approvedBy: r.approved_by ? String(r.approved_by) : undefined,
    createdAt: String(r.created_at),
    createdBy: String(r.created_by),
  }));
}

export function getBriefVersions(orgId: string, projectId: string): BriefVersionRecord[] {
  const db = getDb();
  const rows = db
    .prepare('SELECT * FROM brief_versions WHERE organization_id = ? AND project_id = ? ORDER BY version_number DESC')
    .all(orgId, projectId) as Array<Record<string, unknown>>;

  return rows.map((r) => ({
    id: String(r.id),
    organizationId: String(r.organization_id),
    projectId: String(r.project_id),
    versionNumber: Number(r.version_number),
    status: String(r.status) as BriefVersionRecord['status'],
    isStale: Boolean(r.is_stale),
    staleReason: r.stale_reason ? String(r.stale_reason) : undefined,
    contentHash: r.content_hash ? String(r.content_hash) : undefined,
    sections: safeJson<BriefSections>(r.sections_json as string, {
      overview: '',
      goals: '',
      users: '',
      nextSteps: '',
      risksNote: '',
    }),
    snapshot: safeJson<BriefVersionRecord['snapshot']>(r.snapshot_json as string, {
      confirmedItems: [],
      unclearItems: [],
      missingDecisions: [],
      aiInsights: [],
      blockingQuestions: [],
      approvedDecisions: [],
      assumptions: [],
      exclusions: [],
    }),
    approvedBy: r.approved_by ? String(r.approved_by) : undefined,
    approvedAt: r.approved_at ? String(r.approved_at) : undefined,
    openItemsAcknowledged: Boolean(r.open_items_acknowledged),
    createdAt: String(r.created_at),
    createdBy: String(r.created_by),
  }));
}

export function getBaselines(orgId: string, projectId: string): ScopeBaselineRecord[] {
  const db = getDb();
  const rows = db
    .prepare('SELECT * FROM scope_baselines WHERE organization_id = ? AND project_id = ? ORDER BY version_number DESC')
    .all(orgId, projectId) as Array<Record<string, unknown>>;

  return rows.map((r) => ({
    id: String(r.id),
    organizationId: String(r.organization_id),
    projectId: String(r.project_id),
    versionNumber: Number(r.version_number),
    briefVersionId: String(r.brief_version_id),
    contentHash: String(r.content_hash),
    itemsSnapshot: safeJson(r.items_snapshot_json as string, []),
    decisionsSnapshot: safeJson(r.decisions_snapshot_json as string, []),
    exclusionsSnapshot: safeJson(r.exclusions_snapshot_json as string, []),
    approvedBy: String(r.approved_by),
    approvedAt: String(r.approved_at),
  }));
}

export function getChangeProposals(orgId: string, projectId: string): ChangeProposalRecord[] {
  const db = getDb();
  const rows = db
    .prepare('SELECT * FROM change_proposals WHERE organization_id = ? AND project_id = ? ORDER BY created_at DESC')
    .all(orgId, projectId) as Array<Record<string, unknown>>;

  return rows.map((r) => ({
    id: String(r.id),
    organizationId: String(r.organization_id),
    projectId: String(r.project_id),
    baselineId: String(r.baseline_id),
    sourceId: r.source_id ? String(r.source_id) : undefined,
    changeType: String(r.change_type) as ChangeProposalRecord['changeType'],
    title: String(r.title),
    currentValue: String(r.current_value ?? ''),
    proposedValue: String(r.proposed_value),
    evidenceQuote: String(r.evidence_quote ?? ''),
    impactSummary: String(r.impact_summary ?? ''),
    status: String(r.status) as ChangeProposalRecord['status'],
    reviewedBy: r.reviewed_by ? String(r.reviewed_by) : undefined,
    reviewedAt: r.reviewed_at ? String(r.reviewed_at) : undefined,
    createdAt: String(r.created_at),
  }));
}

export function getHandoffs(orgId: string, projectId: string): HandoffPackageRecord[] {
  const db = getDb();
  const rows = db
    .prepare('SELECT * FROM handoff_packages WHERE organization_id = ? AND project_id = ? ORDER BY created_at DESC')
    .all(orgId, projectId) as Array<Record<string, unknown>>;

  return rows.map((r) => ({
    id: String(r.id),
    organizationId: String(r.organization_id),
    projectId: String(r.project_id),
    briefVersionId: String(r.brief_version_id),
    readinessWarnings: safeJson(r.readiness_warnings_json as string, []),
    overrideReason: r.override_reason ? String(r.override_reason) : undefined,
    workItems: safeJson(r.work_items_json as string, []),
    approvedDecisions: safeJson(r.approved_decisions_json as string, []),
    assumptions: safeJson(r.assumptions_json as string, []),
    exclusions: safeJson(r.exclusions_json as string, []),
    openQuestions: safeJson(r.open_questions_json as string, []),
    createdAt: String(r.created_at),
    createdBy: String(r.created_by),
  }));
}

export function getAnalysisRuns(orgId: string, projectId: string): AnalysisRunRecord[] {
  const db = getDb();
  const rows = db
    .prepare('SELECT * FROM analysis_runs WHERE organization_id = ? AND project_id = ? ORDER BY created_at DESC LIMIT 20')
    .all(orgId, projectId) as Array<Record<string, unknown>>;

  return rows.map((r) => ({
    id: String(r.id),
    organizationId: String(r.organization_id),
    projectId: String(r.project_id),
    mode: String(r.mode) as AnalysisRunRecord['mode'],
    model: String(r.model),
    promptVersion: String(r.prompt_version),
    sourceVersionIds: safeJson(r.source_version_ids_json as string, []),
    itemsCreated: Number(r.items_created),
    questionsCreated: Number(r.questions_created),
    injectionWarnings: safeJson(r.injection_warnings_json as string, []),
    outcome: String(r.outcome) as 'success' | 'failed',
    errorMessage: r.error_message ? String(r.error_message) : undefined,
    createdAt: String(r.created_at),
  }));
}

export function getReviewLinks(orgId: string, projectId: string): ReviewLinkRecord[] {
  const db = getDb();
  const rows = db
    .prepare('SELECT * FROM review_links WHERE organization_id = ? AND project_id = ? ORDER BY created_at DESC')
    .all(orgId, projectId) as Array<Record<string, unknown>>;

  return rows.map((r) => ({
    id: String(r.id),
    organizationId: String(r.organization_id),
    projectId: String(r.project_id),
    briefVersionId: String(r.brief_version_id),
    tokenPreview: String(r.token_preview),
    expiresAt: String(r.expires_at),
    revoked: Boolean(r.revoked),
    reviewerEmail: r.reviewer_email ? String(r.reviewer_email) : undefined,
    approvedAt: r.approved_at ? String(r.approved_at) : undefined,
    createdBy: String(r.created_by),
    createdAt: String(r.created_at),
  }));
}

export function getAuditEvents(orgId: string, projectId: string): AuditEventRecord[] {
  const db = getDb();
  const rows = db
    .prepare('SELECT * FROM audit_events WHERE organization_id = ? AND project_id = ? ORDER BY created_at DESC LIMIT 100')
    .all(orgId, projectId) as Array<Record<string, unknown>>;

  return rows.map((r) => ({
    id: String(r.id),
    organizationId: String(r.organization_id),
    projectId: r.project_id ? String(r.project_id) : null,
    actorType: String(r.actor_type) as AuditEventRecord['actorType'],
    actorName: String(r.actor_name),
    action: String(r.action),
    entityType: String(r.entity_type),
    entityId: String(r.entity_id),
    summary: String(r.summary),
    metadata: safeJson(r.metadata_json as string, undefined),
    createdAt: String(r.created_at),
  }));
}

export function computeProjectCounts(orgId: string, projectId: string): ProjectCounts {
  const sources = getSources(orgId, projectId);
  const items = getItems(orgId, projectId);
  const questions = getQuestions(orgId, projectId);
  const decisions = getDecisions(orgId, projectId);
  const briefs = getBriefVersions(orgId, projectId);
  const baselines = getBaselines(orgId, projectId);
  const changes = getChangeProposals(orgId, projectId);
  const assumptions = getAssumptions(orgId, projectId);
  const exclusions = getExclusions(orgId, projectId);

  const activeItems = items.filter((i) => i.reviewState !== 'rejected' && i.reviewState !== 'superseded');
  const latestBrief = briefs[0];

  return {
    sources: sources.length,
    itemsTotal: activeItems.length,
    pendingReview: activeItems.filter((i) => i.reviewState === 'pending').length,
    confirmedAccepted: activeItems.filter((i) => i.classification === 'confirmed' && i.reviewState === 'accepted').length,
    confirmedPending: activeItems.filter((i) => i.classification === 'confirmed' && i.reviewState === 'pending').length,
    unclearOpen: activeItems.filter((i) => i.classification === 'unclear').length,
    missingDecisionsOpen: activeItems.filter((i) => i.classification === 'missing_decision').length,
    aiInsights: activeItems.filter((i) => i.classification === 'ai_insight').length,
    questionsOpen: questions.filter((q) => q.status !== 'answered' && q.status !== 'dismissed').length,
    questionsBlocking: questions.filter((q) => q.priority === 'blocking' && q.status !== 'answered' && q.status !== 'dismissed').length,
    decisionsApproved: decisions.filter((d) => d.status === 'approved').length,
    decisionsProposed: decisions.filter((d) => d.status === 'proposed').length,
    briefStatus: latestBrief ? latestBrief.status : 'none',
    briefVersion: latestBrief ? latestBrief.versionNumber : 0,
    briefStale: latestBrief ? latestBrief.isStale : false,
    baselinesCount: baselines.length,
    pendingChanges: changes.filter((c) => c.status === 'pending').length,
    unresolvedConflicts: activeItems.filter((i) => i.conflictWithItemIds.length > 0).length,
    assumptionsCount: assumptions.length,
    exclusionsCount: exclusions.length,
  };
}

export function listProjects(orgId: string, includeArchived = false): ProjectSummary[] {
  const db = getDb();
  const rows = (
    includeArchived
      ? db.prepare('SELECT * FROM projects WHERE organization_id = ? ORDER BY updated_at DESC').all(orgId)
      : db.prepare('SELECT * FROM projects WHERE organization_id = ? AND archived = 0 ORDER BY updated_at DESC').all(orgId)
  ) as Array<Record<string, unknown>>;

  return rows.map((r) => {
    const proj = mapProjectRow(r);
    const counts = computeProjectCounts(orgId, proj.id);
    return {
      ...proj,
      counts,
      nextAction: computeNextAction(counts, proj.id),
    };
  });
}

export function getProjectBundle(orgId: string, projectId: string): ProjectDetailBundle | null {
  const proj = getProjectRow(orgId, projectId);
  if (!proj) return null;
  const counts = computeProjectCounts(orgId, projectId);
  return {
    project: {
      ...proj,
      counts,
      nextAction: computeNextAction(counts, projectId),
    },
    sources: getSources(orgId, projectId),
    items: getItems(orgId, projectId),
    questions: getQuestions(orgId, projectId),
    decisions: getDecisions(orgId, projectId),
    assumptions: getAssumptions(orgId, projectId),
    exclusions: getExclusions(orgId, projectId),
    briefVersions: getBriefVersions(orgId, projectId),
    baselines: getBaselines(orgId, projectId),
    changes: getChangeProposals(orgId, projectId),
    handoffs: getHandoffs(orgId, projectId),
    analysisRuns: getAnalysisRuns(orgId, projectId),
    reviewLinks: getReviewLinks(orgId, projectId),
    auditEvents: getAuditEvents(orgId, projectId),
  };
}

export function markLatestBriefStale(orgId: string, projectId: string, reason: string): void {
  const db = getDb();
  const latest = db
    .prepare('SELECT id FROM brief_versions WHERE organization_id = ? AND project_id = ? ORDER BY version_number DESC LIMIT 1')
    .get(orgId, projectId) as { id: string } | undefined;
  if (latest) {
    db.prepare('UPDATE brief_versions SET is_stale = 1, stale_reason = ? WHERE id = ?').run(reason, latest.id);
  }
}

export function refreshDuplicateAndConflictFlags(orgId: string, projectId: string): void {
  const db = getDb();
  const items = getItems(orgId, projectId);
  const dupes = findDuplicatePairs(items);
  const conflicts = findContradictionPairs(items);

  const conflictMap = new Map<string, Set<string>>();
  for (const c of conflicts) {
    if (!conflictMap.has(c.itemAId)) conflictMap.set(c.itemAId, new Set());
    if (!conflictMap.has(c.itemBId)) conflictMap.set(c.itemBId, new Set());
    conflictMap.get(c.itemAId)!.add(c.itemBId);
    conflictMap.get(c.itemBId)!.add(c.itemAId);
  }

  const dupeMap = new Map<string, string>();
  for (const d of dupes) {
    if (!dupeMap.has(d.itemBId)) {
      dupeMap.set(d.itemBId, d.itemAId);
    }
  }

  const updateStmt = db.prepare(
    'UPDATE items SET conflict_with_json = ?, duplicate_of_item_id = ? WHERE id = ? AND organization_id = ?'
  );
  for (const it of items) {
    updateStmt.run(
      JSON.stringify(Array.from(conflictMap.get(it.id) ?? [])),
      dupeMap.get(it.id) ?? null,
      it.id,
      orgId
    );
  }
}

export function buildBriefDraft(params: {
  orgId: string;
  projectId: string;
  actorName: string;
  sectionsOverride?: Partial<BriefSections>;
}): BriefVersionRecord {
  const db = getDb();
  const proj = getProjectRow(params.orgId, params.projectId);
  if (!proj) throw new Error('Project not found.');

  const items = getItems(params.orgId, params.projectId).filter(
    (i) => i.reviewState !== 'rejected' && i.reviewState !== 'superseded'
  );
  const questions = getQuestions(params.orgId, params.projectId);
  const decisions = getDecisions(params.orgId, params.projectId);
  const assumptions = getAssumptions(params.orgId, params.projectId);
  const exclusions = getExclusions(params.orgId, params.projectId);
  const existingBriefs = getBriefVersions(params.orgId, params.projectId);

  const prevLatest = existingBriefs[0];
  const nextVersion = prevLatest ? prevLatest.versionNumber + 1 : 1;

  // Preserve manual edits from previous draft if caller did not override
  const sections: BriefSections = {
    overview:
      params.sectionsOverride?.overview ??
      prevLatest?.sections.overview ??
      (proj.description || `Project scoping brief for ${proj.name}${proj.clientName ? ` (${proj.clientName})` : ''}.`),
    goals:
      params.sectionsOverride?.goals ??
      prevLatest?.sections.goals ??
      'Deliver the confirmed scope below with full requirement traceability and zero unverified assumptions.',
    users:
      params.sectionsOverride?.users ??
      prevLatest?.sections.users ??
      'To be confirmed — list primary end users and internal operators.',
    nextSteps:
      params.sectionsOverride?.nextSteps ??
      prevLatest?.sections.nextSteps ??
      '1. Resolve blocking clarification questions. 2. Approve decisions. 3. Approve brief and create baseline.',
    risksNote:
      params.sectionsOverride?.risksNote ??
      prevLatest?.sections.risksNote ??
      'Review all open items and missing decisions before committing fixed timelines.',
  };

  // FR-REQ-002 / FR-BRF-001: Confirmed section holds ONLY accepted Confirmed items.
  const confirmedItems = items
    .filter((i) => i.classification === 'confirmed' && i.reviewState === 'accepted')
    .map((i) => ({
      code: i.code,
      title: i.title,
      statement: i.statement,
      evidenceQuote: i.evidence.find((e) => e.verified)?.quote,
      authorityNote: i.approvalRecordId ? 'Approved via decision' : 'Verified client evidence',
    }));

  const unclearItems = items
    .filter((i) => i.classification === 'unclear')
    .map((i) => ({
      code: i.code,
      title: i.title,
      statement: i.statement,
      evidenceQuote: i.evidence.find((e) => e.verified)?.quote,
    }));

  const missingDecisions = items
    .filter((i) => i.classification === 'missing_decision')
    .map((i) => ({
      code: i.code,
      title: i.title,
      reason: i.reason,
    }));

  const aiInsights = items
    .filter((i) => i.classification === 'ai_insight')
    .map((i) => ({
      code: i.code,
      title: i.title,
      reason: i.reason,
    }));

  const blockingQuestions = questions
    .filter((q) => q.status !== 'answered' && q.status !== 'dismissed')
    .map((q) => ({ code: q.code, question: q.question, priority: q.priority }));

  const approvedDecisions = decisions
    .filter((d) => d.status === 'approved')
    .map((d) => ({
      code: d.code,
      title: d.title,
      statement: d.statement,
      authority: d.authority,
      approverName: d.approverName,
    }));

  const snapshot: BriefVersionRecord['snapshot'] = {
    confirmedItems,
    unclearItems,
    missingDecisions,
    aiInsights,
    blockingQuestions,
    approvedDecisions,
    assumptions: assumptions.map((a) => ({ code: a.code, statement: a.statement, status: a.status })),
    exclusions: exclusions.map((e) => ({ code: e.code, statement: e.statement, status: e.status })),
  };

  const id = uid('brf');
  const ts = nowIso();
  const contentHash = sha256(JSON.stringify({ sections, snapshot }));

  db.prepare(`
    INSERT INTO brief_versions (
      id, organization_id, project_id, version_number, status,
      is_stale, stale_reason, content_hash, sections_json, snapshot_json,
      open_items_acknowledged, created_at, created_by
    ) VALUES (?, ?, ?, ?, 'draft', 0, NULL, ?, ?, ?, 0, ?, ?)
  `).run(
    id,
    params.orgId,
    params.projectId,
    nextVersion,
    contentHash,
    JSON.stringify(sections),
    JSON.stringify(snapshot),
    ts,
    params.actorName
  );

  writeAuditEvent({
    organizationId: params.orgId,
    projectId: params.projectId,
    actorType: 'human',
    actorName: params.actorName,
    action: 'brief_draft_generated',
    entityType: 'brief_version',
    entityId: id,
    summary: `Generated Brief Draft v${nextVersion} (${confirmedItems.length} confirmed, ${unclearItems.length} unclear, ${missingDecisions.length} missing decisions).`,
  });

  return getBriefVersions(params.orgId, params.projectId)[0];
}

export function buildHandoffPackage(params: {
  orgId: string;
  projectId: string;
  actorName: string;
  overrideReason?: string;
}): HandoffPackageRecord {
  const db = getDb();
  const briefs = getBriefVersions(params.orgId, params.projectId);
  const targetBrief = briefs.find((b) => b.status === 'approved') ?? briefs[0];
  if (!targetBrief) {
    throw new Error('Generate and approve a project brief before creating a developer handoff package.');
  }

  const items = getItems(params.orgId, params.projectId).filter(
    (i) => i.classification === 'confirmed' && i.reviewState === 'accepted'
  );
  const questions = getQuestions(params.orgId, params.projectId);
  const decisions = getDecisions(params.orgId, params.projectId).filter((d) => d.status === 'approved');
  const assumptions = getAssumptions(params.orgId, params.projectId);
  const exclusions = getExclusions(params.orgId, params.projectId).filter((e) => e.status === 'approved');

  const warnings: string[] = [];
  if (targetBrief.status !== 'approved') {
    warnings.push('Brief is still a Draft and has not been formally approved.');
  }
  const openBlocking = questions.filter((q) => q.priority === 'blocking' && q.status !== 'answered' && q.status !== 'dismissed');
  if (openBlocking.length > 0) {
    warnings.push(`${openBlocking.length} blocking clarification question(s) are still open.`);
  }
  if (targetBrief.isStale) {
    warnings.push('Brief is marked stale because underlying items or decisions changed.');
  }

  const workItems: HandoffWorkItem[] = items.map((i) => ({
    id: uid('hw'),
    itemId: i.id,
    itemCode: i.code,
    title: i.title,
    statement: i.statement,
    acceptanceCriteria: [
      `System satisfies: ${i.statement}`,
      'Verified against source evidence or recorded decision before sign-off.',
    ],
    aiDraftedCriteria: true,
    evidenceQuote: i.evidence.find((e) => e.verified)?.quote,
    complexity: i.type === 'integration' ? 'L' : i.type === 'constraint' ? 'M' : 'M',
    effortRange: i.type === 'integration' ? '12–24 hrs (est. range)' : '6–14 hrs (est. range)',
  }));

  const id = uid('hnd');
  const ts = nowIso();
  const openQuestions = questions
    .filter((q) => q.status !== 'answered' && q.status !== 'dismissed')
    .map((q) => ({ code: q.code, question: q.question, priority: q.priority }));

  db.prepare(`
    INSERT INTO handoff_packages (
      id, organization_id, project_id, brief_version_id,
      readiness_warnings_json, override_reason, work_items_json,
      approved_decisions_json, assumptions_json, exclusions_json,
      open_questions_json, created_at, created_by
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    id,
    params.orgId,
    params.projectId,
    targetBrief.id,
    JSON.stringify(warnings),
    params.overrideReason?.trim() || null,
    JSON.stringify(workItems),
    JSON.stringify(decisions.map((d) => ({ code: d.code, title: d.title, statement: d.statement, authority: d.authority }))),
    JSON.stringify(assumptions.map((a) => ({ code: a.code, statement: a.statement, status: a.status }))),
    JSON.stringify(exclusions.map((e) => ({ code: e.code, statement: e.statement }))),
    JSON.stringify(openQuestions),
    ts,
    params.actorName
  );

  writeAuditEvent({
    organizationId: params.orgId,
    projectId: params.projectId,
    actorType: 'human',
    actorName: params.actorName,
    action: 'handoff_generated',
    entityType: 'handoff_package',
    entityId: id,
    summary: `Generated developer handoff pack (${workItems.length} work items, ${warnings.length} readiness warning(s)).`,
  });

  return getHandoffs(params.orgId, params.projectId)[0];
}

export function buildTraceabilityMatrix(orgId: string, projectId: string): TraceabilityRow[] {
  const items = getItems(orgId, projectId);
  const questions = getQuestions(orgId, projectId);
  const decisions = getDecisions(orgId, projectId);
  const latestBrief = getBriefVersions(orgId, projectId)[0];
  const latestHandoff = getHandoffs(orgId, projectId)[0];

  const briefCodes = new Set(latestBrief?.snapshot.confirmedItems.map((i) => i.code) ?? []);
  const handoffCodes = new Set(latestHandoff?.workItems.map((w) => w.itemCode) ?? []);

  return items.map((item) => {
    const qCodes = questions.filter((q) => q.itemId === item.id || q.itemCode === item.code).map((q) => q.code);
    const dCodes = decisions.filter((d) => d.linkedItemIds.includes(item.id)).map((d) => d.code);
    const verifiedSpan = item.evidence.find((e) => e.verified);

    let orphanReason: string | null = null;
    if (item.classification === 'confirmed' && !verifiedSpan && dCodes.length === 0) {
      orphanReason = 'Missing verified evidence or linked approval decision.';
    } else if (
      (item.classification === 'unclear' || item.classification === 'missing_decision') &&
      qCodes.length === 0
    ) {
      orphanReason = 'Open gap has no linked clarification question.';
    }

    return {
      itemId: item.id,
      itemCode: item.code,
      title: item.title,
      classification: item.classification,
      reviewState: item.reviewState,
      sourceTitle: verifiedSpan?.sourceTitle ?? null,
      evidenceVerified: Boolean(verifiedSpan),
      questionCodes: qCodes,
      decisionCodes: dCodes,
      inBrief: briefCodes.has(item.code),
      inHandoff: handoffCodes.has(item.code),
      orphanReason,
    };
  });
}

export function buildIntelligenceAnalysis(orgId: string, projectId: string): AnalysisIntelligenceResult {
  const items = getItems(orgId, projectId).filter(
    (i) => i.reviewState !== 'rejected' && i.reviewState !== 'superseded'
  );
  const questions = getQuestions(orgId, projectId);

  const risks: AnalysisIntelligenceResult['risks'] = [];
  for (const item of items) {
    if (item.classification === 'missing_decision') {
      risks.push({
        id: `risk-${item.id}`,
        title: `Undecided: ${item.title}`,
        likelihood: 'High',
        impact: 'Medium',
        rationale: item.reason || 'Unmade decisions often delay implementation or force rework.',
        mitigation: 'Record a client-approved decision before starting engineering sprint work.',
        linkedItemCodes: [item.code],
        status: 'proposed',
      });
    } else if (item.classification === 'unclear') {
      risks.push({
        id: `risk-${item.id}`,
        title: `Ambiguous scope: ${item.title}`,
        likelihood: 'Medium',
        impact: 'Medium',
        rationale: 'Subjective wording may cause scope disagreement at acceptance testing.',
        mitigation: 'Clarify concrete acceptance criteria with the client.',
        linkedItemCodes: [item.code],
        status: 'proposed',
      });
    }
  }

  const feasibility: AnalysisIntelligenceResult['feasibility'] = items.map((i) => {
    if (i.classification === 'missing_decision' || i.classification === 'unclear') {
      return {
        itemCode: i.code,
        title: i.title,
        verdict: 'needs_investigation',
        basis: 'Incomplete information or unmade choice — cannot confirm feasibility yet.',
      };
    }
    if (i.conflictWithItemIds.length > 0) {
      return {
        itemCode: i.code,
        title: i.title,
        verdict: 'conflicts_with_constraint',
        basis: 'Flagged as contradicting another requirement in this project.',
      };
    }
    return {
      itemCode: i.code,
      title: i.title,
      verdict: 'looks_feasible',
      basis: 'Clear statement with verified evidence; standard implementation patterns apply.',
    };
  });

  // FR-EST-001: Ranges only, NO single-point estimates, NO prices, blocked items unestimated
  const estimates: AnalysisIntelligenceResult['estimates'] = items.map((i) => {
    const blocked =
      i.classification === 'missing_decision' ||
      i.classification === 'unclear' ||
      questions.some((q) => q.itemId === i.id && q.priority === 'blocking' && q.status !== 'answered' && q.status !== 'dismissed');

    if (blocked) {
      return {
        itemCode: i.code,
        title: i.title,
        classification: i.classification,
        complexity: 'N/A',
        effortRange: 'Cannot estimate yet',
        basis: 'Waiting on clarification or decision before estimating.',
      };
    }
    const complexity = i.type === 'integration' ? 'L' : i.type === 'non_functional' ? 'M' : 'M';
    return {
      itemCode: i.code,
      title: i.title,
      classification: i.classification,
      complexity,
      effortRange: complexity === 'L' ? '14–28 hrs' : '6–16 hrs',
      basis: 'Assumes existing team familiarity and no unstated third-party API restrictions.',
    };
  });

  // Simple dependency graph between integrations/checkout/confirmed items
  const dependencies: AnalysisIntelligenceResult['dependencies'] = [];
  const confirmed = items.filter((i) => i.classification === 'confirmed');
  const missing = items.filter((i) => i.classification === 'missing_decision');
  for (const m of missing.slice(0, 3)) {
    const target = confirmed[0];
    if (target && target.code !== m.code) {
      dependencies.push({
        fromCode: m.code,
        toCode: target.code,
        reason: `${m.title} informs implementation details for ${target.title}.`,
      });
    }
  }

  // Compatibility checks (FR-TCP-001)
  const compatibility: AnalysisIntelligenceResult['compatibility'] = items
    .filter((i) => i.type === 'integration' || /payment|online|email|sms|sso/i.test(`${i.title} ${i.statement}`))
    .map((i) => ({
      topic: i.title,
      status: i.classification === 'missing_decision' ? 'unverified' : 'compatible',
      basis:
        i.classification === 'missing_decision'
          ? 'Unverified — provider/version not yet selected.'
          : 'Standard web integration pattern; verify specific vendor SDK versions during kickoff.',
    }));

  return { risks, feasibility, estimates, dependencies, cycles: [], compatibility };
}
