import { useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Gavel,
  MessageSquare,
  Plus,
  RefreshCw,
} from 'lucide-react';
import type {
  DecisionAuthority,
  ProjectDetailBundle,
  QuestionPriority,
} from '../../types/domain';
import { briefApi } from '../../services/briefApi';
import { EmptyStateCard, ModuleGuidance, type ProjectTab } from './ui';

export function ClarifyDecideView({
  bundle,
  onRefresh,
  onNavigate,
  onToast,
}: {
  bundle: ProjectDetailBundle;
  onRefresh: () => Promise<void>;
  onNavigate: (tab: ProjectTab) => void;
  onToast: (msg: string, tone?: 'confirmed' | 'unclear' | 'destructive' | 'primary') => void;
}) {
  const [answerDrafts, setAnswerDrafts] = useState<Record<string, string>>({});
  const [provenanceDrafts, setProvenanceDrafts] = useState<Record<string, 'client_reply' | 'recorded_by_team'>>({});
  const [newQOpen, setNewQOpen] = useState(false);
  const [newQText, setNewQText] = useState('');
  const [newQPriority, setNewQPriority] = useState<QuestionPriority>('blocking');
  const [supersedeId, setSupersedeId] = useState<string | null>(null);
  const [supersedeText, setSupersedeText] = useState('');
  const [error, setError] = useState<string | null>(null);

  const openQuestions = bundle.questions.filter((q) => q.status !== 'answered' && q.status !== 'dismissed');

  const handleCopyClientMessage = async () => {
    // FR-CLQ-002: ZERO internal IDs or internal notes in copied client text
    const lines = [
      `Hi ${bundle.project.clientName || 'team'},`,
      '',
      `To make sure we scope ${bundle.project.name} accurately before starting, could you please clarify the following?`,
      '',
      ...openQuestions.map((q, idx) => `${idx + 1}. ${q.question}`),
      '',
      'Thank you!',
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      onToast(`Copied ${openQuestions.length} client-ready question(s) (no internal IDs).`, 'confirmed');
    } catch {
      onToast('Clipboard unavailable — please copy manually from the list.', 'unclear');
    }
  };

  const handleRecordAnswer = async (questionId: string) => {
    const body = (answerDrafts[questionId] ?? '').trim();
    if (!body) {
      setError('Enter the answer before saving.');
      return;
    }
    setError(null);
    try {
      await briefApi.answerQuestion(bundle.project.id, questionId, {
        body,
        provenance: provenanceDrafts[questionId] ?? 'client_reply',
      });
      setAnswerDrafts((prev) => ({ ...prev, [questionId]: '' }));
      await onRefresh();
      onToast('Answer saved and proposed decision created for review.', 'confirmed');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to save answer.');
    }
  };

  const handleAddQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newQText.trim()) return;
    setError(null);
    try {
      await briefApi.createQuestion(bundle.project.id, {
        question: newQText.trim(),
        priority: newQPriority,
      });
      setNewQText('');
      setNewQOpen(false);
      await onRefresh();
      onToast('Question added.', 'confirmed');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to create question.');
    }
  };

  const handleApproveDecision = async (decisionId: string, authority: DecisionAuthority) => {
    setError(null);
    try {
      await briefApi.approveDecision(bundle.project.id, decisionId, {
        authority,
        approvalNote: authority === 'client' ? 'Confirmed by client reply.' : 'Approved by team lead.',
      });
      await onRefresh();
      onToast(
        authority === 'client'
          ? 'Decision approved (Confirmed by client).'
          : 'Decision approved by team (labelled as not yet confirmed by client).',
        'confirmed'
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to approve decision.');
    }
  };

  const handleSupersede = async (decisionId: string) => {
    if (!supersedeText.trim()) return;
    setError(null);
    try {
      await briefApi.supersedeDecision(bundle.project.id, decisionId, {
        statement: supersedeText.trim(),
        rationale: 'Updated after follow-up review.',
        authority: 'team',
      });
      setSupersedeId(null);
      setSupersedeText('');
      await onRefresh();
      onToast('Decision superseded immutably. Brief marked stale for review.', 'primary');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to supersede decision.');
    }
  };

  const priorityBadge = (p: QuestionPriority) => {
    if (p === 'blocking') return 'bg-destructive-container text-on-destructive-container border-destructive/25';
    if (p === 'important') return 'bg-unclear-container text-on-unclear-container border-unclear/25';
    return 'bg-missing-container text-on-missing-container border-outline-strong';
  };

  return (
    <div className="space-y-6">
      <ModuleGuidance
        title="3. Clarify & Decide"
        what="Turns every Unclear requirement and Missing Decision into plain-language client questions and immutable approved decisions."
        why="Recording an answer proposes a decision — a human must approve it before scope changes. Team approvals are visibly labelled apart from client confirmations."
        next="Copy questions to send to your client, record a sample answer below, approve the resulting decision, then open Project Brief."
        primaryAction={
          <>
            {openQuestions.length > 0 && (
              <button
                type="button"
                onClick={handleCopyClientMessage}
                className="min-h-[40px] inline-flex items-center gap-1.5 rounded-lg border border-outline-strong bg-surface px-3.5 py-2 text-[13px] font-medium text-on-surface hover:bg-surface-subtle"
              >
                <Copy className="w-4 h-4" />
                <span>Copy questions for client</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate('brief')}
              className="min-h-[40px] inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-[13px] font-medium text-on-primary hover:bg-primary-hover"
            >
              Project Brief →
            </button>
          </>
        }
      />

      {error && (
        <div role="alert" className="rounded-lg border border-destructive/30 bg-destructive-container px-4 py-3 text-[13px] text-on-destructive-container">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Questions Column */}
        <section className="lg:col-span-7 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-headline text-[17px] font-semibold text-on-surface flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-primary" />
              Clarification Questions ({openQuestions.length} open / {bundle.questions.length} total)
            </h2>
            <button
              type="button"
              onClick={() => setNewQOpen((v) => !v)}
              className="inline-flex items-center gap-1 rounded-lg border border-outline-strong bg-surface px-3 py-1.5 text-[12px] font-medium text-on-surface hover:bg-surface-subtle"
            >
              <Plus className="w-3.5 h-3.5" /> Add question
            </button>
          </div>

          {newQOpen && (
            <form onSubmit={handleAddQuestion} className="rounded-xl border border-outline bg-surface p-4 space-y-3">
              <input
                type="text"
                required
                value={newQText}
                onChange={(e) => setNewQText(e.target.value)}
                placeholder="Write a plain-language question for the client..."
                className="w-full h-10 rounded-lg border border-outline bg-background px-3 text-[14px] text-on-surface"
              />
              <div className="flex items-center justify-between gap-2">
                <select
                  value={newQPriority}
                  onChange={(e) => setNewQPriority(e.target.value as QuestionPriority)}
                  className="h-9 rounded-lg border border-outline bg-background px-2 text-[13px] text-on-surface"
                >
                  <option value="blocking">Blocking</option>
                  <option value="important">Important</option>
                  <option value="optional">Optional</option>
                </select>
                <button type="submit" className="h-9 rounded-lg bg-primary px-4 text-[13px] font-medium text-on-primary">
                  Save question
                </button>
              </div>
            </form>
          )}

          {bundle.questions.length === 0 ? (
            <EmptyStateCard
              title="No open gaps"
              description="Every requirement gap is resolved or none were flagged yet. You can build the brief now."
              actionLabel="Go to Project Brief"
              onAction={() => onNavigate('brief')}
            />
          ) : (
            bundle.questions.map((q) => {
              const isAnswered = q.status === 'answered' || q.status === 'dismissed';
              return (
                <article
                  key={q.id}
                  className={`rounded-xl border p-4 space-y-3 ${
                    isAnswered ? 'border-outline bg-surface-subtle/60' : 'border-outline bg-surface'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[12px] font-semibold text-on-surface-secondary">
                        {q.code}
                      </span>
                      <span className={`rounded-md border px-2 py-0.5 text-[11px] font-medium capitalize ${priorityBadge(q.priority)}`}>
                        {q.priority}
                      </span>
                      {q.itemCode && (
                        <span className="rounded bg-surface-subtle border border-outline px-1.5 py-0.5 text-[11px] font-mono text-on-surface-secondary">
                          {q.itemCode}
                        </span>
                      )}
                    </div>
                    <span className="text-[12px] font-medium capitalize text-on-surface-secondary">
                      {q.status}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-[15px] font-semibold text-on-surface">{q.question}</h3>
                    <p className="text-[13px] text-on-surface-secondary mt-1">
                      <strong>Why this matters:</strong> {q.whyItMatters}
                    </p>
                  </div>

                  {q.suggestedOptions.length > 0 && !isAnswered && (
                    <div className="flex flex-wrap gap-1.5">
                      {q.suggestedOptions.map((opt) => (
                        <button
                          key={opt}
                          type="button"
                          onClick={() => setAnswerDrafts((prev) => ({ ...prev, [q.id]: opt }))}
                          className="rounded-md border border-outline bg-surface-subtle px-2.5 py-1 text-[12px] text-on-surface hover:border-primary hover:bg-primary-container/40 transition-colors"
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  )}

                  {!isAnswered ? (
                    <div className="flex flex-col sm:flex-row gap-2 pt-1">
                      <input
                        type="text"
                        value={answerDrafts[q.id] ?? ''}
                        onChange={(e) => setAnswerDrafts((prev) => ({ ...prev, [q.id]: e.target.value }))}
                        placeholder="Record answer (creates a proposed decision)..."
                        className="flex-1 h-9 rounded-lg border border-outline bg-background px-3 text-[13px] text-on-surface"
                      />
                      <select
                        value={provenanceDrafts[q.id] ?? 'client_reply'}
                        onChange={(e) =>
                          setProvenanceDrafts((prev) => ({
                            ...prev,
                            [q.id]: e.target.value as 'client_reply' | 'recorded_by_team',
                          }))
                        }
                        className="h-9 rounded-lg border border-outline bg-background px-2 text-[12px] text-on-surface"
                      >
                        <option value="client_reply">Client reply</option>
                        <option value="recorded_by_team">Recorded by team</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => handleRecordAnswer(q.id)}
                        className="h-9 rounded-lg bg-primary px-3.5 text-[13px] font-medium text-on-primary hover:bg-primary-hover shrink-0"
                      >
                        Save answer
                      </button>
                    </div>
                  ) : (
                    q.answers.length > 0 && (
                      <div className="rounded-lg bg-confirmed-container/40 border border-confirmed/20 px-3 py-2 text-[13px] text-on-surface">
                        <strong className="text-on-confirmed-container">Answer:</strong> {q.answers[q.answers.length - 1].body}{' '}
                        <span className="text-[11px] text-on-surface-muted">
                          ({q.answers[q.answers.length - 1].provenance === 'client_reply' ? 'Client reply' : 'Recorded by team'})
                        </span>
                      </div>
                    )
                  )}
                </article>
              );
            })
          )}
        </section>

        {/* Decision Register Column */}
        <section className="lg:col-span-5 space-y-3">
          <h2 className="font-headline text-[17px] font-semibold text-on-surface flex items-center gap-2">
            <Gavel className="w-4 h-4 text-primary" />
            Decision Register ({bundle.decisions.length})
          </h2>

          {bundle.decisions.length === 0 ? (
            <EmptyStateCard
              title="No decisions recorded yet"
              description="Answer any clarification question on the left to automatically create a proposed decision for approval."
            />
          ) : (
            bundle.decisions.map((dec) => (
              <article
                key={dec.id}
                className={`rounded-xl border p-4 space-y-2.5 ${
                  dec.status === 'superseded'
                    ? 'border-outline bg-surface-subtle/50 opacity-75'
                    : 'border-outline bg-surface'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono text-[12px] font-semibold text-on-surface-secondary">
                    {dec.code}
                  </span>
                  <span
                    className={`rounded-md border px-2 py-0.5 text-[11px] font-medium capitalize ${
                      dec.status === 'approved'
                        ? 'bg-confirmed-container text-on-confirmed-container border-confirmed/25'
                        : dec.status === 'superseded'
                        ? 'bg-missing-container text-on-missing-container border-outline-strong'
                        : 'bg-unclear-container text-on-unclear-container border-unclear/25'
                    }`}
                  >
                    {dec.status}
                  </span>
                </div>
                <div>
                  <h3 className="text-[14px] font-semibold text-on-surface">{dec.title}</h3>
                  <p className="text-[13px] text-on-surface-secondary mt-0.5">{dec.statement}</p>
                </div>

                {dec.status === 'approved' && (
                  <div className="text-[12px] rounded-lg bg-surface-subtle border border-outline px-3 py-2 text-on-surface-secondary flex items-start gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-confirmed shrink-0 mt-0.5" />
                    <div>
                      <strong>
                        {dec.authority === 'client'
                          ? 'Confirmed by client'
                          : 'Approved by team — not yet confirmed by client'}
                      </strong>{' '}
                      · Approver: {dec.approverName}
                    </div>
                  </div>
                )}

                {dec.status === 'proposed' && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => handleApproveDecision(dec.id, 'client')}
                      className="h-8 inline-flex items-center gap-1 rounded-md bg-confirmed px-2.5 text-[12px] font-medium text-white hover:opacity-90"
                    >
                      <Check className="w-3.5 h-3.5" /> Approve (Client)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleApproveDecision(dec.id, 'team')}
                      className="h-8 inline-flex items-center gap-1 rounded-md border border-outline-strong bg-surface px-2.5 text-[12px] font-medium text-on-surface hover:bg-surface-subtle"
                    >
                      Approve (Team only)
                    </button>
                  </div>
                )}

                {dec.status === 'approved' && supersedeId !== dec.id && (
                  <button
                    type="button"
                    onClick={() => {
                      setSupersedeId(dec.id);
                      setSupersedeText(dec.statement);
                    }}
                    className="inline-flex items-center gap-1 text-[12px] font-medium text-primary hover:underline"
                  >
                    <RefreshCw className="w-3 h-3" /> Supersede decision (keeps history)
                  </button>
                )}

                {supersedeId === dec.id && (
                  <div className="space-y-2 pt-1">
                    <input
                      type="text"
                      value={supersedeText}
                      onChange={(e) => setSupersedeText(e.target.value)}
                      className="w-full h-9 rounded-lg border border-outline bg-background px-2.5 text-[13px] text-on-surface"
                    />
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleSupersede(dec.id)}
                        className="h-8 rounded-md bg-primary px-3 text-[12px] font-medium text-on-primary"
                      >
                        Create replacement
                      </button>
                      <button
                        type="button"
                        onClick={() => setSupersedeId(null)}
                        className="h-8 rounded-md border border-outline px-3 text-[12px] text-on-surface-secondary"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}
              </article>
            ))
          )}
        </section>
      </div>
    </div>
  );
}
