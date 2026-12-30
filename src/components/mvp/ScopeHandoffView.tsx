import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  GitBranch,
  Link2,
  Lock,
  Plus,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import type {
  AnalysisIntelligenceResult,
  ProjectDetailBundle,
  TraceabilityRow,
} from '../../types/domain';
import { briefApi } from '../../services/briefApi';
import { ClassBadge, EmptyStateCard, ModuleGuidance } from './ui';

export function ScopeGovernanceView({
  bundle,
  onRefresh,
  onToast,
}: {
  bundle: ProjectDetailBundle;
  onRefresh: () => Promise<void>;
  onToast: (msg: string, tone?: 'confirmed' | 'unclear' | 'destructive' | 'primary') => void;
}) {
  const [traceRows, setTraceRows] = useState<TraceabilityRow[]>([]);
  const [chgTitle, setChgTitle] = useState('');
  const [chgValue, setChgValue] = useState('');
  const [asmText, setAsmText] = useState('');
  const [excText, setExcText] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [shareInfo, setShareInfo] = useState<{ id: string; token: string; expiresAt: string; briefVersion: number } | null>(null);

  useEffect(() => {
    briefApi
      .getTraceability(bundle.project.id)
      .then((res) => setTraceRows(res.rows))
      .catch(() => setTraceRows([]));
  }, [bundle.project.id, bundle.items.length, bundle.decisions.length, bundle.briefVersions.length]);

  const latestBaseline = bundle.baselines[0] ?? null;

  const handleCreateBaseline = async () => {
    setError(null);
    try {
      await briefApi.createBaseline(bundle.project.id);
      await onRefresh();
      onToast('Scope Baseline frozen immutably.', 'confirmed');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not freeze baseline.');
    }
  };

  const handleProposeChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chgTitle.trim() || !chgValue.trim()) return;
    setError(null);
    try {
      await briefApi.proposeChange(bundle.project.id, {
        title: chgTitle.trim(),
        proposedValue: chgValue.trim(),
        changeType: 'added',
      });
      setChgTitle('');
      setChgValue('');
      await onRefresh();
      onToast('Scope change proposal created for human review.', 'primary');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not propose change.');
    }
  };

  const handleReviewChange = async (id: string, status: 'approved' | 'rejected' | 'deferred') => {
    setError(null);
    try {
      await briefApi.reviewChange(bundle.project.id, id, status);
      await onRefresh();
      onToast(`Change proposal marked ${status}.`, status === 'approved' ? 'confirmed' : 'primary');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not review change.');
    }
  };

  const handleAddAssumption = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!asmText.trim()) return;
    await briefApi.addAssumption(bundle.project.id, { statement: asmText.trim() });
    setAsmText('');
    await onRefresh();
    onToast('Assumption recorded.', 'confirmed');
  };

  const handleAddExclusion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!excText.trim()) return;
    await briefApi.addExclusion(bundle.project.id, { statement: excText.trim(), approve: true });
    setExcText('');
    await onRefresh();
    onToast('Exclusion approved and added.', 'confirmed');
  };

  const handleCreateReviewLink = async () => {
    setError(null);
    try {
      const res = await briefApi.createReviewLink(bundle.project.id);
      setShareInfo(res);
      await onRefresh();
      onToast(`Created expiring 7-day review link for Brief v${res.briefVersion}.`, 'confirmed');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create review link.');
    }
  };

  return (
    <div className="space-y-6">
      <ModuleGuidance
        title="5. Scope Governance & Traceability"
        what="Freezes approved scope into an immutable baseline, tracks proposed changes, manages assumptions/exclusions, and proves requirement traceability."
        why="Prevents silent scope creep. Nothing changes an approved baseline without a recorded human review decision."
        next={
          latestBaseline
            ? 'Propose a new scope change to test change control, or inspect the traceability matrix below.'
            : 'Approve your Project Brief first, then click "Freeze Scope Baseline".'
        }
        primaryAction={
          <>
            <button
              type="button"
              onClick={handleCreateBaseline}
              className="min-h-[40px] inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-[13px] font-medium text-on-primary hover:bg-primary-hover"
            >
              <Lock className="w-4 h-4" /> Freeze Scope Baseline
            </button>
            <button
              type="button"
              onClick={handleCreateReviewLink}
              className="min-h-[40px] inline-flex items-center gap-1.5 rounded-lg border border-outline-strong bg-surface px-3.5 py-2 text-[13px] font-medium text-on-surface hover:bg-surface-subtle"
            >
              <Link2 className="w-4 h-4" /> Create Client Review Link
            </button>
          </>
        }
      />

      {error && (
        <div role="alert" className="rounded-lg border border-destructive/30 bg-destructive-container px-4 py-3 text-[13px] text-on-destructive-container">
          {error}
        </div>
      )}

      {shareInfo && (
        <div className="rounded-xl border border-confirmed/30 bg-confirmed-container/40 p-4 text-[13px] space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="font-semibold text-on-confirmed-container">
              Scoped Client Review Link Generated (Brief v{shareInfo.briefVersion})
            </div>
            <div className="flex items-center gap-2">
              <a
                href={`/review/${encodeURIComponent(shareInfo.token)}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center rounded-md bg-confirmed px-2.5 py-1 text-[12px] font-medium text-white hover:opacity-90"
              >
                Open Review Portal ↗
              </a>
              <button
                type="button"
                onClick={async () => {
                  await briefApi.revokeReviewLink(bundle.project.id, shareInfo.id);
                  setShareInfo(null);
                  await onRefresh();
                  onToast('Review link revoked immediately.', 'primary');
                }}
                className="inline-flex items-center rounded-md border border-destructive/40 bg-surface px-2.5 py-1 text-[12px] font-medium text-destructive hover:bg-destructive-container"
              >
                Revoke
              </button>
            </div>
          </div>
          <p className="font-mono text-[12px] text-on-surface break-all">
            /review/{shareInfo.token}
          </p>
          <p className="text-[12px] text-on-surface-secondary">
            Expires {new Date(shareInfo.expiresAt).toLocaleDateString()}. Stored hashed on server (SEC-011); exposes only this approved brief version.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
        {/* Baselines & Changes */}
        <section className="rounded-xl border border-outline bg-surface p-5 space-y-4">
          <h2 className="font-headline text-[16px] font-semibold text-on-surface flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-primary" />
            Scope Baselines ({bundle.baselines.length}) &amp; Change Proposals ({bundle.changes.length})
          </h2>

          {latestBaseline ? (
            <div className="rounded-lg border border-confirmed/25 bg-confirmed-container/35 p-3.5 text-[13px] space-y-1">
              <div className="font-semibold text-on-confirmed-container">
                Active Baseline v{latestBaseline.versionNumber} (Immutable)
              </div>
              <div className="text-on-surface-secondary">
                {latestBaseline.itemsSnapshot.length} confirmed requirements · {latestBaseline.decisionsSnapshot.length} approved decisions
              </div>
              <div className="font-mono text-[11px] text-on-surface-muted">
                SHA-256: {latestBaseline.contentHash.slice(0, 16)}… · By {latestBaseline.approvedBy}
              </div>
            </div>
          ) : (
            <p className="text-[13px] text-on-surface-secondary">
              No baseline frozen yet. Approve a Project Brief, then click Freeze Scope Baseline.
            </p>
          )}

          {latestBaseline && (
            <form onSubmit={handleProposeChange} className="space-y-2 border-t border-outline pt-3">
              <div className="text-[13px] font-medium text-on-surface">Propose a new scope change</div>
              <input
                type="text"
                value={chgTitle}
                onChange={(e) => setChgTitle(e.target.value)}
                placeholder="e.g., Add WhatsApp order alerts"
                className="w-full h-9 rounded-lg border border-outline bg-background px-3 text-[13px] text-on-surface"
              />
              <input
                type="text"
                value={chgValue}
                onChange={(e) => setChgValue(e.target.value)}
                placeholder="Describe what changed vs. baseline..."
                className="w-full h-9 rounded-lg border border-outline bg-background px-3 text-[13px] text-on-surface"
              />
              <button type="submit" className="h-9 rounded-lg bg-primary px-3.5 text-[13px] font-medium text-on-primary">
                Log Change Proposal
              </button>
            </form>
          )}

          {bundle.changes.map((c) => (
            <div key={c.id} className="rounded-lg border border-outline bg-surface-subtle p-3 space-y-2 text-[13px]">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-on-surface">{c.title}</span>
                <span className="text-[11px] uppercase font-medium text-on-surface-secondary">{c.status}</span>
              </div>
              <p className="text-on-surface-secondary">{c.proposedValue}</p>
              {c.status === 'pending' && (
                <div className="flex gap-1.5">
                  <button type="button" onClick={() => handleReviewChange(c.id, 'approved')} className="h-7 px-2.5 rounded bg-confirmed text-white text-[12px] font-medium inline-flex items-center gap-1">
                    <Check className="w-3 h-3" /> Approve
                  </button>
                  <button type="button" onClick={() => handleReviewChange(c.id, 'rejected')} className="h-7 px-2.5 rounded border border-outline-strong bg-surface text-on-surface-secondary text-[12px] inline-flex items-center gap-1">
                    <X className="w-3 h-3" /> Reject
                  </button>
                </div>
              )}
            </div>
          ))}
        </section>

        {/* Assumptions & Exclusions */}
        <section className="rounded-xl border border-outline bg-surface p-5 space-y-4">
          <div>
            <h2 className="font-headline text-[16px] font-semibold text-on-surface">
              Assumptions ({bundle.assumptions.length})
            </h2>
            <p className="text-[12px] text-on-surface-secondary mb-2">
              Premises taken as true for planning — never counted as Confirmed Requirements.
            </p>
            <ul className="space-y-1.5 text-[13px] mb-2">
              {bundle.assumptions.map((a) => (
                <li key={a.id} className="rounded-lg border border-outline bg-surface-subtle px-3 py-2">
                  <span className="font-mono text-[11px] text-on-surface-muted mr-1.5">{a.code}</span>
                  {a.statement}
                </li>
              ))}
            </ul>
            <form onSubmit={handleAddAssumption} className="flex gap-2">
              <input
                type="text"
                value={asmText}
                onChange={(e) => setAsmText(e.target.value)}
                placeholder="Add assumption..."
                className="flex-1 h-9 rounded-lg border border-outline bg-background px-3 text-[13px] text-on-surface"
              />
              <button type="submit" className="h-9 rounded-lg border border-outline-strong px-3 text-[13px] font-medium text-on-surface hover:bg-surface-subtle">
                <Plus className="w-4 h-4" />
              </button>
            </form>
          </div>

          <div className="border-t border-outline pt-4">
            <h2 className="font-headline text-[16px] font-semibold text-on-surface">
              Exclusions ({bundle.exclusions.length})
            </h2>
            <p className="text-[12px] text-on-surface-secondary mb-2">
              Explicitly out of scope so expectations stay clear.
            </p>
            <ul className="space-y-1.5 text-[13px] mb-2">
              {bundle.exclusions.map((e) => (
                <li key={e.id} className="rounded-lg border border-outline bg-surface-subtle px-3 py-2">
                  <span className="font-mono text-[11px] text-on-surface-muted mr-1.5">{e.code}</span>
                  {e.statement}
                </li>
              ))}
            </ul>
            <form onSubmit={handleAddExclusion} className="flex gap-2">
              <input
                type="text"
                value={excText}
                onChange={(e) => setExcText(e.target.value)}
                placeholder="Add exclusion..."
                className="flex-1 h-9 rounded-lg border border-outline bg-background px-3 text-[13px] text-on-surface"
              />
              <button type="submit" className="h-9 rounded-lg border border-outline-strong px-3 text-[13px] font-medium text-on-surface hover:bg-surface-subtle">
                <Plus className="w-4 h-4" />
              </button>
            </form>
          </div>
        </section>
      </div>

      {/* Live Traceability Matrix */}
      <section className="rounded-xl border border-outline bg-surface overflow-hidden">
        <div className="px-5 py-3.5 border-b border-outline flex items-center gap-2">
          <GitBranch className="w-4 h-4 text-primary" />
          <h2 className="font-headline text-[16px] font-semibold text-on-surface">
            Live Requirement Traceability Matrix ({traceRows.length})
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[13px]">
            <thead className="bg-surface-subtle text-on-surface-secondary border-b border-outline">
              <tr>
                <th className="px-4 py-2.5 font-medium">Item</th>
                <th className="px-4 py-2.5 font-medium">Class</th>
                <th className="px-4 py-2.5 font-medium">Source Evidence</th>
                <th className="px-4 py-2.5 font-medium">Questions</th>
                <th className="px-4 py-2.5 font-medium">Decisions</th>
                <th className="px-4 py-2.5 font-medium">Brief / Handoff</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline">
              {traceRows.map((row) => (
                <tr key={row.itemId} className="hover:bg-surface-subtle/50">
                  <td className="px-4 py-2.5 font-medium text-on-surface">
                    <span className="font-mono text-[11px] text-on-surface-muted mr-1.5">{row.itemCode}</span>
                    {row.title}
                  </td>
                  <td className="px-4 py-2.5"><ClassBadge classification={row.classification} /></td>
                  <td className="px-4 py-2.5 text-on-surface-secondary">
                    {row.evidenceVerified ? (
                      <span className="text-on-confirmed-container font-medium">✓ {row.sourceTitle}</span>
                    ) : (
                      <span className="text-on-surface-muted">—</span>
                    )}
                  </td>
                  <td className="px-4 py-2.5 font-mono text-[12px] text-on-surface-secondary">
                    {row.questionCodes.join(', ') || '—'}
                  </td>
                  <td className="px-4 py-2.5 font-mono text-[12px] text-on-surface-secondary">
                    {row.decisionCodes.join(', ') || '—'}
                  </td>
                  <td className="px-4 py-2.5 text-[12px]">
                    {row.inBrief ? <span className="text-on-confirmed-container font-medium mr-2">Brief ✓</span> : null}
                    {row.inHandoff ? <span className="text-primary font-medium">Handoff ✓</span> : null}
                    {!row.inBrief && !row.inHandoff && (
                      <span className="text-on-surface-muted">{row.orphanReason || 'Open'}</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

export function DeveloperHandoffView({
  bundle,
  onRefresh,
  onToast,
}: {
  bundle: ProjectDetailBundle;
  onRefresh: () => Promise<void>;
  onToast: (msg: string, tone?: 'confirmed' | 'unclear' | 'destructive' | 'primary') => void;
}) {
  const [intel, setIntel] = useState<AnalysisIntelligenceResult | null>(null);
  const [lifecycle, setLifecycle] = useState<Awaited<ReturnType<typeof briefApi.getLifecycle>> | null>(null);
  const [qaQuery, setQaQuery] = useState('');
  const [qaAnswer, setQaAnswer] = useState<{ found: boolean; answer: string; citations: Array<{ code: string; kind: string; text: string }> } | null>(null);
  const [overrideReason, setOverrideReason] = useState('');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    briefApi
      .getIntelligence(bundle.project.id)
      .then((res) => setIntel(res))
      .catch(() => setIntel(null));
    briefApi
      .getLifecycle(bundle.project.id)
      .then((res) => setLifecycle(res))
      .catch(() => setLifecycle(null));
  }, [bundle.project.id, bundle.items.length, bundle.questions.length, bundle.baselines.length]);

  const handleAskAssistant = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!qaQuery.trim()) return;
    const res = await briefApi.askHandoverAssistant(bundle.project.id, qaQuery.trim());
    setQaAnswer(res);
  };

  const latestHandoff = bundle.handoffs[0] ?? null;

  const handleGenerateHandoff = async () => {
    setError(null);
    try {
      await briefApi.generateHandoff(bundle.project.id, overrideReason.trim() || undefined);
      setOverrideReason('');
      await onRefresh();
      onToast('Developer handoff package generated.', 'confirmed');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Generate a brief first before creating a handoff pack.');
    }
  };

  return (
    <div className="space-y-6">
      <ModuleGuidance
        title="6. Developer Handoff & Readiness Analysis"
        what="Packages accepted requirements, proposed acceptance criteria, approved decisions, risks, and effort ranges for developers."
        why="Effort uses honest S–XL ranges (never false single-point prices). Blocked items clearly say 'Cannot estimate yet'."
        next="Review the readiness checks and click Generate Handoff Pack."
        primaryAction={
          <button
            type="button"
            onClick={handleGenerateHandoff}
            className="min-h-[40px] inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-[13px] font-medium text-on-primary hover:bg-primary-hover"
          >
            <Sparkles className="w-4 h-4" /> Generate Handoff Pack
          </button>
        }
      />

      {error && (
        <div role="alert" className="rounded-lg border border-destructive/30 bg-destructive-container px-4 py-3 text-[13px] text-on-destructive-container">
          {error}
        </div>
      )}

      {/* Optional Override Input */}
      <div className="rounded-xl border border-outline bg-surface p-4 flex flex-col sm:flex-row sm:items-center gap-3">
        <span className="text-[13px] text-on-surface-secondary shrink-0">Optional readiness override note:</span>
        <input
          type="text"
          value={overrideReason}
          onChange={(e) => setOverrideReason(e.target.value)}
          placeholder="e.g., Sharing early draft for architecture spike while awaiting payment choice"
          className="flex-1 h-9 rounded-lg border border-outline bg-background px-3 text-[13px] text-on-surface"
        />
      </div>

      {/* Latest Handoff Pack */}
      {!latestHandoff ? (
        <EmptyStateCard
          title="No handoff package generated yet"
          description="Make sure you have at least one Project Brief draft, then click Generate Handoff Pack."
          actionLabel="Generate Handoff Pack"
          onAction={handleGenerateHandoff}
        />
      ) : (
        <section className="rounded-xl border border-outline bg-surface p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-headline text-[16px] font-semibold text-on-surface">
              Handoff Package ({latestHandoff.workItems.length} traced work items)
            </h2>
            <span className="text-[12px] text-on-surface-muted">
              Generated {new Date(latestHandoff.createdAt).toLocaleString()}
            </span>
          </div>

          {latestHandoff.readinessWarnings.length > 0 && (
            <div className="rounded-lg border border-unclear/30 bg-unclear-container/50 p-3.5 text-[13px] text-on-unclear-container space-y-1">
              <div className="font-semibold flex items-center gap-1.5">
                <AlertTriangle className="w-4 h-4" /> Readiness Warnings
              </div>
              <ul className="list-disc pl-5 space-y-0.5">
                {latestHandoff.readinessWarnings.map((w, idx) => <li key={idx}>{w}</li>)}
              </ul>
              {latestHandoff.overrideReason && (
                <p className="pt-1 font-medium text-on-surface">Override reason recorded: {latestHandoff.overrideReason}</p>
              )}
            </div>
          )}

          <div className="space-y-2.5">
            {latestHandoff.workItems.map((wi) => (
              <div key={wi.id} className="rounded-lg border border-outline bg-surface-subtle p-4 space-y-1.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-semibold text-on-surface text-[14px]">
                    <span className="font-mono text-[12px] text-primary mr-1.5">{wi.itemCode}</span>
                    {wi.title}
                  </div>
                  <span className="rounded-md bg-surface border border-outline px-2 py-0.5 text-[11px] font-medium text-on-surface-secondary">
                    {wi.complexity} · {wi.effortRange}
                  </span>
                </div>
                <p className="text-[13px] text-on-surface-secondary">{wi.statement}</p>
                <div className="pt-1 text-[12px] text-on-surface-secondary">
                  <span className="font-medium text-on-surface">Proposed acceptance criteria</span>{' '}
                  {wi.aiDraftedCriteria && <span className="text-on-unclear-container">(AI-drafted, review before sprint)</span>}:
                  <ul className="list-disc pl-5 mt-0.5">
                    {wi.acceptanceCriteria.map((ac, idx) => <li key={idx}>{ac}</li>)}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Analysis Intelligence (Risks, Feasibility, Effort Ranges) */}
      {intel && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
          <section className="rounded-xl border border-outline bg-surface p-5 space-y-3">
            <h2 className="font-headline text-[16px] font-semibold text-on-surface">
              Proposed Risks ({intel.risks.length})
            </h2>
            {intel.risks.length === 0 ? (
              <p className="text-[13px] text-on-surface-muted flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-confirmed" /> No major open risks flagged.
              </p>
            ) : (
              intel.risks.map((r) => (
                <div key={r.id} className="rounded-lg border border-outline bg-surface-subtle p-3 text-[13px] space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-on-surface">{r.title}</span>
                    <span className="text-[11px] rounded bg-unclear-container text-on-unclear-container px-2 py-0.5 font-medium">
                      {r.likelihood} / {r.impact} · Proposed
                    </span>
                  </div>
                  <p className="text-on-surface-secondary">{r.rationale}</p>
                </div>
              ))
            )}
          </section>

          <section className="rounded-xl border border-outline bg-surface p-5 space-y-3">
            <h2 className="font-headline text-[16px] font-semibold text-on-surface">
              Complexity &amp; Effort Ranges (No Prices)
            </h2>
            <div className="space-y-2">
              {intel.estimates.map((e) => (
                <div key={e.itemCode} className="flex items-start justify-between gap-3 rounded-lg border border-outline bg-surface-subtle p-3 text-[13px]">
                  <div>
                    <div className="font-medium text-on-surface">
                      <span className="font-mono text-[11px] text-on-surface-muted mr-1.5">{e.itemCode}</span>
                      {e.title}
                    </div>
                    <div className="text-[12px] text-on-surface-secondary">{e.basis}</div>
                  </div>
                  <span className="shrink-0 font-mono text-[12px] font-medium text-on-surface">
                    {e.effortRange}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* M22 Lifecycle Intelligence & M23 Handover Assistant */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
        {lifecycle && (
          <section className="rounded-xl border border-outline bg-surface p-5 space-y-3">
            <h2 className="font-headline text-[16px] font-semibold text-on-surface">
              Project Lifecycle Health
            </h2>
            <div className="grid grid-cols-2 gap-2 text-[13px]">
              <div className="rounded-lg border border-outline bg-surface-subtle p-3">
                <div className="text-[11px] text-on-surface-muted">Stage</div>
                <div className="font-semibold text-on-surface">{lifecycle.stage}</div>
              </div>
              <div className="rounded-lg border border-outline bg-surface-subtle p-3">
                <div className="text-[11px] text-on-surface-muted">Changes since baseline</div>
                <div className="font-semibold text-on-surface tabular-nums">{lifecycle.changesSinceBaseline}</div>
              </div>
              <div className="rounded-lg border border-outline bg-surface-subtle p-3">
                <div className="text-[11px] text-on-surface-muted">Open questions</div>
                <div className="font-semibold text-on-surface tabular-nums">{lifecycle.ageingQuestions.length}</div>
              </div>
              <div className="rounded-lg border border-outline bg-surface-subtle p-3">
                <div className="text-[11px] text-on-surface-muted">Approved decisions</div>
                <div className="font-semibold text-on-surface tabular-nums">{lifecycle.approvedDecisionsCount}</div>
              </div>
            </div>
            {lifecycle.lessonsDraft.length > 0 && (
              <div className="space-y-1.5 pt-1">
                <div className="text-[12px] font-semibold text-on-surface">Draft Lessons Learned</div>
                {lifecycle.lessonsDraft.map((l, idx) => (
                  <div key={idx} className="rounded-lg border border-outline bg-surface-subtle px-3 py-2 text-[12px] text-on-surface-secondary">
                    <strong className="text-on-surface">{l.title}:</strong> {l.content}
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        <section className="rounded-xl border border-outline bg-surface p-5 space-y-3">
          <h2 className="font-headline text-[16px] font-semibold text-on-surface">
            Handover Assistant (Cited Q&amp;A)
          </h2>
          <p className="text-[12px] text-on-surface-secondary">
            Answers questions strictly from approved records in this project — never invents facts or leaks other projects.
          </p>
          <form onSubmit={handleAskAssistant} className="flex gap-2">
            <input
              type="text"
              value={qaQuery}
              onChange={(e) => setQaQuery(e.target.value)}
              placeholder="e.g., How will customers pay for cakes?"
              className="flex-1 h-9 rounded-lg border border-outline bg-background px-3 text-[13px] text-on-surface"
            />
            <button type="submit" className="h-9 rounded-lg bg-primary px-3.5 text-[13px] font-medium text-on-primary">
              Ask
            </button>
          </form>
          {qaAnswer && (
            <div className={`rounded-lg border p-3 text-[13px] space-y-1.5 ${
              qaAnswer.found ? 'border-confirmed/30 bg-confirmed-container/30' : 'border-outline bg-surface-subtle'
            }`}>
              <p className="text-on-surface leading-relaxed">{qaAnswer.answer}</p>
              {qaAnswer.citations.length > 0 && (
                <div className="text-[11px] font-mono text-on-surface-secondary">
                  Citations: {qaAnswer.citations.map((c) => `${c.code} (${c.kind})`).join(' · ')}
                </div>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
