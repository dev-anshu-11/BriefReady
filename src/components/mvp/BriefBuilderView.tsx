import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Copy,
  Download,
  FileText,
  Lock,
  RefreshCw,
  Save,
} from 'lucide-react';
import type { BriefSections, BriefVersionRecord, ProjectDetailBundle } from '../../types/domain';
import { briefApi } from '../../services/briefApi';
import { EmptyStateCard, ModuleGuidance, type ProjectTab } from './ui';

function briefToMarkdown(projectName: string, isDemo: boolean, brief: BriefVersionRecord): string {
  const lines = [
    isDemo ? '> **DEMO DATA** — Fictional sample project for evaluation only.\n' : '',
    `# ${projectName} — Project Brief v${brief.versionNumber} (${brief.status.toUpperCase()})`,
    '',
    `## Overview\n${brief.sections.overview || 'Not specified.'}`,
    '',
    `## Goals\n${brief.sections.goals || 'Not specified.'}`,
    '',
    `## Target Users\n${brief.sections.users || 'To be confirmed.'}`,
    '',
    `## Confirmed Requirements (${brief.snapshot.confirmedItems.length})`,
    brief.snapshot.confirmedItems.length
      ? brief.snapshot.confirmedItems
          .map(
            (i) =>
              `- **${i.code} ${i.title}**: ${i.statement}${
                i.evidenceQuote ? `\n  - Evidence: "${i.evidenceQuote}"` : ''
              }`
          )
          .join('\n')
      : '_No accepted confirmed requirements yet._',
    '',
    `## Unclear Requirements — Open (${brief.snapshot.unclearItems.length})`,
    brief.snapshot.unclearItems.length
      ? brief.snapshot.unclearItems.map((i) => `- **${i.code} ${i.title}**: ${i.statement}`).join('\n')
      : '_None open._',
    '',
    `## Missing Decisions — Not Requirements (${brief.snapshot.missingDecisions.length})`,
    brief.snapshot.missingDecisions.length
      ? brief.snapshot.missingDecisions.map((i) => `- **${i.code} ${i.title}**: ${i.reason}`).join('\n')
      : '_None open._',
    '',
    `## Approved Decisions (${brief.snapshot.approvedDecisions.length})`,
    brief.snapshot.approvedDecisions.length
      ? brief.snapshot.approvedDecisions
          .map(
            (d) =>
              `- **${d.code} ${d.title}**: ${d.statement} (${
                d.authority === 'client' ? 'Confirmed by client' : 'Approved by team — not yet confirmed by client'
              })`
          )
          .join('\n')
      : '_No approved decisions yet._',
    '',
    `## Assumptions (${brief.snapshot.assumptions.length})`,
    brief.snapshot.assumptions.length
      ? brief.snapshot.assumptions.map((a) => `- **${a.code}** [${a.status}]: ${a.statement}`).join('\n')
      : '_None recorded._',
    '',
    `## Exclusions (${brief.snapshot.exclusions.length})`,
    brief.snapshot.exclusions.length
      ? brief.snapshot.exclusions.map((e) => `- **${e.code}** [${e.status}]: ${e.statement}`).join('\n')
      : '_None recorded._',
    '',
    `## Open Clarification Questions (${brief.snapshot.blockingQuestions.length})`,
    brief.snapshot.blockingQuestions.length
      ? brief.snapshot.blockingQuestions.map((q) => `- **${q.code}** [${q.priority}]: ${q.question}`).join('\n')
      : '_None open._',
    '',
    `## Next Steps\n${brief.sections.nextSteps || 'Not specified.'}`,
  ];
  return lines.filter(Boolean).join('\n');
}

export function BriefBuilderView({
  bundle,
  isDemo,
  onRefresh,
  onNavigate,
  onToast,
}: {
  bundle: ProjectDetailBundle;
  isDemo: boolean;
  onRefresh: () => Promise<void>;
  onNavigate: (tab: ProjectTab) => void;
  onToast: (msg: string, tone?: 'confirmed' | 'unclear' | 'destructive' | 'primary') => void;
}) {
  const latestBrief = bundle.briefVersions[0] ?? null;
  const [sections, setSections] = useState<BriefSections>({
    overview: latestBrief?.sections.overview ?? '',
    goals: latestBrief?.sections.goals ?? '',
    users: latestBrief?.sections.users ?? '',
    nextSteps: latestBrief?.sections.nextSteps ?? '',
    risksNote: latestBrief?.sections.risksNote ?? '',
  });
  const [ackOpen, setAckOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (latestBrief) {
      setSections(latestBrief.sections);
    }
  }, [latestBrief?.id, latestBrief?.versionNumber]);

  const handleGenerate = async () => {
    setBusy(true);
    setError(null);
    try {
      await briefApi.generateBrief(bundle.project.id, latestBrief ? sections : undefined);
      await onRefresh();
      onToast('Generated new Project Brief draft from accepted records.', 'confirmed');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not generate brief.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveSections = async () => {
    setBusy(true);
    setError(null);
    try {
      const res = await briefApi.saveBriefSections(bundle.project.id, sections);
      await onRefresh();
      onToast(
        res.createdNewDraft
          ? 'Approved brief preserved. Created new draft version with your edits.'
          : 'Brief narrative saved.',
        'confirmed'
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save brief.');
    } finally {
      setBusy(false);
    }
  };

  const handleApprove = async () => {
    setBusy(true);
    setError(null);
    try {
      await briefApi.approveBrief(bundle.project.id, ackOpen);
      await onRefresh();
      onToast('Project Brief approved and frozen immutably.', 'confirmed');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not approve brief.');
    } finally {
      setBusy(false);
    }
  };

  const handleCopyMarkdown = async () => {
    if (!latestBrief) return;
    const md = briefToMarkdown(bundle.project.name, isDemo, { ...latestBrief, sections });
    try {
      await navigator.clipboard.writeText(md);
      onToast('Copied Markdown brief to clipboard.', 'confirmed');
    } catch {
      onToast('Clipboard unavailable — use Download Markdown.', 'unclear');
    }
  };

  const handleDownloadMarkdown = () => {
    if (!latestBrief) return;
    const md = briefToMarkdown(bundle.project.name, isDemo, { ...latestBrief, sections });
    const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${bundle.project.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-brief-v${latestBrief.versionNumber}.md`;
    a.click();
    URL.revokeObjectURL(url);
    onToast('Downloaded Markdown brief.', 'confirmed');
  };

  const hasOpenItems = latestBrief
    ? latestBrief.snapshot.blockingQuestions.length > 0 ||
      latestBrief.snapshot.unclearItems.length > 0 ||
      latestBrief.snapshot.missingDecisions.length > 0
    : false;

  return (
    <div className="space-y-5">
      <ModuleGuidance
        title="4. Project Brief Builder"
        what="Assembles an honest, versioned scope brief separating accepted Confirmed requirements from open ambiguities and missing decisions."
        why="Approved briefs are frozen immutably with a content hash. Narrative edits never get silently overwritten when you regenerate."
        next={
          !latestBrief
            ? 'Click "Generate Brief Draft" to assemble your first brief.'
            : latestBrief.status === 'draft'
            ? 'Review sections, edit narrative text if needed, then Approve Brief.'
            : 'Freeze a Scope Baseline or open Developer Handoff.'
        }
        primaryAction={
          <>
            <button
              type="button"
              disabled={busy}
              onClick={handleGenerate}
              className="min-h-[40px] inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-[13px] font-medium text-on-primary hover:bg-primary-hover disabled:opacity-60"
            >
              <RefreshCw className="w-4 h-4" />
              <span>{latestBrief ? 'Regenerate Draft' : 'Generate Brief Draft'}</span>
            </button>
            {latestBrief && (
              <>
                <button
                  type="button"
                  onClick={handleCopyMarkdown}
                  className="min-h-[40px] inline-flex items-center gap-1.5 rounded-lg border border-outline-strong bg-surface px-3 py-2 text-[13px] font-medium text-on-surface hover:bg-surface-subtle"
                >
                  <Copy className="w-4 h-4" /> Copy MD
                </button>
                <button
                  type="button"
                  onClick={handleDownloadMarkdown}
                  className="min-h-[40px] inline-flex items-center gap-1.5 rounded-lg border border-outline-strong bg-surface px-3 py-2 text-[13px] font-medium text-on-surface hover:bg-surface-subtle"
                >
                  <Download className="w-4 h-4" /> Download MD
                </button>
              </>
            )}
          </>
        }
      />

      {error && (
        <div role="alert" className="rounded-lg border border-destructive/30 bg-destructive-container px-4 py-3 text-[13px] text-on-destructive-container">
          {error}
        </div>
      )}

      {!latestBrief ? (
        <EmptyStateCard
          title="No brief draft generated yet"
          description="Click Generate Brief Draft above to assemble all accepted confirmed requirements, open gaps, and decisions."
          actionLabel="Generate Brief Draft"
          onAction={handleGenerate}
        />
      ) : (
        <div className="space-y-5">
          {/* Status Header */}
          <div className="rounded-xl border border-outline bg-surface p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <FileText className="w-5 h-5 text-primary" />
              <span className="font-headline text-[16px] font-semibold text-on-surface">
                Brief v{latestBrief.versionNumber}
              </span>
              <span
                className={`inline-flex items-center gap-1 rounded-md border px-2.5 py-0.5 text-[12px] font-medium capitalize ${
                  latestBrief.status === 'approved'
                    ? 'bg-confirmed-container text-on-confirmed-container border-confirmed/25'
                    : 'bg-unclear-container text-on-unclear-container border-unclear/25'
                }`}
              >
                {latestBrief.status === 'approved' && <Lock className="w-3 h-3" />}
                {latestBrief.status}
              </span>
              {latestBrief.isStale && (
                <span className="inline-flex items-center gap-1 rounded-md bg-destructive-container px-2.5 py-0.5 text-[12px] font-medium text-on-destructive-container">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  Stale: {latestBrief.staleReason || 'Underlying items changed'}
                </span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleSaveSections}
                disabled={busy}
                className="h-9 inline-flex items-center gap-1.5 rounded-lg border border-outline-strong bg-surface px-3 text-[13px] font-medium text-on-surface hover:bg-surface-subtle"
              >
                <Save className="w-3.5 h-3.5" />
                {latestBrief.status === 'approved' ? 'Save as new draft' : 'Save edits'}
              </button>
              {latestBrief.status === 'approved' && (
                <button
                  type="button"
                  onClick={() => onNavigate('handoff')}
                  className="h-9 rounded-lg bg-primary px-3.5 text-[13px] font-medium text-on-primary"
                >
                  Open Handoff →
                </button>
              )}
            </div>
          </div>

          {/* Editable Narrative Sections */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(
              [
                ['overview', 'Project Overview'],
                ['goals', 'Goals & Objectives'],
                ['users', 'Target Users'],
                ['nextSteps', 'Next Steps'],
              ] as Array<[keyof BriefSections, string]>
            ).map(([key, label]) => (
              <label key={key} className="block rounded-xl border border-outline bg-surface p-4 space-y-1.5">
                <span className="text-[13px] font-semibold text-on-surface">{label}</span>
                <textarea
                  rows={3}
                  value={sections[key]}
                  onChange={(e) => setSections((prev) => ({ ...prev, [key]: e.target.value }))}
                  className="w-full rounded-lg border border-outline bg-background p-2.5 text-[13px] text-on-surface leading-relaxed"
                />
              </label>
            ))}
          </div>

          {/* Strictly Separated Scope Sections */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            <section className="rounded-xl border border-confirmed/30 bg-surface p-5 space-y-3">
              <h2 className="font-headline text-[16px] font-semibold text-on-confirmed-container flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4" />
                Confirmed Requirements ({latestBrief.snapshot.confirmedItems.length})
              </h2>
              {latestBrief.snapshot.confirmedItems.length === 0 ? (
                <p className="text-[13px] text-on-surface-secondary">
                  No accepted Confirmed items yet. Accept items in Requirements first.
                </p>
              ) : (
                <ul className="space-y-2.5">
                  {latestBrief.snapshot.confirmedItems.map((i) => (
                    <li key={i.code} className="rounded-lg border border-outline bg-surface-subtle p-3 text-[13px]">
                      <div className="font-semibold text-on-surface">
                        <span className="font-mono text-[12px] text-on-confirmed-container mr-1.5">{i.code}</span>
                        {i.title}
                      </div>
                      <p className="text-on-surface-secondary mt-0.5">{i.statement}</p>
                      {i.evidenceQuote && (
                        <p className="text-[12px] text-on-surface-muted mt-1 italic">“{i.evidenceQuote}”</p>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="rounded-xl border border-outline bg-surface p-5 space-y-4">
              <div>
                <h2 className="font-headline text-[15px] font-semibold text-on-unclear-container">
                  Unclear Requirements — Open ({latestBrief.snapshot.unclearItems.length})
                </h2>
                {latestBrief.snapshot.unclearItems.length === 0 ? (
                  <p className="text-[13px] text-on-surface-muted mt-1">None open.</p>
                ) : (
                  <ul className="mt-2 space-y-1.5 text-[13px] text-on-surface-secondary">
                    {latestBrief.snapshot.unclearItems.map((i) => (
                      <li key={i.code}>• <strong className="text-on-surface">{i.code}:</strong> {i.title}</li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="border-t border-outline pt-3">
                <h2 className="font-headline text-[15px] font-semibold text-on-missing-container">
                  Missing Decisions — Not Requirements ({latestBrief.snapshot.missingDecisions.length})
                </h2>
                {latestBrief.snapshot.missingDecisions.length === 0 ? (
                  <p className="text-[13px] text-on-surface-muted mt-1">None open.</p>
                ) : (
                  <ul className="mt-2 space-y-1.5 text-[13px] text-on-surface-secondary">
                    {latestBrief.snapshot.missingDecisions.map((i) => (
                      <li key={i.code}>• <strong className="text-on-surface">{i.code}:</strong> {i.title}</li>
                    ))}
                  </ul>
                )}
              </div>

              <div className="border-t border-outline pt-3">
                <h2 className="font-headline text-[15px] font-semibold text-on-surface">
                  Approved Decisions ({latestBrief.snapshot.approvedDecisions.length})
                </h2>
                {latestBrief.snapshot.approvedDecisions.length === 0 ? (
                  <p className="text-[13px] text-on-surface-muted mt-1">No approved decisions yet.</p>
                ) : (
                  <ul className="mt-2 space-y-1.5 text-[13px] text-on-surface-secondary">
                    {latestBrief.snapshot.approvedDecisions.map((d) => (
                      <li key={d.code}>
                        • <strong className="text-on-surface">{d.code}:</strong> {d.statement}{' '}
                        <span className="text-[11px] text-on-surface-muted">
                          ({d.authority === 'client' ? 'Client' : 'Team only'})
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </section>
          </div>

          {/* Approval Box */}
          {latestBrief.status === 'draft' && (
            <section className="rounded-xl border border-primary/25 bg-primary-container/35 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-2">
                <h3 className="font-headline text-[15px] font-semibold text-on-surface">
                  Approve Project Brief v{latestBrief.versionNumber}
                </h3>
                {hasOpenItems ? (
                  <label className="flex items-start gap-2 text-[13px] text-on-surface-secondary cursor-pointer">
                    <input
                      type="checkbox"
                      checked={ackOpen}
                      onChange={(e) => setAckOpen(e.target.checked)}
                      className="mt-1"
                    />
                    <span>
                      I acknowledge that open unclear items, missing decisions, or blocking questions remain listed as <strong>To be confirmed</strong>.
                    </span>
                  </label>
                ) : (
                  <p className="text-[13px] text-on-surface-secondary">All blocking questions are resolved. Ready to freeze.</p>
                )}
              </div>
              <button
                type="button"
                disabled={busy || (hasOpenItems && !ackOpen)}
                onClick={handleApprove}
                className="min-h-[42px] shrink-0 inline-flex items-center gap-2 rounded-lg bg-confirmed px-5 py-2 text-[14px] font-semibold text-white hover:opacity-95 disabled:opacity-50"
              >
                <Lock className="w-4 h-4" />
                <span>Approve &amp; Freeze Brief</span>
              </button>
            </section>
          )}
        </div>
      )}
    </div>
  );
}
