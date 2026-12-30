import { useState } from 'react';
import { Check, Plus, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { EMPTY_STATE_CLARITY } from '../data/seedData';
import { IllustrativeBanner } from './StudioArt';
import { WorkspaceShell } from './WorkspaceShell';

export function ClarificationsView() {
  const { state, activeProject, nudgeClarification, resolveClarification, addClarification } = useApp();
  const [filter, setFilter] = useState<'open' | 'blocking' | 'resolved' | 'all'>('open');
  const [adding, setAdding] = useState(false);
  const [reqCode, setReqCode] = useState('REQ-04');
  const [question, setQuestion] = useState('');
  const [recipient, setRecipient] = useState('Sarah Jenkins');

  const items = state.clarifications.filter((c) => {
    if (filter === 'open') return c.status !== 'resolved';
    if (filter === 'blocking') return c.status === 'blocking';
    if (filter === 'resolved') return c.status === 'resolved';
    return true;
  });

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;
    addClarification(activeProject.id, reqCode.trim() || 'GEN', question.trim(), recipient.trim());
    setQuestion('');
    setAdding(false);
  };

  return (
    <WorkspaceShell
      headerTitle="Clarification Center"
    >
      <IllustrativeBanner
        compact
        kicker="Decision Unblocking Queue"
        title="Clarification Center"
        description="Turn vague client phrases into clear, trackable questions before engineering effort estimates get locked."
        imageSrc={EMPTY_STATE_CLARITY}
        imageAlt="Ambiguous notes organizing into neat verified decision cards"
        metaItems={[`${state.clarifications.filter((c) => c.status !== 'resolved').length} open questions`, `${state.clarifications.filter((c) => c.status === 'blocking').length} blocking`, activeProject.name]}
        actions={
          <button
            type="button"
            onClick={() => setAdding((v) => !v)}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-gradient-to-r from-primary to-accent-indigo px-4 text-[13px] font-medium text-white shadow-sm hover:opacity-95 transition-opacity"
          >
            <Plus className="w-4 h-4" />
            <span>Ask Client</span>
          </button>
        }
      />

      {adding && (
        <form
          onSubmit={handleAdd}
          className="rounded-md border border-outline bg-surface p-4 shadow-card flex flex-col gap-3"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-[14px] font-semibold text-on-surface">
              Ask Client — {activeProject.name}
            </h2>
            <button
              type="button"
              onClick={() => setAdding(false)}
              className="h-7 w-7 rounded flex items-center justify-center text-on-surface-secondary hover:bg-surface-subtle"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-medium text-on-surface">Requirement code</span>
              <input
                type="text"
                value={reqCode}
                onChange={(e) => setReqCode(e.target.value)}
                className="rounded border border-outline bg-background px-3 py-1.5 text-[13px] text-on-surface"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-medium text-on-surface">Recipient</span>
              <input
                type="text"
                value={recipient}
                onChange={(e) => setRecipient(e.target.value)}
                className="rounded border border-outline bg-background px-3 py-1.5 text-[13px] text-on-surface"
              />
            </label>
          </div>
          <label className="flex flex-col gap-1">
            <span className="text-[12px] font-medium text-on-surface">Blocking question</span>
            <textarea
              required
              rows={2}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="What needs client confirmation before development starts?"
              className="rounded border border-outline bg-background px-3 py-2 text-[13px] text-on-surface"
            />
          </label>
          <div className="flex justify-end">
            <button
              type="submit"
              className="rounded bg-primary px-3.5 py-1.5 text-[13px] font-medium text-on-primary hover:bg-primary-hover"
            >
              Add to Queue
            </button>
          </div>
        </form>
      )}

      <section className="rounded-md border border-outline bg-surface overflow-hidden shadow-card">
        <div className="p-3.5 border-b border-outline flex flex-wrap items-center gap-1.5">
          {(
            [
              ['open', 'Open'],
              ['blocking', 'Blocking'],
              ['resolved', 'Resolved'],
              ['all', 'All'],
            ] as const
          ).map(([key, label]) => (
            <button
              key={key}
              type="button"
              onClick={() => setFilter(key)}
              className={`rounded px-2.5 py-1 text-[12px] font-medium transition-colors ${
                filter === key
                  ? 'bg-primary-container text-on-primary-container'
                  : 'text-on-surface-secondary hover:bg-surface-subtle hover:text-on-surface'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="divide-y divide-outline">
          {items.map((clr) => {
            const proj = state.projects.find((p) => p.id === clr.projectId);
            return (
              <article key={clr.id} className="p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex flex-col gap-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[12px] text-on-surface-secondary">
                      {clr.code} · {clr.reqCode}
                    </span>
                    <span
                      className={`rounded px-2 py-0.5 text-[12px] font-medium ${
                        clr.status === 'blocking'
                          ? 'bg-unclear-container text-on-unclear-container'
                          : clr.status === 'resolved'
                            ? 'bg-confirmed-container text-on-confirmed-container'
                            : 'bg-primary-container text-on-primary-container'
                      }`}
                    >
                      {clr.status === 'blocking' ? 'Blocking' : clr.status === 'resolved' ? 'Resolved' : 'Sent'}
                    </span>
                    <span className="text-[12px] text-on-surface-secondary">· {proj?.name}</span>
                  </div>
                  <p className="text-[13px] font-medium text-on-surface">{clr.question}</p>
                  <div className="text-[12px] text-on-surface-secondary">
                    Recipient: {clr.recipient}
                    {clr.lastNudgedAt ? ` · Last reminded ${clr.lastNudgedAt}` : ''}
                    {clr.resolutionNote ? ` · Note: ${clr.resolutionNote}` : ''}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {clr.status !== 'resolved' ? (
                    <>
                      <button
                        type="button"
                        onClick={() => nudgeClarification(clr.id)}
                        className="rounded border border-outline bg-surface px-3 py-1.5 text-[12px] font-medium text-on-surface hover:bg-surface-subtle whitespace-nowrap"
                      >
                        Nudge Client
                      </button>
                      <button
                        type="button"
                        onClick={() => resolveClarification(clr.id, 'Confirmed with client stakeholder.')}
                        className="rounded bg-primary px-3 py-1.5 text-[12px] font-medium text-on-primary hover:bg-primary-hover whitespace-nowrap"
                      >
                        Mark Resolved
                      </button>
                    </>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded bg-confirmed-container px-2.5 py-1 text-[12px] font-medium text-on-confirmed-container">
                      <Check className="w-3.5 h-3.5" />
                      <span>Closed</span>
                    </span>
                  )}
                </div>
              </article>
            );
          })}
          {items.length === 0 && (
            <div className="p-8 text-center text-[13px] text-on-surface-secondary">
              No clarifications match this filter.
            </div>
          )}
        </div>
      </section>
    </WorkspaceShell>
  );
}
