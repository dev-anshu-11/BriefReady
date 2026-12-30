import { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Copy,
  FileText,
  HelpCircle,
  Loader2,
  Plus,
  Quote,
  Save,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { WorkspaceShell } from './WorkspaceShell';

const SAMPLE_REQUEST =
  'I need an e-commerce website for my clothing business. Customers should be able to browse products, add them to a cart and place orders. I want an admin panel to manage everything. The website should be fast and look modern. It should support online payments. I need it delivered as soon as possible.';

const LOCAL_BRIEF_KEY = 'briefready-round2-saved-brief';

interface ConfirmedReq {
  id: string;
  code: string;
  title: string;
  statement: string;
  evidenceQuote: string;
  verified: boolean;
}

interface UnclearItem {
  id: string;
  code: string;
  title: string;
  statement: string;
  evidenceQuote: string;
  reason: string;
}

interface MissingItem {
  id: string;
  code: string;
  title: string;
  reason: string;
}

interface DeliverableItem {
  id: string;
  text: string;
  done: boolean;
}

interface QuestionItem {
  id: string;
  code: string;
  question: string;
  priority: string;
  whyItMatters: string;
}

interface AssumptionItem {
  id: string;
  text: string;
}

interface DraftBrief {
  projectName: string;
  detectedDomains: string[];
  originalRequest: string;
  overview: string;
  confirmedRequirements: ConfirmedReq[];
  unclearWording: UnclearItem[];
  missingDecisions: MissingItem[];
  deliverables: DeliverableItem[];
  clarificationQuestions: QuestionItem[];
  assumptions: AssumptionItem[];
  mode: string;
  honestNotice: string;
  injectionWarnings: string[];
  generatedAt: string;
}

function buildCompleteMarkdown(brief: DraftBrief): string {
  return [
    `# ${brief.projectName} — Draft Project Brief`,
    `> Status: **DRAFT** (Human review required) · Engine: ${brief.mode === 'live_gemini' ? 'Live Gemini' : 'Local Rule-Based Fallback'}`,
    '',
    `## Project Overview`,
    brief.overview,
    '',
    `## Confirmed Requirements (${brief.confirmedRequirements.length})`,
    brief.confirmedRequirements.length
      ? brief.confirmedRequirements
          .map(
            (r) =>
              `- **${r.code} — ${r.title}**: ${r.statement}${
                r.evidenceQuote ? `\n  - Evidence quote: "${r.evidenceQuote}"` : ''
              }`
          )
          .join('\n')
      : '_None confirmed yet._',
    '',
    `## Unclear Wording — Needs Clarification (${brief.unclearWording.length})`,
    brief.unclearWording.length
      ? brief.unclearWording
          .map((u) => `- **${u.code} — ${u.title}**: ${u.statement}${u.evidenceQuote ? ` ("${u.evidenceQuote}")` : ''}`)
          .join('\n')
      : '_None flagged._',
    '',
    `## Missing Decisions — NOT Requirements (${brief.missingDecisions.length})`,
    brief.missingDecisions.length
      ? brief.missingDecisions.map((m) => `- **${m.code} — ${m.title}**: ${m.reason}`).join('\n')
      : '_None flagged._',
    '',
    `## Deliverables Checklist (${brief.deliverables.length})`,
    brief.deliverables.map((d) => `- [${d.done ? 'x' : ' '}] ${d.text}`).join('\n'),
    '',
    `## Questions for the Client (${brief.clarificationQuestions.length})`,
    brief.clarificationQuestions.map((q, i) => `${i + 1}. ${q.question}`).join('\n'),
    '',
    `## Assumptions (To Be Verified)`,
    brief.assumptions.map((a) => `- ${a.text}`).join('\n'),
    '',
    `## Original Client Request (Verbatim)`,
    `> ${brief.originalRequest.replace(/\n/g, '\n> ')}`,
  ].join('\n');
}

export function BriefAnalyzerView() {
  const { showToast } = useApp();
  const [projectName, setProjectName] = useState('');
  const [requestText, setRequestText] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [brief, setBrief] = useState<DraftBrief | null>(null);
  const [lastSavedAt, setLastSavedAt] = useState<string | null>(null);
  const [newDeliverable, setNewDeliverable] = useState('');
  const [newQuestion, setNewQuestion] = useState('');
  const [newReqTitle, setNewReqTitle] = useState('');
  const [newAssumption, setNewAssumption] = useState('');

  // Restore last saved brief from SQLite (or localStorage fallback) on load
  useEffect(() => {
    let active = true;
    fetch('/api/brief/saved')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active) return;
        if (data?.brief) {
          setBrief(data.brief);
          setRequestText(data.brief.originalRequest || '');
          setProjectName(data.brief.projectName || '');
          setLastSavedAt(data.updatedAt || null);
          return;
        }
        try {
          const cached = localStorage.getItem(LOCAL_BRIEF_KEY);
          if (cached) {
            const parsed = JSON.parse(cached) as DraftBrief;
            setBrief(parsed);
            setRequestText(parsed.originalRequest || '');
            setProjectName(parsed.projectName || '');
          }
        } catch {
          // ignore
        }
      })
      .catch(() => {
        // ignore offline
      });
    return () => {
      active = false;
    };
  }, []);

  const copyText = async (text: string, label: string) => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        showToast(`Copied ${label} to clipboard.`, 'confirmed');
        return;
      }
      // Fallback for non-HTTPS / restricted clipboard contexts
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      if (!ok) throw new Error('Copy command failed');
      showToast(`Copied ${label} to clipboard.`, 'confirmed');
    } catch {
      showToast(`Could not copy ${label} automatically — please select and press Ctrl+C.`, 'destructive');
    }
  };

  const handleAnalyze = async (overrideText?: string) => {
    const textToAnalyze = (overrideText ?? requestText).trim();
    setError(null);
    if (!textToAnalyze) {
      setError('Please paste a client project request before clicking Analyze Request.');
      return;
    }
    setAnalyzing(true);
    try {
      const res = await fetch('/api/brief/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          text: textToAnalyze,
          projectName: projectName.trim() || 'Client Project Draft Brief',
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || data.error || 'Analysis failed. Your text is saved.');
      }
      setBrief(data as DraftBrief);
      showToast('Draft Project Brief generated — review, edit, save, and copy below.', 'confirmed');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to analyze request right now.');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSave = async () => {
    if (!brief) return;
    setSaving(true);
    try {
      localStorage.setItem(LOCAL_BRIEF_KEY, JSON.stringify(brief));
      const res = await fetch('/api/brief/saved', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ brief }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Server save failed.');
      setLastSavedAt(data.updatedAt || new Date().toISOString());
      showToast('Draft Brief saved persistently.', 'confirmed');
    } catch {
      showToast('Saved locally (server unreachable).', 'unclear');
    } finally {
      setSaving(false);
    }
  };

  return (
    <WorkspaceShell
      headerTitle="Brief Analyzer"
      headerBadge="Round 2 Core Workflow"
      headerActions={
        brief ? (
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={saving}
              onClick={handleSave}
              className="h-8 inline-flex items-center gap-1.5 rounded-lg border border-outline bg-surface px-3 text-[12px] font-medium text-on-surface hover:bg-surface-subtle"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{saving ? 'Saving...' : 'Save Brief'}</span>
            </button>
            <button
              type="button"
              onClick={() => copyText(buildCompleteMarkdown(brief), 'complete brief')}
              className="h-8 inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 text-[12px] font-semibold text-on-primary hover:bg-primary-hover"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>Copy Complete Brief</span>
            </button>
          </div>
        ) : undefined
      }
    >
      <div className="space-y-5 max-w-6xl mx-auto">
        {/* Step A: Prominent Client Request Input */}
        <section className="rounded-xl studio-card p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1 max-w-2xl">
              <h1 className="font-headline text-[22px] sm:text-[26px] font-bold tracking-tight text-on-surface">
                Turn a vague client request into a clear draft brief
              </h1>
              <p className="text-[14px] text-on-surface-secondary">
                Paste any unstructured client message below. BriefReady separates{' '}
                <strong className="text-on-surface">Confirmed Requirements</strong> (with verbatim quotes),{' '}
                <strong className="text-on-surface">Unclear Wording</strong>, and{' '}
                <strong className="text-on-surface">Missing Decisions</strong> — ready to edit and copy.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  setProjectName('Clothing E-Commerce Website');
                  setRequestText(SAMPLE_REQUEST);
                  setError(null);
                  showToast('Sample request inserted! Click Analyze Request.', 'primary');
                }}
                className="h-9 inline-flex items-center gap-1.5 rounded-lg border border-primary/30 bg-primary-container px-3.5 text-[13px] font-medium text-on-primary-container hover:opacity-90"
              >
                <FileText className="w-4 h-4" />
                <span>Insert Sample Request</span>
              </button>
              {brief && (
                <button
                  type="button"
                  onClick={() => {
                    setBrief(null);
                    setProjectName('');
                    setRequestText('');
                    setError(null);
                    setLastSavedAt(null);
                    try {
                      localStorage.removeItem(LOCAL_BRIEF_KEY);
                    } catch {
                      // ignore
                    }
                    showToast('Ready for a new client request.', 'primary');
                  }}
                  className="h-9 inline-flex items-center rounded-lg border border-outline bg-surface px-3 text-[13px] font-medium text-on-surface-secondary hover:bg-surface-subtle hover:text-on-surface"
                >
                  Clear / New
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="block sm:col-span-2 space-y-1">
              <span className="text-[12px] font-medium text-on-surface">Project title (optional)</span>
              <input
                type="text"
                value={projectName}
                onChange={(e) => setProjectName(e.target.value)}
                placeholder="e.g., Clothing E-Commerce Website"
                className="w-full h-10 rounded-lg border border-outline bg-background px-3 text-[14px] text-on-surface"
              />
            </label>
            <div className="flex items-end">
              <button
                type="button"
                disabled={analyzing}
                onClick={() => handleAnalyze()}
                className="w-full h-10 rounded-lg bg-primary text-on-primary text-[14px] font-semibold inline-flex items-center justify-center gap-2 hover:bg-primary-hover disabled:opacity-60"
              >
                {analyzing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                <span>{analyzing ? 'Analyzing...' : 'Analyze Request'}</span>
              </button>
            </div>
          </div>

          <label className="block space-y-1">
            <span className="text-[12px] font-medium text-on-surface">Client project request *</span>
            <textarea
              rows={5}
              value={requestText}
              onChange={(e) => setRequestText(e.target.value)}
              placeholder='Paste an email, WhatsApp message, or meeting note here… e.g., "I need an e-commerce website for my clothing business..."'
              className="w-full rounded-lg border border-outline bg-background p-3.5 text-[14px] text-on-surface leading-relaxed"
            />
          </label>

          {error && (
            <div role="alert" className="rounded-lg border border-destructive/30 bg-destructive-container px-4 py-2.5 text-[13px] text-on-destructive-container">
              {error}
            </div>
          )}
        </section>

        {/* Step B–E: Editable Structured Draft Brief */}
        {brief && (
          <div className="space-y-5">
            {/* Honest AI Status Banner */}
            <div className="rounded-xl border border-primary/25 bg-primary-container/40 px-4 py-3 text-[13px] flex flex-wrap items-center justify-between gap-2">
              <div>
                <strong>{brief.mode === 'live_gemini' ? 'Live Gemini Analysis' : 'Local Rule-Based Fallback'}:</strong>{' '}
                {brief.honestNotice}
              </div>
              {lastSavedAt && (
                <span className="text-[11px] text-on-surface-secondary">
                  Last saved: {new Date(lastSavedAt).toLocaleTimeString()}
                </span>
              )}
            </div>

            {/* Project Overview + Original Request */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <section className="rounded-xl studio-card p-5 space-y-2">
                <label className="block text-[14px] font-semibold text-on-surface">Project Overview (Editable)</label>
                <textarea
                  rows={4}
                  value={brief.overview}
                  onChange={(e) => setBrief({ ...brief, overview: e.target.value })}
                  className="w-full rounded-lg border border-outline bg-background p-3 text-[13px] text-on-surface leading-relaxed"
                />
              </section>

              <section className="rounded-xl studio-card p-5 space-y-2">
                <h2 className="text-[14px] font-semibold text-on-surface flex items-center gap-1.5">
                  <Quote className="w-4 h-4 text-primary" /> Original Client Request (Verbatim)
                </h2>
                <p className="rounded-lg border border-outline bg-surface-subtle p-3 text-[13px] text-on-surface-secondary whitespace-pre-wrap leading-relaxed">
                  {brief.originalRequest}
                </p>
              </section>
            </div>

            {/* Confirmed Requirements */}
            <section className="rounded-xl studio-card p-5 space-y-3 border-l-4 border-l-confirmed">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-headline text-[16px] font-semibold text-on-confirmed-container flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4" />
                    Confirmed Requirements ({brief.confirmedRequirements.length})
                  </h2>
                  <p className="text-[12px] text-on-surface-secondary">
                    Explicitly stated by the client with verified verbatim quotes.
                  </p>
                </div>
              </div>

              <div className="space-y-2.5">
                {brief.confirmedRequirements.map((req) => (
                  <div key={req.id} className="rounded-lg border border-outline bg-surface-subtle p-3.5 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <span className="font-mono text-[11px] font-semibold text-on-confirmed-container">{req.code}</span>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => copyText(`${req.code}: ${req.statement}${req.evidenceQuote ? ` (Quote: "${req.evidenceQuote}")` : ''}`, req.code)}
                          className="h-7 px-2 rounded border border-outline bg-surface text-[11px] text-on-surface inline-flex items-center gap-1 hover:bg-background"
                        >
                          <Copy className="w-3 h-3" /> Copy
                        </button>
                        <button
                          type="button"
                          aria-label={`Remove ${req.code}`}
                          onClick={() => setBrief({ ...brief, confirmedRequirements: brief.confirmedRequirements.filter((x) => x.id !== req.id) })}
                          className="h-7 w-7 rounded flex items-center justify-center text-on-surface-muted hover:text-destructive"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                    <input
                      type="text"
                      value={req.statement}
                      onChange={(e) =>
                        setBrief({
                          ...brief,
                          confirmedRequirements: brief.confirmedRequirements.map((x) =>
                            x.id === req.id ? { ...x, statement: e.target.value, title: e.target.value.slice(0, 62) } : x
                          ),
                        })
                      }
                      className="w-full h-9 rounded-md border border-outline bg-background px-2.5 text-[13px] text-on-surface"
                    />
                    {req.evidenceQuote && (
                      <div className="text-[12px] text-on-surface-secondary italic">
                        Evidence quote: “{req.evidenceQuote}”
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div className="flex gap-2 pt-1">
                <input
                  type="text"
                  value={newReqTitle}
                  onChange={(e) => setNewReqTitle(e.target.value)}
                  placeholder="Add a confirmed requirement manually…"
                  className="flex-1 h-9 rounded-lg border border-outline bg-background px-3 text-[13px] text-on-surface"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!newReqTitle.trim()) return;
                    const txt = newReqTitle.trim();
                    setBrief({
                      ...brief,
                      confirmedRequirements: [
                        ...brief.confirmedRequirements,
                        {
                          id: `cfm-${Date.now()}`,
                          code: `REQ-${String(brief.confirmedRequirements.length + 1).padStart(2, '0')}`,
                          title: txt.slice(0, 62),
                          statement: txt,
                          evidenceQuote: 'Added manually by reviewer',
                          verified: false,
                        },
                      ],
                    });
                    setNewReqTitle('');
                  }}
                  className="h-9 inline-flex items-center gap-1 rounded-lg border border-outline-strong bg-surface px-3 text-[12px] font-medium text-on-surface hover:bg-surface-subtle"
                >
                  <Plus className="w-3.5 h-3.5" /> Add
                </button>
              </div>
            </section>

            {/* Unclear Wording & Missing Decisions */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <section className="rounded-xl studio-card p-5 space-y-3 border-l-4 border-l-unclear">
                <div>
                  <h2 className="font-headline text-[16px] font-semibold text-on-unclear-container flex items-center gap-2">
                    <AlertCircle className="w-4 h-4" />
                    Unclear Wording ({brief.unclearWording.length})
                  </h2>
                  <p className="text-[12px] text-on-surface-secondary">
                    Mentioned, but vague or incomplete (e.g., “fast”, “modern”, “ASAP”).
                  </p>
                </div>
                {brief.unclearWording.map((u) => (
                  <div key={u.id} className="rounded-lg border border-outline bg-surface-subtle p-3 space-y-1.5 text-[13px]">
                    <div className="flex justify-between gap-2">
                      <span className="font-mono text-[11px] font-semibold text-on-unclear-container">{u.code}</span>
                      <button
                        type="button"
                        aria-label={`Remove ${u.code}`}
                        onClick={() => setBrief({ ...brief, unclearWording: brief.unclearWording.filter((x) => x.id !== u.id) })}
                        className="text-on-surface-muted hover:text-destructive"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <input
                      type="text"
                      value={u.statement}
                      onChange={(e) =>
                        setBrief({
                          ...brief,
                          unclearWording: brief.unclearWording.map((x) => (x.id === u.id ? { ...x, statement: e.target.value } : x)),
                        })
                      }
                      className="w-full h-8 rounded border border-outline bg-background px-2 text-[13px] text-on-surface"
                    />
                    {u.evidenceQuote && <div className="text-[11px] text-on-surface-muted italic">Quote: “{u.evidenceQuote}”</div>}
                  </div>
                ))}
              </section>

              <section className="rounded-xl studio-card p-5 space-y-3 border-l-4 border-l-missing">
                <div>
                  <h2 className="font-headline text-[16px] font-semibold text-on-missing-container flex items-center gap-2">
                    <HelpCircle className="w-4 h-4" />
                    Missing Decisions — Not Requirements ({brief.missingDecisions.length})
                  </h2>
                  <p className="text-[12px] text-on-surface-secondary">
                    Important choices not stated yet. Never assumed to be confirmed requirements.
                  </p>
                </div>
                {brief.missingDecisions.map((m) => (
                  <div key={m.id} className="rounded-lg border border-outline bg-surface-subtle p-3 space-y-1 text-[13px]">
                    <div className="flex justify-between gap-2">
                      <span className="font-semibold text-on-surface">
                        <span className="font-mono text-[11px] text-on-surface-muted mr-1.5">{m.code}</span>
                        {m.title}
                      </span>
                      <button
                        type="button"
                        aria-label={`Remove ${m.code}`}
                        onClick={() => setBrief({ ...brief, missingDecisions: brief.missingDecisions.filter((x) => x.id !== m.id) })}
                        className="text-on-surface-muted hover:text-destructive"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="text-[12px] text-on-surface-secondary">{m.reason}</p>
                  </div>
                ))}
              </section>
            </div>

            {/* Deliverables Checklist & Client Questions */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <section className="rounded-xl studio-card p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-headline text-[16px] font-semibold text-on-surface">
                    Deliverables Checklist ({brief.deliverables.length})
                  </h2>
                  <button
                    type="button"
                    onClick={() =>
                      copyText(
                        brief.deliverables.map((d) => `- [${d.done ? 'x' : ' '}] ${d.text}`).join('\n'),
                        'deliverables checklist'
                      )
                    }
                    className="h-7 px-2.5 rounded border border-outline bg-surface text-[11px] font-medium text-on-surface inline-flex items-center gap-1 hover:bg-surface-subtle"
                  >
                    <Copy className="w-3 h-3" /> Copy Deliverables
                  </button>
                </div>
                <div className="space-y-2">
                  {brief.deliverables.map((d) => (
                    <div key={d.id} className="flex items-center gap-2 rounded-lg border border-outline bg-surface-subtle px-3 py-2">
                      <input
                        type="checkbox"
                        checked={d.done}
                        onChange={(e) =>
                          setBrief({
                            ...brief,
                            deliverables: brief.deliverables.map((x) => (x.id === d.id ? { ...x, done: e.target.checked } : x)),
                          })
                        }
                        className="h-4 w-4 accent-primary shrink-0"
                      />
                      <input
                        type="text"
                        value={d.text}
                        onChange={(e) =>
                          setBrief({
                            ...brief,
                            deliverables: brief.deliverables.map((x) => (x.id === d.id ? { ...x, text: e.target.value } : x)),
                          })
                        }
                        className={`flex-1 bg-transparent text-[13px] text-on-surface ${d.done ? 'line-through opacity-60' : ''}`}
                      />
                      <button
                        type="button"
                        aria-label="Remove deliverable"
                        onClick={() => setBrief({ ...brief, deliverables: brief.deliverables.filter((x) => x.id !== d.id) })}
                        className="text-on-surface-muted hover:text-destructive"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newDeliverable}
                    onChange={(e) => setNewDeliverable(e.target.value)}
                    placeholder="Add deliverable…"
                    className="flex-1 h-9 rounded-lg border border-outline bg-background px-3 text-[13px] text-on-surface"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newDeliverable.trim()) return;
                      setBrief({
                        ...brief,
                        deliverables: [...brief.deliverables, { id: `del-${Date.now()}`, text: newDeliverable.trim(), done: false }],
                      });
                      setNewDeliverable('');
                    }}
                    className="h-9 rounded-lg border border-outline-strong px-3 text-[12px] font-medium text-on-surface"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </section>

              <section className="rounded-xl studio-card p-5 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-headline text-[16px] font-semibold text-on-surface">
                    Client Clarification Questions ({brief.clarificationQuestions.length})
                  </h2>
                  <button
                    type="button"
                    onClick={() =>
                      copyText(
                        brief.clarificationQuestions.map((q, i) => `${i + 1}. ${q.question}`).join('\n'),
                        'client questions'
                      )
                    }
                    className="h-7 px-2.5 rounded border border-outline bg-surface text-[11px] font-medium text-on-surface inline-flex items-center gap-1 hover:bg-surface-subtle"
                  >
                    <Copy className="w-3 h-3" /> Copy Questions
                  </button>
                </div>
                <div className="space-y-2">
                  {brief.clarificationQuestions.map((q) => (
                    <div key={q.id} className="rounded-lg border border-outline bg-surface-subtle p-2.5 space-y-1">
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={q.question}
                          onChange={(e) =>
                            setBrief({
                              ...brief,
                              clarificationQuestions: brief.clarificationQuestions.map((x) =>
                                x.id === q.id ? { ...x, question: e.target.value } : x
                              ),
                            })
                          }
                          className="flex-1 bg-transparent text-[13px] font-medium text-on-surface"
                        />
                        <button
                          type="button"
                          aria-label="Remove question"
                          onClick={() =>
                            setBrief({
                              ...brief,
                              clarificationQuestions: brief.clarificationQuestions.filter((x) => x.id !== q.id),
                            })
                          }
                          className="text-on-surface-muted hover:text-destructive"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="text-[11px] text-on-surface-muted">{q.whyItMatters}</div>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newQuestion}
                    onChange={(e) => setNewQuestion(e.target.value)}
                    placeholder="Add clarification question…"
                    className="flex-1 h-9 rounded-lg border border-outline bg-background px-3 text-[13px] text-on-surface"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!newQuestion.trim()) return;
                      setBrief({
                        ...brief,
                        clarificationQuestions: [
                          ...brief.clarificationQuestions,
                          {
                            id: `q-${Date.now()}`,
                            code: `Q-${String(brief.clarificationQuestions.length + 1).padStart(2, '0')}`,
                            question: newQuestion.trim(),
                            priority: 'important',
                            whyItMatters: 'Added by reviewer.',
                          },
                        ],
                      });
                      setNewQuestion('');
                    }}
                    className="h-9 rounded-lg border border-outline-strong px-3 text-[12px] font-medium text-on-surface"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </section>
            </div>

            {/* Assumptions */}
            <section className="rounded-xl studio-card p-5 space-y-3">
              <h2 className="font-headline text-[15px] font-semibold text-on-surface">
                Assumptions (Clearly Labelled — To Be Verified)
              </h2>
              <div className="space-y-2">
                {brief.assumptions.map((a) => (
                  <div key={a.id} className="flex items-center gap-2 rounded-lg border border-outline bg-surface-subtle px-3 py-2">
                    <input
                      type="text"
                      value={a.text}
                      onChange={(e) =>
                        setBrief({
                          ...brief,
                          assumptions: brief.assumptions.map((x) => (x.id === a.id ? { ...x, text: e.target.value } : x)),
                        })
                      }
                      className="flex-1 bg-transparent text-[13px] text-on-surface"
                    />
                    <button
                      type="button"
                      aria-label="Remove assumption"
                      onClick={() => setBrief({ ...brief, assumptions: brief.assumptions.filter((x) => x.id !== a.id) })}
                      className="text-on-surface-muted hover:text-destructive"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newAssumption}
                  onChange={(e) => setNewAssumption(e.target.value)}
                  placeholder="Add an assumption to verify later…"
                  className="flex-1 h-9 rounded-lg border border-outline bg-background px-3 text-[13px] text-on-surface"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!newAssumption.trim()) return;
                    setBrief({
                      ...brief,
                      assumptions: [...brief.assumptions, { id: `asm-${Date.now()}`, text: newAssumption.trim() }],
                    });
                    setNewAssumption('');
                  }}
                  className="h-9 rounded-lg border border-outline-strong px-3 text-[12px] font-medium text-on-surface"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </section>
          </div>
        )}
      </div>
    </WorkspaceShell>
  );
}
