import { useEffect, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Flag,
  Loader2,
  Mail,
  Plus,
  RefreshCw,
  Save,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';

const TONES = ['Professional', 'Friendly', 'Formal', 'Concise', 'Technical', 'Diplomatic'] as const;

const MESSAGE_TYPES = [
  ['clarification', 'Requirement Clarification'],
  ['reply', 'Reply to Client Message'],
  ['progress', 'Progress Update'],
  ['meeting_summary', 'Meeting Summary & Follow-Up'],
  ['timeline', 'Timeline Update'],
  ['delivery', 'Delivery Notification'],
  ['feedback', 'Feedback Request'],
  ['scope_change', 'Scope Change Proposal'],
  ['budget', 'Budget & Estimation Discussion'],
  ['technical', 'Technical Explanation'],
  ['delay', 'Delay Notification'],
  ['followup', 'Follow-Up Message'],
] as const;

interface ChecklistSuggestion {
  text: string;
  reason: string;
  accepted: boolean;
}

interface SavedCommDraft {
  id: string;
  projectId: string;
  projectName: string;
  channel: string;
  recipient: string;
  subject: string;
  body: string;
  tone: string;
  messageType: string;
  aiSummary: string;
  suggestedChecklist: ChecklistSuggestion[];
  contextUsed: string[];
  mode: string;
  status: string;
  updatedAt: string;
  sentAt?: string;
}

const STATUS_BADGE: Record<string, string> = {
  draft: 'bg-missing-container text-on-missing-container',
  awaiting_approval: 'bg-unclear-container text-on-unclear-container',
  approved: 'bg-confirmed-container text-on-confirmed-container',
  sent_demo: 'bg-primary-container text-on-primary-container',
  rejected: 'bg-destructive-container text-on-destructive-container',
  flagged: 'bg-unclear-container text-on-unclear-container',
};

const STATUS_LABEL: Record<string, string> = {
  draft: 'Draft',
  awaiting_approval: 'Awaiting Approval',
  approved: 'Approved',
  sent_demo: 'Sent (Demo Outbox)',
  rejected: 'Rejected',
  flagged: 'Flagged for Review',
};

export function AiCommsComposer() {
  const { state, activeProject, addClarification, showToast } = useApp();

  const [subTab, setSubTab] = useState<'compose' | 'history'>('compose');
  const [selectedProjectId, setSelectedProjectId] = useState(activeProject.id);
  const [messageType, setMessageType] = useState<string>('clarification');
  const [tone, setTone] = useState<string>('Professional');
  const [channel, setChannel] = useState<string>('Email');
  const [recipient, setRecipient] = useState(activeProject.client || '');
  const [incomingText, setIncomingText] = useState('');

  const [generating, setGenerating] = useState(false);
  const [draftId, setDraftId] = useState<string | null>(null);
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [aiSummary, setAiSummary] = useState('');
  const [mode, setMode] = useState('');
  const [contextUsed, setContextUsed] = useState<string[]>([]);
  const [checklist, setChecklist] = useState<ChecklistSuggestion[]>([]);
  const [status, setStatus] = useState<string>('awaiting_approval');
  const [history, setHistory] = useState<SavedCommDraft[]>([]);

  const targetProject = state.projects.find((p) => p.id === selectedProjectId) ?? activeProject;
  const openClarifications = state.clarifications.filter(
    (c) => c.projectId === targetProject.id && c.status !== 'resolved'
  );

  const loadHistory = async () => {
    try {
      const res = await fetch('/api/comms/drafts');
      if (res.ok) {
        const data = await res.json();
        setHistory(Array.isArray(data.drafts) ? data.drafts : []);
      }
    } catch {
      // ignore offline
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  useEffect(() => {
    setRecipient(targetProject.client || '');
  }, [targetProject.id]);

  const handleGenerate = async (overrideTone?: string) => {
    setGenerating(true);
    try {
      const useTone = overrideTone || tone;
      const res = await fetch('/api/comms/draft', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          projectName: targetProject.name,
          clientName: recipient || targetProject.client,
          messageType,
          tone: useTone,
          confirmedItems: targetProject.requirements
            .filter((r) => r.status === 'confirmed')
            .map((r) => r.title),
          unclearItems: targetProject.requirements
            .filter((r) => r.status === 'unclear')
            .map((r) => r.title),
          openQuestions: openClarifications.map((c) => c.question),
          dueDate: targetProject.dueDate,
          baselineVersion: targetProject.baselineVersion,
          incomingText: incomingText.trim() || undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Could not generate draft.');
      setDraftId(null);
      setSubject(data.subject || '');
      setBody(data.body || '');
      setAiSummary(data.aiSummary || '');
      setMode(data.mode || 'local_context_engine');
      setContextUsed(Array.isArray(data.contextUsed) ? data.contextUsed : []);
      setChecklist(Array.isArray(data.suggestedChecklist) ? data.suggestedChecklist : []);
      setStatus('awaiting_approval');
      showToast('AI draft generated from project context — ready for your review.', 'confirmed');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Generation failed.', 'destructive');
    } finally {
      setGenerating(false);
    }
  };

  const persistDraft = async (nextStatus: string) => {
    if (!body.trim()) {
      showToast('Generate or write a message first.', 'unclear');
      return;
    }
    const res = await fetch('/api/comms/drafts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        id: draftId || undefined,
        projectId: targetProject.id,
        projectName: targetProject.name,
        channel,
        recipient: recipient || targetProject.client,
        subject: subject || `${targetProject.name} — Update`,
        body,
        tone,
        messageType,
        incomingBody: incomingText.trim() || undefined,
        aiSummary,
        suggestedChecklist: checklist,
        contextUsed,
        mode,
        status: nextStatus,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      showToast(data.error || 'Could not save draft.', 'destructive');
      return;
    }
    setDraftId(data.id);
    setStatus(nextStatus);
    await loadHistory();
    const label = STATUS_LABEL[nextStatus] || nextStatus;
    showToast(
      nextStatus === 'sent_demo'
        ? 'Recorded in Demo Outbox (connect Gmail/Outlook OAuth for live sending).'
        : `Communication marked: ${label}.`,
      nextStatus === 'rejected' ? 'unclear' : 'confirmed'
    );
  };

  const handleAcceptChecklistItem = (idx: number) => {
    const item = checklist[idx];
    if (!item || item.accepted) return;
    addClarification(targetProject.id, 'COMMS', item.text, recipient || targetProject.client || 'Client');
    setChecklist((prev) => prev.map((c, i) => (i === idx ? { ...c, accepted: true } : c)));
    showToast('Added to Clarifications / Project Checklist.', 'confirmed');
  };

  return (
    <div className="space-y-4">
      {/* Sub-navigation */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-lg border border-outline bg-surface-subtle p-1 gap-1">
          <button
            type="button"
            onClick={() => setSubTab('compose')}
            className={`rounded-md px-3 py-1.5 text-[12px] font-medium transition-colors ${
              subTab === 'compose' ? 'bg-surface text-on-surface shadow-card' : 'text-on-surface-secondary hover:text-on-surface'
            }`}
          >
            AI Draft &amp; Review Center
          </button>
          <button
            type="button"
            onClick={() => { setSubTab('history'); loadHistory(); }}
            className={`rounded-md px-3 py-1.5 text-[12px] font-medium transition-colors ${
              subTab === 'history' ? 'bg-surface text-on-surface shadow-card' : 'text-on-surface-secondary hover:text-on-surface'
            }`}
          >
            Drafts &amp; Sent ({history.length})
          </button>
        </div>
        <span className="text-[11px] rounded-md border border-unclear/30 bg-unclear-container px-2.5 py-1 text-on-unclear-container font-medium">
          Demo Outbox Mode — live Gmail/Outlook send requires OAuth
        </span>
      </div>

      {subTab === 'compose' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left: Context & Generation Controls */}
          <div className="lg:col-span-5 rounded-xl studio-card p-5 space-y-3.5">
            <h2 className="font-headline text-[15px] font-semibold text-on-surface flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-primary" />
              Prepare Outgoing Communication
            </h2>

            <label className="block space-y-1">
              <span className="text-[12px] font-medium text-on-surface">Project context</span>
              <select
                value={selectedProjectId}
                onChange={(e) => setSelectedProjectId(e.target.value)}
                className="w-full h-9 rounded-lg border border-outline bg-background px-2.5 text-[13px] text-on-surface"
              >
                {state.projects.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.client})
                  </option>
                ))}
              </select>
            </label>

            <div className="grid grid-cols-2 gap-2.5">
              <label className="block space-y-1">
                <span className="text-[12px] font-medium text-on-surface">Message type</span>
                <select
                  value={messageType}
                  onChange={(e) => setMessageType(e.target.value)}
                  className="w-full h-9 rounded-lg border border-outline bg-background px-2 text-[12px] text-on-surface"
                >
                  {MESSAGE_TYPES.map(([val, label]) => (
                    <option key={val} value={val}>{label}</option>
                  ))}
                </select>
              </label>
              <label className="block space-y-1">
                <span className="text-[12px] font-medium text-on-surface">Tone</span>
                <select
                  value={tone}
                  onChange={(e) => {
                    const next = e.target.value;
                    setTone(next);
                    if (body) handleGenerate(next);
                  }}
                  className="w-full h-9 rounded-lg border border-outline bg-background px-2 text-[12px] text-on-surface"
                >
                  {TONES.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              </label>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <label className="block space-y-1">
                <span className="text-[12px] font-medium text-on-surface">Recipient</span>
                <input
                  type="text"
                  value={recipient}
                  onChange={(e) => setRecipient(e.target.value)}
                  placeholder="Client contact"
                  className="w-full h-9 rounded-lg border border-outline bg-background px-2.5 text-[13px] text-on-surface"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-[12px] font-medium text-on-surface">Channel</span>
                <select
                  value={channel}
                  onChange={(e) => setChannel(e.target.value)}
                  className="w-full h-9 rounded-lg border border-outline bg-background px-2 text-[12px] text-on-surface"
                >
                  <option value="Email">Email (Demo Outbox)</option>
                  <option value="Portal Note">Client Portal Note</option>
                  <option value="Chat Follow-up">Messaging (Planned)</option>
                </select>
              </label>
            </div>

            <label className="block space-y-1">
              <span className="text-[12px] font-medium text-on-surface">Incoming client message (optional)</span>
              <textarea
                rows={3}
                value={incomingText}
                onChange={(e) => setIncomingText(e.target.value)}
                placeholder="Paste a client email/message if you are drafting a reply..."
                className="w-full rounded-lg border border-outline bg-background p-2.5 text-[13px] text-on-surface"
              />
            </label>

            <button
              type="button"
              disabled={generating}
              onClick={() => handleGenerate()}
              className="w-full h-10 rounded-lg bg-primary text-on-primary text-[13px] font-semibold inline-flex items-center justify-center gap-2 hover:bg-primary-hover disabled:opacity-60"
            >
              {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
              <span>{generating ? 'Drafting from project context...' : body ? 'Regenerate AI Draft' : 'Generate AI Draft'}</span>
            </button>

            <p className="text-[11px] text-on-surface-muted leading-relaxed">
              Uses {targetProject.requirements.length} requirement(s), {openClarifications.length} open question(s), and baseline {targetProject.baselineVersion}. AI never sends messages or commits prices/dates without your approval.
            </p>
          </div>

          {/* Right: Final Human Review Composer */}
          <div className="lg:col-span-7 rounded-xl studio-card p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-outline pb-2.5">
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-primary" />
                <h2 className="font-headline text-[15px] font-semibold text-on-surface">
                  Final Human Review Composer
                </h2>
              </div>
              <span className={`rounded-md px-2 py-0.5 text-[11px] font-medium ${STATUS_BADGE[status] || ''}`}>
                {STATUS_LABEL[status] || status}
              </span>
            </div>

            {aiSummary && (
              <div className="rounded-lg border border-primary/20 bg-primary-container/40 px-3 py-2 text-[12px] text-on-surface">
                <strong>AI Note ({mode === 'live_gemini' ? 'Live Gemini' : 'Local context engine'}):</strong> {aiSummary}
              </div>
            )}

            <label className="block space-y-1">
              <span className="text-[12px] font-medium text-on-surface">Subject</span>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Click Generate AI Draft or type a subject..."
                className="w-full h-9 rounded-lg border border-outline bg-background px-3 text-[13px] text-on-surface"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-[12px] font-medium text-on-surface">Editable message</span>
              <textarea
                rows={10}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Your AI-prepared client message will appear here for review and editing..."
                className="w-full rounded-lg border border-outline bg-background p-3 text-[13px] text-on-surface leading-relaxed font-sans"
              />
            </label>

            {contextUsed.length > 0 && (
              <div className="flex flex-wrap gap-1.5 text-[11px]">
                {contextUsed.map((ctx) => (
                  <span key={ctx} className="rounded bg-surface-subtle border border-outline px-2 py-0.5 text-on-surface-secondary">
                    {ctx}
                  </span>
                ))}
              </div>
            )}

            {/* Suggested Project Checklist */}
            {checklist.length > 0 && (
              <div className="rounded-lg border border-outline bg-surface-subtle p-3 space-y-2">
                <div className="text-[12px] font-semibold text-on-surface">
                  Suggested Project Checklist Actions (human approval required)
                </div>
                {checklist.map((item, idx) => (
                  <div key={idx} className="flex items-start justify-between gap-2 text-[12px]">
                    <div>
                      <div className="text-on-surface font-medium">{item.text}</div>
                      <div className="text-on-surface-muted">{item.reason}</div>
                    </div>
                    {item.accepted ? (
                      <span className="shrink-0 inline-flex items-center gap-1 text-on-confirmed-container font-medium">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Added
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleAcceptChecklistItem(idx)}
                        className="shrink-0 inline-flex items-center gap-1 rounded border border-outline-strong bg-surface px-2 py-1 text-[11px] font-medium text-on-surface hover:bg-background"
                      >
                        <Plus className="w-3 h-3" /> Add Task
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* Actions */}
            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-outline">
              <button
                type="button"
                disabled={!body.trim()}
                onClick={() => persistDraft('draft')}
                className="h-9 inline-flex items-center gap-1.5 rounded-lg border border-outline bg-surface px-3 text-[12px] font-medium text-on-surface hover:bg-surface-subtle disabled:opacity-50"
              >
                <Save className="w-3.5 h-3.5" /> Save Draft
              </button>
              <button
                type="button"
                disabled={!body.trim()}
                onClick={() => persistDraft('approved')}
                className="h-9 inline-flex items-center gap-1.5 rounded-lg bg-confirmed px-3 text-[12px] font-medium text-white hover:opacity-90 disabled:opacity-50"
              >
                <Check className="w-3.5 h-3.5" /> Approve
              </button>
              <button
                type="button"
                disabled={!body.trim() || status !== 'approved'}
                title={status !== 'approved' ? 'Approve this message before sending.' : 'Record in Demo Outbox'}
                onClick={() => persistDraft('sent_demo')}
                className="h-9 inline-flex items-center gap-1.5 rounded-lg bg-primary px-3.5 text-[12px] font-semibold text-on-primary hover:bg-primary-hover disabled:opacity-45"
              >
                <Send className="w-3.5 h-3.5" /> Send (Demo Outbox)
              </button>
              <button
                type="button"
                disabled={!body.trim()}
                onClick={() => persistDraft('flagged')}
                className="h-9 inline-flex items-center gap-1.5 rounded-lg border border-outline bg-surface px-2.5 text-[12px] text-on-surface-secondary hover:bg-surface-subtle disabled:opacity-50"
              >
                <Flag className="w-3.5 h-3.5" /> Flag
              </button>
              <button
                type="button"
                disabled={!body.trim()}
                onClick={() => persistDraft('rejected')}
                className="h-9 inline-flex items-center gap-1.5 rounded-lg border border-outline bg-surface px-2.5 text-[12px] text-destructive hover:bg-destructive-container disabled:opacity-50"
              >
                <X className="w-3.5 h-3.5" /> Reject
              </button>
              <button
                type="button"
                disabled={generating}
                onClick={() => handleGenerate()}
                className="ml-auto h-9 inline-flex items-center gap-1 text-[12px] text-on-surface-secondary hover:text-on-surface"
              >
                <RefreshCw className="w-3.5 h-3.5" /> Regenerate
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="rounded-xl studio-card overflow-hidden">
          <div className="px-4 py-3 border-b border-outline flex items-center justify-between">
            <h2 className="text-[14px] font-semibold text-on-surface">
              Communication History ({history.length})
            </h2>
            <button type="button" onClick={loadHistory} className="text-[12px] text-primary hover:underline">
              Refresh
            </button>
          </div>
          {history.length === 0 ? (
            <div className="p-8 text-center text-[13px] text-on-surface-secondary">
              No saved drafts or sent messages yet. Generate your first outgoing draft in the composer.
            </div>
          ) : (
            <div className="divide-y divide-outline">
              {history.map((d) => (
                <div key={d.id} className="p-4 flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-[14px] text-on-surface">{d.subject}</span>
                      <span className={`rounded px-2 py-0.5 text-[11px] font-medium ${STATUS_BADGE[d.status] || ''}`}>
                        {STATUS_LABEL[d.status] || d.status}
                      </span>
                    </div>
                    <div className="text-[12px] text-on-surface-secondary">
                      {d.projectName} · To: {d.recipient || 'Client'} · {d.tone} · {d.channel}
                    </div>
                    <p className="text-[12px] text-on-surface-muted line-clamp-2">{d.body}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setDraftId(d.id);
                      setSelectedProjectId(d.projectId || activeProject.id);
                      setRecipient(d.recipient);
                      setSubject(d.subject);
                      setBody(d.body);
                      setTone(d.tone);
                      setMessageType(d.messageType);
                      setAiSummary(d.aiSummary);
                      setChecklist(d.suggestedChecklist || []);
                      setContextUsed(d.contextUsed || []);
                      setMode(d.mode);
                      setStatus(d.status);
                      setSubTab('compose');
                    }}
                    className="h-8 rounded-lg border border-outline bg-surface px-3 text-[12px] font-medium text-on-surface hover:bg-surface-subtle shrink-0"
                  >
                    Open in Reviewer
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
