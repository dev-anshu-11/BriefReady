import { useMemo, useState, type KeyboardEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Brain,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  CircleCheck,
  ClipboardCheck,
  Eye,
  FileEdit,
  FileText,
  FolderOpen,
  Gavel,
  GitCompare,
  HelpCircle,
  Inbox,
  LayoutGrid,
  List,
  Loader2,
  MessageSquare,
  MoreHorizontal,
  Paperclip,
  Plus,
  PlusCircle,
  Search,
  ShieldAlert,
  Sparkles,
  TrendingUp,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  EMPTY_STATE_CLARITY,
  HERO_WORKSPACE_BANNER,
  INTAKE_ILLUSTRATION,
  INTELLIGENCE_ILLUSTRATION,
  THUMB_FIELDOPS,
  THUMB_MERIDIAN,
  THUMB_VELOCE,
} from '../data/seedData';
import type { ActiveView } from '../types';
import { SafeIllustration } from './StudioArt';
import { WorkspaceShell } from './WorkspaceShell';

const EASE_OUT = [0.16, 1, 0.3, 1] as const;

type ProjectStatusKey = 'clarification' | 'approved' | 'draft' | 'diff';
type ReqSeriesKey = 'all' | 'confirmed' | 'unclear' | 'missing';

interface RichProjectRow {
  id: string;
  name: string;
  client: string;
  category: 'Web App' | 'API & Backend' | 'Cloud & DevOps' | 'E-commerce' | 'AI / ML';
  updatedText: string;
  subtitleMeta: string;
  subtitleWarn?: boolean;
  readiness: number;
  confirmedCount: number;
  unclearCount: number;
  missingCount: number;
  statusKey: ProjectStatusKey;
  filterGroup: 'clarification' | 'approved';
  statusLabel: string;
  ctaLabel: string;
  ctaView: ActiveView;
  detailCol1Label: string;
  detailCol1Value: string;
  detailCol2Label: string;
  detailCol2Value: string;
  thumb: string;
}

const RICH_PROJECTS: RichProjectRow[] = [
  {
    id: 'proj-fieldops',
    name: 'FieldOps Dispatch Portal',
    client: 'Ridgeway Logistics',
    category: 'Web App',
    updatedText: 'Updated 2h ago',
    subtitleMeta: '4 pending decisions',
    subtitleWarn: true,
    readiness: 64,
    confirmedCount: 14,
    unclearCount: 5,
    missingCount: 3,
    statusKey: 'clarification',
    filterGroup: 'clarification',
    statusLabel: '4 Pending',
    ctaLabel: 'Open Analysis',
    ctaView: 'inbox',
    detailCol1Label: 'Client Stakeholder',
    detailCol1Value: 'Sarah Jenkins (VP Operations)',
    detailCol2Label: 'Top Blocking Decisions',
    detailCol2Value: 'CLR-101 (SSO Provider) · CLR-102 (Offline POD)',
    thumb: THUMB_FIELDOPS,
  },
  {
    id: 'proj-meridian',
    name: 'Meridian Billing API',
    client: 'Meridian Health',
    category: 'API & Backend',
    updatedText: 'Updated 2d ago',
    subtitleMeta: '0 pending',
    readiness: 100,
    confirmedCount: 18,
    unclearCount: 0,
    missingCount: 0,
    statusKey: 'approved',
    filterGroup: 'approved',
    statusLabel: 'Approved',
    ctaLabel: 'View Handoff',
    ctaView: 'reports',
    detailCol1Label: 'Baseline Status',
    detailCol1Value: 'v2.1 Locked · HIPAA Lockbox Enabled',
    detailCol2Label: 'Engineering Readiness',
    detailCol2Value: '18/18 requirements confirmed · 12 tickets ready',
    thumb: THUMB_MERIDIAN,
  },
  {
    id: 'proj-kestrel',
    name: 'Kestrel Telemetry Agent',
    client: 'Kestrel Labs',
    category: 'Cloud & DevOps',
    updatedText: 'Updated 6d ago',
    subtitleMeta: '2 pending decisions',
    readiness: 58,
    confirmedCount: 7,
    unclearCount: 3,
    missingCount: 2,
    statusKey: 'draft',
    filterGroup: 'clarification',
    statusLabel: 'Draft Brief',
    ctaLabel: 'Edit Brief',
    ctaView: 'projects',
    detailCol1Label: 'Last AI Activity',
    detailCol1Value: 'Retention window question CLR-104 awaiting reply',
    detailCol2Label: 'Missing Decisions',
    detailCol2Value: 'Log retention SLA · Dead-letter queue policy',
    thumb: INTAKE_ILLUSTRATION,
  },
  {
    id: 'proj-veloce',
    name: 'Veloce Storefront Checkout',
    client: 'Veloce Retail',
    category: 'E-commerce',
    updatedText: 'Updated 9d ago',
    subtitleMeta: '2 scope diffs',
    readiness: 82,
    confirmedCount: 9,
    unclearCount: 2,
    missingCount: 0,
    statusKey: 'diff',
    filterGroup: 'clarification',
    statusLabel: 'Scope Diff',
    ctaLabel: 'Review Diff',
    ctaView: 'dependencies',
    detailCol1Label: 'Scope Drift Alert',
    detailCol1Value: '+2 endpoints added after v1.4 baseline',
    detailCol2Label: 'Impact Estimate',
    detailCol2Value: '+3.5 dev days (Apple Pay + Loyalty Webhook)',
    thumb: THUMB_VELOCE,
  },
  {
    id: 'proj-helios',
    name: 'Helios Support Triage Copilot',
    client: 'Helios SaaS',
    category: 'AI / ML',
    updatedText: 'Updated 12d ago',
    subtitleMeta: '0 pending',
    readiness: 94,
    confirmedCount: 16,
    unclearCount: 1,
    missingCount: 0,
    statusKey: 'approved',
    filterGroup: 'approved',
    statusLabel: 'Approved',
    ctaLabel: 'View Handoff',
    ctaView: 'portal',
    detailCol1Label: 'Model & Guardrails',
    detailCol1Value: 'RAG over Zendesk KB · PII redaction confirmed',
    detailCol2Label: 'Remaining Note',
    detailCol2Value: '1 optional latency benchmark deferred to Sprint 2',
    thumb: INTELLIGENCE_ILLUSTRATION,
  },
];

const ACTIVITY_WEEKS = [
  { label: 'W1', hits: 4, diffs: 1 },
  { label: 'W2', hits: 6, diffs: 2 },
  { label: 'W3', hits: 8, diffs: 1 },
  { label: 'W4', hits: 7, diffs: 3 },
  { label: 'W5', hits: 10, diffs: 2 },
  { label: 'W6', hits: 12, diffs: 2 },
] as const;

const READINESS_BARS = [
  { name: 'Meridian API', value: 100, colorCls: 'bg-confirmed' },
  { name: 'Helios Copilot', value: 94, colorCls: 'bg-confirmed' },
  { name: 'Veloce Checkout', value: 82, colorCls: 'bg-primary' },
  { name: 'FieldOps Portal', value: 64, colorCls: 'bg-unclear' },
  { name: 'Kestrel Agent', value: 58, colorCls: 'bg-missing' },
] as const;

const CATEGORY_TILES = [
  { label: 'Web Apps', value: 'Web App', count: 2, pct: '33%', swatch: 'bg-primary' },
  { label: 'APIs', value: 'API & Backend', count: 1, pct: '17%', swatch: 'bg-confirmed' },
  { label: 'Cloud', value: 'Cloud & DevOps', count: 1, pct: '17%', swatch: 'bg-unclear' },
  { label: 'Commerce', value: 'E-commerce', count: 1, pct: '17%', swatch: 'bg-on-surface-secondary' },
  { label: 'AI / ML', value: 'AI / ML', count: 1, pct: '16%', swatch: 'bg-destructive' },
] as const;

const STATUS_BADGE_MAP: Record<ProjectStatusKey, { cls: string; Icon: typeof HelpCircle }> = {
  clarification: { cls: 'bg-unclear-container text-on-unclear-container', Icon: HelpCircle },
  approved: { cls: 'bg-confirmed-container text-on-confirmed-container', Icon: CircleCheck },
  draft: { cls: 'bg-missing-container text-on-missing-container', Icon: FileEdit },
  diff: { cls: 'bg-destructive-container text-on-destructive-container', Icon: GitCompare },
};

export function OverviewView() {
  const {
    state,
    setActiveProjectId,
    setActiveView,
    runAiAnalysis,
    showToast,
  } = useApp();

  const [timeframe, setTimeframe] = useState('Last 30 days');
  const [showEmptyState, setShowEmptyState] = useState(false);

  // AI Command Center
  const [commandInput, setCommandInput] = useState('');
  const [attachedFile, setAttachedFile] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiResult, setAiResult] = useState<{
    title: string;
    summary: string;
  } | null>(null);

  // Active Projects filters & layout
  const [viewMode, setViewMode] = useState<'list' | 'card'>('list');
  const [projectSearch, setProjectSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'clarification' | 'approved'>('all');
  const [expandedRowId, setExpandedRowId] = useState<string | null>(null);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  // Analytics & Right Rail
  const [reqSeries, setReqSeries] = useState<ReqSeriesKey>('all');
  const [chartReadout, setChartReadout] = useState('6-wk total: 47 memory hits · 11 scope diffs');
  const [insightsOpen, setInsightsOpen] = useState(true);
  const [confirmSnoozeOpen, setConfirmSnoozeOpen] = useState(false);

  const pendingInboxCount = state.inbox.filter(
    (i) => i.state !== 'approved' && i.state !== 'rejected'
  ).length;
  const openClrCount = state.clarifications.filter((c) => c.status !== 'resolved').length;
  const blockingClrCount = state.clarifications.filter((c) => c.status === 'blocking').length;
  const firstName = state.userName.split(' ')[0] || 'Aarav';

  const filteredProjects = useMemo(() => {
    const q = projectSearch.trim().toLowerCase();
    return RICH_PROJECTS.filter((p) => {
      if (statusFilter !== 'all' && p.filterGroup !== statusFilter) return false;
      if (categoryFilter !== 'all' && p.category !== categoryFilter) return false;
      if (q && !`${p.name} ${p.client} ${p.category}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [projectSearch, categoryFilter, statusFilter]);

  const handleAnalyse = async () => {
    const text = commandInput.trim();
    if (!text) {
      showToast('Paste a client email or describe a project to analyse.', 'unclear');
      return;
    }
    setAiError(null);
    setAiResult(null);
    setAiLoading(true);
    try {
      const result = await runAiAnalysis(
        attachedFile ? `${text}\n\n[Attached: ridgeway-dispatch-rfp-v2.pdf]` : text
      );
      const confirmed = result.signals.filter((s) => s.status === 'confirmed').length;
      const unclear = result.signals.filter((s) => s.status === 'unclear').length;
      const scopeChanges = result.signals.filter((s) => s.status === 'scope_change').length;
      setAiResult({
        title: `Analysis Ready · ${confirmed} Confirmed, ${unclear} Unclear, ${scopeChanges} Scope Delta${scopeChanges === 1 ? '' : 's'}`,
        summary: result.summary,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to complete AI analysis.';
      setAiError(msg);
      showToast(msg, 'destructive');
    } finally {
      setAiLoading(false);
    }
  };

  const handleCommandKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') {
      e.preventDefault();
      void handleAnalyse();
    }
  };

  const handlePreset = (promptText: string) => {
    setCommandInput(promptText);
    setAiError(null);
    setAiResult(null);
  };

  const openProjectTarget = (projId: string, targetView: ActiveView) => {
    if (state.projects.some((p) => p.id === projId)) {
      setActiveProjectId(projId);
    }
    setActiveView(targetView);
  };

  const reqOpacity = (key: Exclude<ReqSeriesKey, 'all'>) =>
    reqSeries === 'all' || reqSeries === key ? 1 : 0.25;

  return (
    <WorkspaceShell
      headerTitle={state.workspaceName}
      headerBadge={`${state.projects.length} Active Briefs`}
    >
      {/* Editorial Illustrated Hero Studio Banner */}
      <motion.section
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.28, ease: EASE_OUT }}
        className="relative overflow-hidden rounded-xl border border-outline hero-drafting-card shadow-card grid grid-cols-1 lg:grid-cols-12 items-stretch"
      >
        <div className="absolute inset-x-0 top-0 h-[2px] accent-top-bar-primary opacity-85" aria-hidden="true" />
        <div className="lg:col-span-7 xl:col-span-8 p-5 lg:px-7 lg:py-6 flex flex-col justify-center gap-3">
          <div className="text-[12px] font-medium text-primary tracking-wide">
            {state.workspaceName} · Requirement Intelligence Studio
          </div>
          <h1 className="font-headline text-[26px] lg:text-[32px] font-extrabold tracking-tight text-on-surface leading-[1.12]">
            Workspace Overview
          </h1>
          <p className="text-[14px] text-on-surface-secondary leading-relaxed max-w-2xl">
            Good morning, {firstName}. Review open client decisions, validate incoming scope deltas, and track brief readiness across {state.projects.length} active software engagements.
          </p>
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[12px] text-on-surface-secondary tabular-nums">
            <span>{pendingInboxCount} unreviewed comms</span>
            <span aria-hidden="true" className="text-outline-strong">·</span>
            <span>{openClrCount} pending clarifications</span>
            <span aria-hidden="true" className="text-outline-strong">·</span>
            <span>74% avg readiness</span>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1.5">
            <motion.button
              type="button"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.14 }}
              onClick={() => setActiveView('projects')}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-gradient-to-r from-primary to-accent-indigo px-4 text-[13px] font-medium text-white shadow-sm hover:opacity-95 transition-opacity whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>New Brief</span>
            </motion.button>

            <button
              type="button"
              onClick={() => setShowEmptyState((v) => !v)}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-outline bg-surface px-3.5 text-[12px] font-medium text-on-surface-secondary hover:bg-surface-subtle hover:text-on-surface transition-colors whitespace-nowrap"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>{showEmptyState ? 'Active View' : 'Empty State'}</span>
            </button>

            <select
              aria-label="Timeframe filter"
              value={timeframe}
              onChange={(e) => setTimeframe(e.target.value)}
              className="h-9 rounded-lg border border-outline bg-surface px-3 text-[12px] font-medium text-on-surface focus:border-primary focus:outline-none"
            >
              <option>Last 30 days</option>
              <option>Last 7 days</option>
              <option>Q4 2026</option>
            </select>
          </div>
        </div>

        <div className="lg:col-span-5 xl:col-span-4 relative min-h-[180px] lg:min-h-full border-t lg:border-t-0 lg:border-l border-outline overflow-hidden group">
          <SafeIllustration
            src={HERO_WORKSPACE_BANNER}
            alt="Architectural drafting workspace with floating blueprint layers and connected requirement cards"
            fallbackTitle="BriefReady Studio"
            className="absolute inset-0 w-full h-full"
            imgClassName="group-hover:scale-[1.03]"
          />
          <div
            className="pointer-events-none absolute inset-0 bg-gradient-to-l from-transparent via-transparent to-surface/20"
            aria-hidden="true"
          />
        </div>
      </motion.section>

      <AnimatePresence mode="wait">
        {!showEmptyState ? (
          <motion.div
            key="active-overview"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18, ease: EASE_OUT }}
            className="flex flex-col gap-5"
          >
            {/* Personalized Priority Intelligence Strip */}
            <section aria-label="Workspace priority signals" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {[
                {
                  label: `Welcome back, ${firstName} · Reqs Awaiting Approval`,
                  value: '7 Requirements',
                  valCls: 'text-on-surface',
                  iconBg: 'bg-unclear-container text-on-unclear-container',
                  Icon: ClipboardCheck,
                  target: 'projects' as const,
                },
                {
                  label: 'Unreviewed Comms',
                  value: `${pendingInboxCount} Updates`,
                  valCls: 'text-on-surface',
                  iconBg: 'bg-primary-container text-on-primary-container',
                  Icon: Inbox,
                  target: 'inbox' as const,
                },
                {
                  label: 'Open Project Risks',
                  value: '2 High · 4 Med',
                  valCls: 'text-destructive',
                  iconBg: 'bg-destructive-container text-on-destructive-container',
                  Icon: ShieldAlert,
                  target: 'dependencies' as const,
                },
                {
                  label: 'Upcoming Decision Deadlines',
                  value: `${Math.max(3, blockingClrCount)} Due This Week`,
                  valCls: 'text-unclear',
                  iconBg: 'bg-unclear-container text-on-unclear-container',
                  Icon: Gavel,
                  target: 'clarifications' as const,
                },
              ].map((tile, idx) => (
                <motion.button
                  key={tile.label}
                  type="button"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2, delay: idx * 0.035, ease: EASE_OUT }}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={() => setActiveView(tile.target)}
                  className="text-left rounded-xl studio-card p-4 flex items-center justify-between gap-3 hover:border-primary/50 hover:shadow-raised"
                >
                  <div className="min-w-0">
                    <div className="text-[11px] font-medium text-on-surface-secondary truncate">
                      {tile.label}
                    </div>
                    <div className={`text-[19px] font-headline font-bold tracking-tight tabular-nums mt-0.5 ${tile.valCls}`}>
                      {tile.value}
                    </div>
                  </div>
                  <span className={`h-9 w-9 rounded-lg flex items-center justify-center shrink-0 ${tile.iconBg}`}>
                    <tile.Icon className="w-[18px] h-[18px]" />
                  </span>
                </motion.button>
              ))}
            </section>

            {/* 1. AI Command Center */}
            <section
              aria-label="AI Command Center"
              className="rounded-xl ai-command-frame overflow-hidden p-5 lg:p-6 flex flex-col gap-3.5"
            >
              <div className="absolute inset-x-0 top-0 h-[2px] accent-top-bar-primary opacity-80" aria-hidden="true" />
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-gradient-to-br from-primary to-accent-indigo text-white shadow-sm">
                      <Sparkles className="w-4 h-4" />
                    </span>
                    <h2 className="font-headline text-[19px] font-bold tracking-tight text-on-surface">
                      What are we building today?
                    </h2>
                  </div>
                  <p className="text-[13px] text-on-surface-secondary mt-1">
                    Describe a project, analyse a client request, or continue scoping an active engagement.
                  </p>
                </div>
                <span className="text-[12px] font-medium text-on-surface-secondary self-start sm:self-auto shrink-0">
                  Memory context · {state.workspaceName}
                </span>
              </div>

              <div className="rounded-md border border-outline bg-background p-3 focus-within:border-primary focus-within:bg-surface focus-within:ring-2 focus-within:ring-primary/20 transition-all">
                <label htmlFor="overview-ai-command" className="sr-only">
                  Describe a project or paste a client request
                </label>
                <textarea
                  id="overview-ai-command"
                  rows={2}
                  value={commandInput}
                  onChange={(e) => setCommandInput(e.target.value)}
                  onKeyDown={handleCommandKeyDown}
                  placeholder="Paste a client email, describe a new software scope, or ask BriefReady to compare requirements..."
                  className="w-full resize-none border-0 bg-transparent p-0 text-[14px] text-on-surface placeholder:text-on-surface-muted focus:outline-none focus:ring-0"
                />

                {attachedFile && (
                  <div className="mt-2 inline-flex items-center gap-2 rounded border border-outline bg-surface px-2.5 py-1 text-[12px] text-on-surface">
                    <FileText className="w-3.5 h-3.5 text-primary" />
                    <span>ridgeway-dispatch-rfp-v2.pdf (184 KB)</span>
                    <button
                      type="button"
                      onClick={() => setAttachedFile(false)}
                      aria-label="Remove attachment"
                      className="text-on-surface-muted hover:text-destructive"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                <div className="mt-2.5 pt-2.5 border-t border-outline flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setAttachedFile(true)}
                      className="inline-flex items-center gap-1.5 rounded border border-outline bg-surface px-2.5 py-1 text-[12px] font-medium text-on-surface-secondary hover:bg-surface-subtle hover:text-on-surface transition-colors"
                    >
                      <Paperclip className="w-3.5 h-3.5" />
                      <span>Attach</span>
                    </button>
                    <span className="hidden sm:inline text-[12px] text-on-surface-muted">
                      Supports .txt, .md, .pdf, email threads
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <span className="hidden md:inline font-mono text-[11px] text-on-surface-muted">
                      ⌘ + Enter
                    </span>
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.97 }}
                      disabled={aiLoading}
                      onClick={() => void handleAnalyse()}
                      className="inline-flex items-center gap-1.5 rounded bg-primary px-3.5 py-1.5 text-[13px] font-medium text-on-primary hover:bg-primary-hover disabled:opacity-60 transition-colors"
                    >
                      {aiLoading ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Sparkles className="w-3.5 h-3.5" />
                      )}
                      <span>{aiLoading ? 'Analysing…' : 'Analyse'}</span>
                    </motion.button>
                  </div>
                </div>
              </div>

              {/* Quick Action Chips */}
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[12px] text-on-surface-secondary mr-0.5">Quick actions:</span>
                {(
                  [
                    { label: 'Create Project', Icon: PlusCircle, prompt: 'Create a new SaaS project brief for a multi-tenant B2B billing portal with Stripe webhooks and role-based access.' },
                    { label: 'Analyse Client Request', Icon: BarChart3, prompt: 'Analyse this client request for FieldOps Dispatch Portal: drivers need offline photo capture, fast CSV exports, and company SSO.' },
                    { label: 'Generate Project Brief', Icon: FileText, prompt: 'Generate an executive brief and developer handoff spec for Meridian Billing API v2.1.' },
                    { label: 'Compare Scope', Icon: GitCompare, prompt: 'Compare the latest Veloce Storefront Checkout client email against the locked v1.4 baseline.' },
                    { label: 'Ask BriefReady', Icon: MessageSquare, prompt: 'Which projects currently have blocking clarifications before engineering estimation?' },
                  ] as const
                ).map(({ label, Icon, prompt }) => (
                  <button
                    key={label}
                    type="button"
                    onClick={() => handlePreset(prompt)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-outline bg-background px-3 py-1 text-[12px] font-medium text-on-surface hover:border-primary hover:bg-primary-container/40 hover:text-primary transition-colors"
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{label}</span>
                  </button>
                ))}
              </div>

              {/* AI Loading / Result / Error Inline State */}
              <AnimatePresence>
                {aiLoading && (
                  <motion.div
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="rounded border border-outline bg-background p-3.5 flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 text-[13px]">
                      <Loader2 className="w-4 h-4 text-primary animate-spin shrink-0" />
                      <div>
                        <span className="font-medium text-on-surface">BriefReady AI is analysing scope...</span>
                        <span className="text-on-surface-secondary ml-1.5 hidden sm:inline">
                          Extracting requirements, flagging vague terms &amp; checking org memory
                        </span>
                      </div>
                    </div>
                  </motion.div>
                )}

                {aiError && (
                  <motion.div
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="rounded border border-destructive/40 bg-destructive-container/60 p-3 flex items-center justify-between gap-3 text-[13px] text-on-destructive-container"
                  >
                    <span>{aiError}</span>
                    <button type="button" onClick={() => setAiError(null)} className="text-[12px] underline shrink-0">
                      Dismiss
                    </button>
                  </motion.div>
                )}

                {aiResult && (
                  <motion.div
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="rounded border border-primary/40 bg-primary-container/25 p-3.5 flex flex-col gap-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-[13px] font-medium text-on-surface">
                        <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                        <span>{aiResult.title}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setAiResult(null)}
                        className="text-[12px] text-on-surface-secondary hover:text-on-surface"
                      >
                        Dismiss
                      </button>
                    </div>
                    <p className="text-[13px] text-on-surface-secondary leading-relaxed">{aiResult.summary}</p>
                    <div className="flex flex-wrap items-center gap-2 pt-0.5">
                      <button
                        type="button"
                        onClick={() => setActiveView('inbox')}
                        className="inline-flex items-center gap-1 rounded bg-primary px-3 py-1 text-[12px] font-medium text-on-primary hover:bg-primary-hover transition-colors"
                      >
                        <span>Open Communication Inbox</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveView('clarifications')}
                        className="rounded border border-outline bg-surface px-3 py-1 text-[12px] font-medium text-on-surface hover:bg-surface-subtle transition-colors"
                      >
                        Draft Client Questions
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </section>

            {/* 2. Upgraded Dashboard Analytics (4 Core Metric Cards) */}
            <section aria-label="Workspace statistics" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
              {/* Active Projects */}
              <motion.button
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.99 }}
                transition={{ duration: 0.14 }}
                onClick={() => setActiveView('projects')}
                className="group text-left rounded-md border border-outline bg-surface shadow-card p-4 flex flex-col gap-2.5 hover:border-primary/50 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[12px] font-medium text-on-surface-secondary">Active Projects</span>
                  <span className="h-7 w-7 rounded bg-primary-container text-on-primary-container inline-flex items-center justify-center">
                    <FolderOpen className="w-4 h-4" />
                  </span>
                </div>
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-[24px] font-semibold text-on-surface tabular-nums leading-none">
                    {state.projects.length}
                  </span>
                  <span className="rounded-full bg-confirmed-container px-2 py-0.5 text-[11px] font-medium text-on-confirmed-container">
                    2 Approved
                  </span>
                </div>
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  <span className="h-1.5 flex-1 rounded-full bg-confirmed" />
                  <span className="h-1.5 flex-1 rounded-full bg-confirmed" />
                  <span className="h-1.5 flex-1 rounded-full bg-unclear" />
                  <span className="h-1.5 flex-1 rounded-full bg-unclear" />
                  <span className="h-1.5 flex-1 rounded-full bg-unclear" />
                  <span className="h-1.5 flex-1 rounded-full bg-missing" />
                </div>
                <div className="flex items-center justify-between text-[12px] text-on-surface-secondary">
                  <span>3 scoping · 1 baseline locked</span>
                  <span className="font-medium text-primary opacity-0 group-hover:opacity-100 transition-opacity">View →</span>
                </div>
              </motion.button>

              {/* Pending Clarifications */}
              <motion.button
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.99 }}
                transition={{ duration: 0.14 }}
                onClick={() => setActiveView('clarifications')}
                className="group text-left rounded-md border border-outline bg-surface shadow-card p-4 flex flex-col gap-2.5 hover:border-primary/50 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[12px] font-medium text-on-surface-secondary">Pending Clarifications</span>
                  <span className="h-7 w-7 rounded bg-unclear-container text-on-unclear-container inline-flex items-center justify-center">
                    <HelpCircle className="w-4 h-4" />
                  </span>
                </div>
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-[24px] font-semibold text-on-surface tabular-nums leading-none">
                    {openClrCount}
                  </span>
                  <span className="rounded-full bg-destructive-container px-2 py-0.5 text-[11px] font-medium text-on-destructive-container tabular-nums">
                    {blockingClrCount} Blocking
                  </span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-surface-subtle overflow-hidden flex">
                  <div className="bg-destructive h-full" style={{ width: '50%' }} />
                  <div className="bg-unclear h-full" style={{ width: '50%' }} />
                </div>
                <div className="flex items-center justify-between text-[12px] text-on-surface-secondary">
                  <span>Avg turnaround: 1.4 days</span>
                  <span className="font-medium text-primary opacity-0 group-hover:opacity-100 transition-opacity">Resolve →</span>
                </div>
              </motion.button>

              {/* Requirement Readiness */}
              <motion.button
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.99 }}
                transition={{ duration: 0.14 }}
                onClick={() => setActiveView('traceability')}
                className="group text-left rounded-md border border-outline bg-surface shadow-card p-4 flex flex-col gap-2.5 hover:border-primary/50 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[12px] font-medium text-on-surface-secondary">Requirement Readiness</span>
                  <span className="h-7 w-7 rounded bg-confirmed-container text-on-confirmed-container inline-flex items-center justify-center">
                    <ClipboardCheck className="w-4 h-4" />
                  </span>
                </div>
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-[24px] font-semibold text-on-surface tabular-nums leading-none">
                    74%
                  </span>
                  <span className="text-[12px] font-medium text-confirmed tabular-nums">
                    42 / 57 reqs
                  </span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-surface-subtle overflow-hidden flex">
                  <div className="bg-confirmed h-full" style={{ width: '74%' }} />
                  <div className="bg-unclear h-full" style={{ width: '16%' }} />
                  <div className="bg-missing h-full" style={{ width: '10%' }} />
                </div>
                <div className="flex items-center justify-between text-[12px] text-on-surface-secondary">
                  <span>16% unclear · 10% missing</span>
                  <span className="font-medium text-primary opacity-0 group-hover:opacity-100 transition-opacity">Inspect →</span>
                </div>
              </motion.button>

              {/* Memory Insights */}
              <motion.button
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.99 }}
                transition={{ duration: 0.14 }}
                onClick={() => setActiveView('transactions')}
                className="group text-left rounded-md border border-outline bg-surface shadow-card p-4 flex flex-col gap-2.5 hover:border-primary/50 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[12px] font-medium text-on-surface-secondary">Memory Insights</span>
                  <span className="h-7 w-7 rounded bg-primary-container text-on-primary-container inline-flex items-center justify-center">
                    <BookOpen className="w-4 h-4" />
                  </span>
                </div>
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-[24px] font-semibold text-on-surface tabular-nums leading-none">
                    18
                  </span>
                  <span className="inline-flex items-center gap-0.5 rounded-full bg-primary-container px-2 py-0.5 text-[11px] font-medium text-on-primary-container tabular-nums">
                    <TrendingUp className="w-3 h-3" />
                    <span>+4 this wk</span>
                  </span>
                </div>
                <div className="w-full h-1.5 rounded-full bg-surface-subtle overflow-hidden flex">
                  <div className="bg-primary h-full" style={{ width: '67%' }} />
                  <div className="bg-confirmed h-full" style={{ width: '33%' }} />
                </div>
                <div className="flex items-center justify-between text-[12px] text-on-surface-secondary">
                  <span>12 org · 6 project-locked</span>
                  <span className="font-medium text-primary opacity-0 group-hover:opacity-100 transition-opacity">Ledger →</span>
                </div>
              </motion.button>
            </section>

            {/* 3. Main 12-Column Enterprise Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Left 8 Columns */}
              <div className="lg:col-span-8 flex flex-col gap-5 min-w-0">
                {/* Active & Recent Projects */}
                <section className="rounded-md border border-outline bg-surface shadow-card overflow-hidden">
                  <div className="px-4 lg:px-5 py-3.5 border-b border-outline flex flex-col gap-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <h2 className="font-headline text-[17px] font-semibold text-on-surface">
                          Active &amp; Recent Projects
                        </h2>
                        <span className="rounded-full bg-surface-subtle px-2 py-0.5 text-[11px] font-medium text-on-surface-secondary tabular-nums">
                          {state.projects.length} total
                        </span>
                      </div>

                      <div className="inline-flex items-center rounded border border-outline bg-background p-0.5 self-start sm:self-auto" role="group" aria-label="Project view mode">
                        <button
                          type="button"
                          onClick={() => setViewMode('list')}
                          className={`relative inline-flex items-center gap-1 rounded px-2.5 py-1 text-[12px] font-medium transition-colors ${
                            viewMode === 'list' ? 'text-on-surface' : 'text-on-surface-secondary hover:text-on-surface'
                          }`}
                        >
                          {viewMode === 'list' && (
                            <motion.span
                              layoutId="overview-proj-viewmode"
                              transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                              className="absolute inset-0 rounded bg-surface border border-outline"
                            />
                          )}
                          <List className="w-3.5 h-3.5 relative z-10" />
                          <span className="relative z-10">List</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setViewMode('card')}
                          className={`relative inline-flex items-center gap-1 rounded px-2.5 py-1 text-[12px] font-medium transition-colors ${
                            viewMode === 'card' ? 'text-on-surface' : 'text-on-surface-secondary hover:text-on-surface'
                          }`}
                        >
                          {viewMode === 'card' && (
                            <motion.span
                              layoutId="overview-proj-viewmode"
                              transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                              className="absolute inset-0 rounded bg-surface border border-outline"
                            />
                          )}
                          <LayoutGrid className="w-3.5 h-3.5 relative z-10" />
                          <span className="relative z-10">Cards</span>
                        </button>
                      </div>
                    </div>

                    {/* Filters Row */}
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5">
                      <div className="flex flex-wrap items-center gap-2 flex-1">
                        <div className="relative flex-1 min-w-[180px] max-w-xs">
                          <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-on-surface-muted pointer-events-none" />
                          <input
                            type="search"
                            value={projectSearch}
                            onChange={(e) => setProjectSearch(e.target.value)}
                            placeholder="Filter projects or clients..."
                            className="w-full h-8 rounded border border-outline bg-background pl-8 pr-3 text-[12px] text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:bg-surface focus:outline-none"
                          />
                        </div>
                        <select
                          aria-label="Filter by category"
                          value={categoryFilter}
                          onChange={(e) => setCategoryFilter(e.target.value)}
                          className="h-8 rounded border border-outline bg-background px-2.5 text-[12px] font-medium text-on-surface focus:border-primary focus:outline-none"
                        >
                          <option value="all">All Categories</option>
                          <option value="Web App">Web App</option>
                          <option value="API & Backend">API &amp; Backend</option>
                          <option value="Cloud & DevOps">Cloud &amp; DevOps</option>
                          <option value="E-commerce">E-commerce</option>
                          <option value="AI / ML">AI / ML</option>
                        </select>
                      </div>

                      <div className="inline-flex items-center gap-0.5 rounded bg-background p-0.5 border border-outline self-start md:self-auto" role="tablist">
                        {(
                          [
                            ['all', 'All (5)'],
                            ['clarification', 'Needs Clarification (3)'],
                            ['approved', 'Approved (2)'],
                          ] as const
                        ).map(([key, label]) => (
                          <button
                            key={key}
                            type="button"
                            role="tab"
                            aria-selected={statusFilter === key}
                            onClick={() => setStatusFilter(key)}
                            className={`relative rounded px-2.5 py-1 text-[11px] font-medium whitespace-nowrap transition-colors ${
                              statusFilter === key ? 'text-on-surface' : 'text-on-surface-secondary hover:text-on-surface'
                            }`}
                          >
                            {statusFilter === key && (
                              <motion.span
                                layoutId="overview-status-tab"
                                transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                                className="absolute inset-0 rounded bg-surface border border-outline"
                              />
                            )}
                            <span className="relative z-10">{label}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {viewMode === 'list' ? (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse min-w-[700px]">
                        <thead>
                          <tr className="border-b border-outline bg-background text-on-surface-secondary text-[12px] font-medium">
                            <th className="py-2.5 px-3">Project &amp; Client</th>
                            <th className="py-2.5 px-2 whitespace-nowrap">Category</th>
                            <th className="py-2.5 px-2 whitespace-nowrap">Readiness</th>
                            <th className="py-2.5 px-2 whitespace-nowrap">Status</th>
                            <th className="py-2.5 px-3 text-right whitespace-nowrap">Actions</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-outline text-[13px]">
                          {filteredProjects.map((row) => {
                            const expanded = expandedRowId === row.id;
                            const badge = STATUS_BADGE_MAP[row.statusKey];
                            const total = Math.max(1, row.confirmedCount + row.unclearCount + row.missingCount);
                            const cPct = (row.confirmedCount / total) * 100;
                            const uPct = (row.unclearCount / total) * 100;
                            const mPct = (row.missingCount / total) * 100;
                            return (
                              <tr key={row.id} className="group">
                                <td colSpan={5} className="p-0">
                                  <div className="flex items-center hover:bg-surface-subtle/60 transition-colors">
                                    <div className="py-3 px-3 flex-1 min-w-[230px]">
                                      <div className="flex items-start gap-1.5">
                                        <button
                                          type="button"
                                          onClick={() => setExpandedRowId(expanded ? null : row.id)}
                                          aria-expanded={expanded}
                                          aria-label={`Toggle ${row.name} details`}
                                          className="mt-0.5 h-5 w-5 rounded inline-flex items-center justify-center text-on-surface-secondary hover:bg-surface-subtle hover:text-on-surface shrink-0"
                                        >
                                          <ChevronRight
                                            className={`w-3.5 h-3.5 transition-transform duration-150 ${expanded ? 'rotate-90' : ''}`}
                                          />
                                        </button>
                                        <SafeIllustration
                                          src={row.thumb}
                                          alt={`${row.name} illustration`}
                                          className="h-10 w-14 rounded-md border border-outline shrink-0 hidden sm:block group-hover:border-primary/40 transition-colors"
                                          imgClassName="group-hover:scale-105"
                                        />
                                        <div className="min-w-0">
                                          <button
                                            type="button"
                                            onClick={() => openProjectTarget(row.id, row.ctaView)}
                                            className="font-semibold text-on-surface hover:text-primary text-left leading-snug block"
                                          >
                                            {row.name}
                                          </button>
                                          <div className="text-[12px] text-on-surface-secondary leading-snug">
                                            {row.client} · {row.updatedText} ·{' '}
                                            <span className={row.subtitleWarn ? 'font-medium text-on-unclear-container' : ''}>
                                              {row.subtitleMeta}
                                            </span>
                                          </div>
                                        </div>
                                      </div>
                                    </div>

                                    <div className="py-3 px-2 w-[112px] shrink-0">
                                      <span className="inline-flex rounded border border-outline bg-background px-2 py-0.5 text-[11px] font-medium text-on-surface-secondary whitespace-nowrap">
                                        {row.category}
                                      </span>
                                    </div>

                                    <div className="py-3 px-2 w-[156px] shrink-0">
                                      <div className="flex items-center justify-between gap-2 text-[11px] mb-1 whitespace-nowrap">
                                        <span className="font-semibold text-on-surface tabular-nums">
                                          {row.readiness}%
                                        </span>
                                        <span className="text-on-surface-secondary tabular-nums font-mono">
                                          {row.confirmedCount}C · {row.unclearCount}U · {row.missingCount}M
                                        </span>
                                      </div>
                                      <div className="w-full h-1.5 rounded-full bg-surface-subtle overflow-hidden flex">
                                        <div className="bg-confirmed h-full" style={{ width: `${cPct}%` }} />
                                        <div className="bg-unclear h-full" style={{ width: `${uPct}%` }} />
                                        <div className="bg-missing h-full" style={{ width: `${mPct}%` }} />
                                      </div>
                                    </div>

                                    <div className="py-3 px-2 w-[116px] shrink-0">
                                      <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-medium whitespace-nowrap ${badge.cls}`}>
                                        <badge.Icon className="w-3 h-3 shrink-0" />
                                        <span>{row.statusLabel}</span>
                                      </span>
                                    </div>

                                    <div className="py-3 px-3 w-[150px] shrink-0 text-right relative">
                                      <div className="inline-flex items-center gap-1.5">
                                        <button
                                          type="button"
                                          onClick={() => openProjectTarget(row.id, row.ctaView)}
                                          className="inline-flex h-7 items-center rounded border border-outline bg-surface px-2.5 text-[12px] font-medium text-on-surface hover:bg-surface-subtle whitespace-nowrap transition-colors"
                                        >
                                          {row.ctaLabel}
                                        </button>
                                        <button
                                          type="button"
                                          aria-label={`More actions for ${row.name}`}
                                          onClick={() => setOpenMenuId(openMenuId === row.id ? null : row.id)}
                                          className="inline-flex h-7 w-7 items-center justify-center rounded border border-outline bg-surface text-on-surface-secondary hover:bg-surface-subtle hover:text-on-surface"
                                        >
                                          <MoreHorizontal className="w-3.5 h-3.5" />
                                        </button>
                                      </div>

                                      <AnimatePresence>
                                        {openMenuId === row.id && (
                                          <motion.div
                                            initial={{ opacity: 0, scale: 0.95, y: -4 }}
                                            animate={{ opacity: 1, scale: 1, y: 0 }}
                                            exit={{ opacity: 0, scale: 0.95, y: -4 }}
                                            transition={{ duration: 0.14 }}
                                            className="absolute right-3 top-11 z-20 w-44 rounded-md border border-outline bg-surface shadow-raised py-1 text-left"
                                          >
                                            <button
                                              type="button"
                                              onClick={() => {
                                                setOpenMenuId(null);
                                                openProjectTarget(row.id, 'inbox');
                                              }}
                                              className="w-full px-3 py-1.5 text-[12px] text-on-surface hover:bg-surface-subtle text-left"
                                            >
                                              Open in Inbox
                                            </button>
                                            <button
                                              type="button"
                                              onClick={() => {
                                                setOpenMenuId(null);
                                                openProjectTarget(row.id, 'clarifications');
                                              }}
                                              className="w-full px-3 py-1.5 text-[12px] text-on-surface hover:bg-surface-subtle text-left"
                                            >
                                              Clarification Center
                                            </button>
                                            <button
                                              type="button"
                                              onClick={() => {
                                                setOpenMenuId(null);
                                                openProjectTarget(row.id, 'reports');
                                              }}
                                              className="w-full px-3 py-1.5 text-[12px] text-on-surface hover:bg-surface-subtle text-left"
                                            >
                                              Export Brief &amp; Spec
                                            </button>
                                            <button
                                              type="button"
                                              onClick={() => {
                                                setOpenMenuId(null);
                                                openProjectTarget(row.id, 'transactions');
                                              }}
                                              className="w-full px-3 py-1.5 text-[12px] text-on-surface hover:bg-surface-subtle text-left"
                                            >
                                              View Transactions
                                            </button>
                                          </motion.div>
                                        )}
                                      </AnimatePresence>
                                    </div>
                                  </div>

                                  <AnimatePresence>
                                    {expanded && (
                                      <motion.div
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: 'auto' }}
                                        exit={{ opacity: 0, height: 0 }}
                                        transition={{ duration: 0.18, ease: EASE_OUT }}
                                        className="overflow-hidden border-t border-outline bg-background/70"
                                      >
                                        <div className="px-4 py-3 grid grid-cols-1 sm:grid-cols-3 gap-3 text-[12px]">
                                          <div>
                                            <div className="font-medium text-on-surface-secondary">{row.detailCol1Label}</div>
                                            <div className="text-on-surface font-medium mt-0.5">{row.detailCol1Value}</div>
                                          </div>
                                          <div>
                                            <div className="font-medium text-on-surface-secondary">{row.detailCol2Label}</div>
                                            <div className="text-on-surface mt-0.5">{row.detailCol2Value}</div>
                                          </div>
                                          <div className="flex items-center sm:justify-end gap-2">
                                            <button
                                              type="button"
                                              onClick={() => openProjectTarget(row.id, 'clarifications')}
                                              className="rounded bg-primary px-2.5 py-1 text-[12px] font-medium text-on-primary hover:bg-primary-hover"
                                            >
                                              Resolve Blockers
                                            </button>
                                            <button
                                              type="button"
                                              onClick={() => openProjectTarget(row.id, 'reports')}
                                              className="rounded border border-outline bg-surface px-2.5 py-1 text-[12px] font-medium text-on-surface hover:bg-surface-subtle"
                                            >
                                              Draft Brief
                                            </button>
                                          </div>
                                        </div>
                                      </motion.div>
                                    )}
                                  </AnimatePresence>
                                </td>
                              </tr>
                            );
                          })}
                          {filteredProjects.length === 0 && (
                            <tr>
                              <td colSpan={5} className="py-10 text-center text-[13px] text-on-surface-secondary">
                                No engagements match your current filter.
                              </td>
                            </tr>
                          )}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="p-4 grid grid-cols-1 md:grid-cols-2 gap-3.5">
                      {filteredProjects.map((row) => {
                        const badge = STATUS_BADGE_MAP[row.statusKey];
                        const total = Math.max(1, row.confirmedCount + row.unclearCount + row.missingCount);
                        return (
                          <motion.article
                            key={row.id}
                            layout
                            initial={{ opacity: 0, y: 6 }}
                            animate={{ opacity: 1, y: 0 }}
                            className="group rounded-xl studio-card overflow-hidden flex flex-col hover:border-primary/50 hover:shadow-raised"
                          >
                            <div className="relative h-32 w-full border-b border-outline overflow-hidden">
                              <SafeIllustration
                                src={row.thumb}
                                alt={`${row.name} showcase illustration`}
                                fallbackTitle={row.category}
                                className="w-full h-full"
                                imgClassName="group-hover:scale-[1.04]"
                              />
                              <div className="absolute top-2.5 right-2.5">
                                <span className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-medium shadow-sm ${badge.cls}`}>
                                  <badge.Icon className="w-3 h-3 shrink-0" />
                                  <span>{row.statusLabel}</span>
                                </span>
                              </div>
                            </div>
                            <div className="p-4 flex flex-col gap-3 flex-1">
                              <div>
                                <div className="text-[11px] font-medium text-on-surface-secondary">
                                  {row.client} · {row.category}
                                </div>
                                <button
                                  type="button"
                                  onClick={() => openProjectTarget(row.id, row.ctaView)}
                                  className="text-[15px] font-headline font-bold text-on-surface hover:text-primary text-left mt-0.5"
                                >
                                  {row.name}
                                </button>
                              </div>
                              <div>
                                <div className="flex justify-between text-[12px] mb-1 tabular-nums">
                                  <span className="font-semibold text-on-surface">{row.readiness}% Ready</span>
                                  <span className="text-on-surface-secondary font-mono text-[11px]">
                                    {row.confirmedCount}C · {row.unclearCount}U · {row.missingCount}M
                                  </span>
                                </div>
                                <div className="w-full h-1.5 rounded-full bg-surface-subtle overflow-hidden flex">
                                  <div className="bg-confirmed h-full" style={{ width: `${(row.confirmedCount / total) * 100}%` }} />
                                  <div className="bg-unclear h-full" style={{ width: `${(row.unclearCount / total) * 100}%` }} />
                                  <div className="bg-missing h-full" style={{ width: `${(row.missingCount / total) * 100}%` }} />
                                </div>
                              </div>
                              <div className="flex items-center justify-between pt-2.5 mt-auto border-t border-outline text-[12px]">
                                <span className="text-on-surface-secondary">{row.updatedText}</span>
                                <button
                                  type="button"
                                  onClick={() => openProjectTarget(row.id, row.ctaView)}
                                  className="font-semibold text-primary hover:text-primary-hover"
                                >
                                  {row.ctaLabel} →
                                </button>
                              </div>
                            </div>
                          </motion.article>
                        );
                      })}
                    </div>
                  )}

                  <div className="px-4 lg:px-5 py-2.5 border-t border-outline bg-background flex items-center justify-between text-[12px] text-on-surface-secondary">
                    <span>
                      Showing {filteredProjects.length} matching engagement{filteredProjects.length === 1 ? '' : 's'}
                    </span>
                    <button
                      type="button"
                      onClick={() => setActiveView('projects')}
                      className="font-medium text-primary hover:text-primary-hover inline-flex items-center gap-1"
                    >
                      <span>View all {state.projects.length} projects</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </section>

                {/* AI Requirement Intelligence & Activity */}
                <section className="rounded-md border border-outline bg-surface shadow-card p-5 flex flex-col gap-5">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-headline text-[16px] font-semibold text-on-surface">
                          AI Requirement Intelligence &amp; Activity
                        </h2>
                        <span className="rounded border border-outline bg-background px-2 py-0.5 font-mono text-[10px] text-on-surface-secondary whitespace-nowrap shrink-0">
                          Preview Dataset
                        </span>
                      </div>
                      <p className="text-[12px] text-on-surface-secondary mt-0.5">
                        Classification distribution, readiness by engagement, and scope/memory activity across 57 requirements.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      {(
                        [
                          ['all', 'All (57)', 'border-outline bg-background text-on-surface'],
                          ['confirmed', 'Confirmed (42)', 'border-confirmed/40 bg-confirmed-container/60 text-on-confirmed-container'],
                          ['unclear', 'Unclear (9)', 'border-unclear/40 bg-unclear-container/60 text-on-unclear-container'],
                          ['missing', 'Missing (6)', 'border-missing/40 bg-missing-container/60 text-on-missing-container'],
                        ] as const
                      ).map(([key, label, cls]) => (
                        <button
                          key={key}
                          type="button"
                          onClick={() => setReqSeries(key)}
                          className={`rounded border px-2 py-1 text-[11px] font-medium tabular-nums transition-opacity whitespace-nowrap ${cls} ${
                            reqSeries === key ? 'ring-1 ring-primary' : 'opacity-85 hover:opacity-100'
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Top Chart Row */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="rounded border border-outline bg-background p-4 flex flex-col gap-3">
                      <div className="flex items-center justify-between text-[12px]">
                        <span className="font-medium text-on-surface">Classification Breakdown</span>
                        <span className="text-on-surface-secondary tabular-nums">57 total reqs</span>
                      </div>
                      <div className="w-full h-4 rounded bg-surface-subtle overflow-hidden flex gap-0.5">
                        <div className="bg-confirmed h-full transition-opacity" style={{ width: '74%', opacity: reqOpacity('confirmed') }} />
                        <div className="bg-unclear h-full transition-opacity" style={{ width: '16%', opacity: reqOpacity('unclear') }} />
                        <div className="bg-missing h-full transition-opacity" style={{ width: '10%', opacity: reqOpacity('missing') }} />
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        {[
                          { label: 'Confirmed', num: 42, pct: '74%', dot: 'bg-confirmed' },
                          { label: 'Unclear', num: 9, pct: '16%', dot: 'bg-unclear' },
                          { label: 'Missing', num: 6, pct: '10%', dot: 'bg-missing' },
                        ].map((m) => (
                          <div key={m.label} className="rounded border border-outline bg-surface p-2">
                            <div className="flex items-center gap-1.5 text-[11px] text-on-surface-secondary">
                              <span className={`h-2 w-2 rounded-full shrink-0 ${m.dot}`} />
                              <span className="truncate">{m.label}</span>
                            </div>
                            <div className="text-[15px] font-semibold text-on-surface tabular-nums mt-0.5">
                              {m.num}{' '}
                              <span className="text-[11px] font-normal text-on-surface-secondary">{m.pct}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="rounded border border-outline bg-background p-4 flex flex-col gap-2.5">
                      <div className="flex items-center justify-between text-[12px]">
                        <span className="font-medium text-on-surface">Readiness by Engagement</span>
                        <span className="text-on-surface-secondary">Target: 85%</span>
                      </div>
                      <div className="flex flex-col gap-2 text-[12px]">
                        {READINESS_BARS.map((bar, idx) => (
                          <div key={bar.name} className="flex items-center gap-2">
                            <span className="w-28 truncate text-on-surface-secondary">{bar.name}</span>
                            <div className="flex-1 h-2 rounded-full bg-surface-subtle overflow-hidden">
                              <motion.div
                                initial={{ scaleX: 0 }}
                                animate={{ scaleX: bar.value / 100 }}
                                transition={{ duration: 0.45, delay: 0.08 + idx * 0.05, ease: EASE_OUT }}
                                style={{ transformOrigin: 'left center' }}
                                className={`h-full w-full ${bar.colorCls}`}
                              />
                            </div>
                            <span className="w-9 text-right font-medium text-on-surface tabular-nums">
                              {bar.value}%
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Bottom Chart Row */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="rounded border border-outline bg-background p-4 flex flex-col gap-3">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="text-[12px] font-medium text-on-surface">
                            Scope &amp; Memory Activity (6 Weeks)
                          </div>
                          <div className="font-mono text-[11px] text-on-surface-secondary tabular-nums">
                            {chartReadout}
                          </div>
                        </div>
                        <div className="flex items-center gap-3 text-[11px] text-on-surface-secondary">
                          <span className="inline-flex items-center gap-1.5">
                            <span className="h-2.5 w-2.5 rounded-sm bg-primary" />
                            Memory Hits
                          </span>
                          <span className="inline-flex items-center gap-1.5">
                            <span className="h-2.5 w-2.5 rounded-sm bg-unclear" />
                            Scope Diffs
                          </span>
                        </div>
                      </div>

                      <div className="rounded border border-outline bg-surface p-3">
                        <svg viewBox="0 0 340 132" className="w-full h-32 overflow-visible" role="img" aria-label="6-week Scope and Memory Activity bar chart">
                          <g stroke="rgb(var(--br-outline))" strokeWidth="1">
                            <line x1="26" y1="14" x2="332" y2="14" strokeDasharray="2 3" />
                            <line x1="26" y1="44" x2="332" y2="44" strokeDasharray="2 3" />
                            <line x1="26" y1="74" x2="332" y2="74" strokeDasharray="2 3" />
                            <line x1="26" y1="104" x2="332" y2="104" />
                          </g>
                          <g fill="rgb(var(--br-on-surface-secondary))" className="font-mono text-[10px]" textAnchor="end">
                            <text x="20" y="17">12</text>
                            <text x="20" y="47">8</text>
                            <text x="20" y="77">4</text>
                            <text x="20" y="107">0</text>
                          </g>
                          {ACTIVITY_WEEKS.map((w, i) => {
                            const xBase = 34 + i * 51;
                            const hitH = w.hits * 7.5;
                            const diffH = w.diffs * 7.5;
                            return (
                              <g
                                key={w.label}
                                className="cursor-pointer group"
                                tabIndex={0}
                                onMouseEnter={() => setChartReadout(`${w.label}: ${w.hits} memory hits · ${w.diffs} scope diff${w.diffs === 1 ? '' : 's'}`)}
                                onFocus={() => setChartReadout(`${w.label}: ${w.hits} memory hits · ${w.diffs} scope diff${w.diffs === 1 ? '' : 's'}`)}
                                onMouseLeave={() => setChartReadout('6-wk total: 47 memory hits · 11 scope diffs')}
                              >
                                <rect
                                  x={xBase}
                                  y={12}
                                  width={44}
                                  height={94}
                                  rx={4}
                                  fill="rgb(var(--br-surface-subtle))"
                                  className="opacity-0 group-hover:opacity-100 transition-opacity"
                                />
                                <rect x={xBase + 9} y={104 - hitH} width={12} height={hitH} rx={2} fill="rgb(var(--br-primary))" />
                                <rect x={xBase + 23} y={104 - diffH} width={12} height={diffH} rx={2} fill="rgb(var(--br-unclear))" />
                                <text
                                  x={xBase + 22}
                                  y={121}
                                  textAnchor="middle"
                                  fill="rgb(var(--br-on-surface-secondary))"
                                  className="font-mono text-[10px]"
                                >
                                  {w.label}
                                </text>
                              </g>
                            );
                          })}
                        </svg>
                      </div>
                    </div>

                    <div className="rounded border border-outline bg-background p-4 flex flex-col gap-3">
                      <div className="flex items-center justify-between text-[12px]">
                        <span className="font-medium text-on-surface">Category Distribution</span>
                        <button
                          type="button"
                          onClick={() => setCategoryFilter('all')}
                          className="font-medium text-primary hover:text-primary-hover"
                        >
                          Reset filter
                        </button>
                      </div>
                      <div className="w-full h-3 rounded bg-surface-subtle overflow-hidden flex gap-0.5">
                        <div className="bg-primary h-full" style={{ width: '33%' }} />
                        <div className="bg-confirmed h-full" style={{ width: '17%' }} />
                        <div className="bg-unclear h-full" style={{ width: '17%' }} />
                        <div className="bg-on-surface-secondary h-full" style={{ width: '17%' }} />
                        <div className="bg-destructive h-full" style={{ width: '16%' }} />
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {CATEGORY_TILES.map((cat) => (
                          <button
                            key={cat.value}
                            type="button"
                            onClick={() => setCategoryFilter(cat.value)}
                            className={`rounded border p-2 text-left transition-colors ${
                              categoryFilter === cat.value
                                ? 'border-primary bg-primary-container/30'
                                : 'border-outline bg-surface hover:border-primary'
                            }`}
                          >
                            <div className="flex items-center gap-1.5">
                              <span className={`h-2 w-2 rounded-sm shrink-0 ${cat.swatch}`} />
                              <span className="text-[11px] font-medium text-on-surface truncate">
                                {cat.label}
                              </span>
                            </div>
                            <div className="text-[14px] font-semibold text-on-surface tabular-nums mt-0.5">
                              {cat.count}{' '}
                              <span className="text-[11px] font-normal text-on-surface-secondary">
                                ({cat.pct})
                              </span>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </section>
              </div>

              {/* Right 4 Columns */}
              <aside className="lg:col-span-4 flex flex-col gap-5">
                {/* Contextual AI Insights */}
                <section className="rounded-md border border-outline bg-surface shadow-card overflow-hidden">
                  <div className="px-4 py-3 border-b border-outline flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <Brain className="w-4 h-4 text-primary shrink-0" />
                      <div className="min-w-0">
                        <h2 className="text-[15px] font-semibold text-on-surface truncate">
                          Contextual AI Insights
                        </h2>
                        <p className="text-[12px] text-on-surface-secondary truncate">
                          5 actionable items across workspace
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setInsightsOpen((v) => !v)}
                      aria-expanded={insightsOpen}
                      aria-label="Toggle contextual insights"
                      className="h-7 w-7 rounded border border-outline bg-background inline-flex items-center justify-center text-on-surface-secondary hover:bg-surface-subtle hover:text-on-surface shrink-0"
                    >
                      {insightsOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                  </div>

                  <AnimatePresence initial={false}>
                    {insightsOpen && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.2, ease: EASE_OUT }}
                        className="overflow-hidden divide-y divide-outline"
                      >
                        <div className="p-4 flex flex-col gap-1.5 hover:bg-surface-subtle/40 transition-colors">
                          <div className="flex items-center justify-between gap-2">
                            <span className="rounded-full bg-destructive-container px-2 py-0.5 text-[11px] font-medium text-on-destructive-container">
                              Unresolved Decision · CLR-101
                            </span>
                            <span className="text-[11px] text-on-surface-secondary">FieldOps</span>
                          </div>
                          <p className="text-[13px] font-medium text-on-surface leading-snug">
                            SSO identity provider (Okta, Entra ID, or Google Workspace) blocks auth effort estimation.
                          </p>
                          <div className="flex items-center gap-3 pt-0.5 text-[12px] font-medium">
                            <button type="button" onClick={() => setActiveView('clarifications')} className="text-primary hover:text-primary-hover">
                              Resolve →
                            </button>
                            <button type="button" onClick={() => setActiveView('inbox')} className="text-on-surface-secondary hover:text-on-surface">
                              View Evidence
                            </button>
                          </div>
                        </div>

                        <div className="p-4 flex flex-col gap-1.5 hover:bg-surface-subtle/40 transition-colors">
                          <div className="flex items-center justify-between gap-2">
                            <span className="rounded-full bg-unclear-container px-2 py-0.5 text-[11px] font-medium text-on-unclear-container">
                              Scope Warning · +2 Endpoints
                            </span>
                            <span className="text-[11px] text-on-surface-secondary">Veloce</span>
                          </div>
                          <p className="text-[13px] font-medium text-on-surface leading-snug">
                            Apple Pay &amp; loyalty webhook added in email after v1.4 baseline lock (+3.5 dev days).
                          </p>
                          <div className="flex items-center gap-3 pt-0.5 text-[12px] font-medium">
                            <button type="button" onClick={() => setActiveView('dependencies')} className="text-primary hover:text-primary-hover">
                              Review →
                            </button>
                            <button type="button" onClick={() => setActiveView('projects')} className="text-on-surface-secondary hover:text-on-surface">
                              Open Project
                            </button>
                          </div>
                        </div>

                        <div className="p-4 flex flex-col gap-1.5 hover:bg-surface-subtle/40 transition-colors">
                          <div className="flex items-center justify-between gap-2">
                            <span className="rounded-full bg-primary-container px-2 py-0.5 text-[11px] font-medium text-on-primary-container">
                              Org Memory Match · 94%
                            </span>
                            <span className="text-[11px] text-on-surface-secondary">FieldOps</span>
                          </div>
                          <p className="text-[13px] font-medium text-on-surface leading-snug">
                            Approved SSO SAML Checklist pattern (14 reuses) applies to REQ-04.
                          </p>
                          <div className="pt-0.5 text-[12px] font-medium">
                            <button type="button" onClick={() => setActiveView('traceability')} className="text-primary hover:text-primary-hover">
                              View Evidence →
                            </button>
                          </div>
                        </div>

                        <div className="p-4 flex flex-col gap-1.5 hover:bg-surface-subtle/40 transition-colors">
                          <div className="flex items-center justify-between gap-2">
                            <span className="rounded-full bg-missing-container px-2 py-0.5 text-[11px] font-medium text-on-missing-container">
                              Brief Review Reminder
                            </span>
                            <span className="text-[11px] text-on-surface-secondary">Kestrel</span>
                          </div>
                          <p className="text-[13px] font-medium text-on-surface leading-snug">
                            Draft brief has been idle for 6 days with 2 missing retention &amp; DLQ decisions.
                          </p>
                          <div className="flex items-center gap-3 pt-0.5 text-[12px] font-medium">
                            <button type="button" onClick={() => openProjectTarget('proj-kestrel', 'projects')} className="text-primary hover:text-primary-hover">
                              Open Project →
                            </button>
                            <button type="button" onClick={() => setConfirmSnoozeOpen(true)} className="text-on-surface-secondary hover:text-on-surface">
                              Resolve
                            </button>
                          </div>
                        </div>

                        <div className="p-4 flex flex-col gap-1.5 hover:bg-surface-subtle/40 transition-colors">
                          <div className="flex items-center justify-between gap-2">
                            <span className="rounded-full bg-confirmed-container px-2 py-0.5 text-[11px] font-medium text-on-confirmed-container">
                              AI Analysis Event
                            </span>
                            <span className="text-[11px] text-on-surface-secondary">2h ago</span>
                          </div>
                          <p className="text-[13px] font-medium text-on-surface leading-snug">
                            Flagged 5 vague terms (&quot;fast&quot;, &quot;modern&quot;, &quot;simple&quot;) in FieldOps REV-02 email.
                          </p>
                          <div className="pt-0.5 text-[12px] font-medium">
                            <button type="button" onClick={() => setActiveView('inbox')} className="text-primary hover:text-primary-hover">
                              View Evidence →
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </section>

                {/* Project Activity Timeline */}
                <section className="rounded-md border border-outline bg-surface shadow-card">
                  <div className="px-4 py-3 border-b border-outline flex items-center justify-between">
                    <h2 className="text-[15px] font-semibold text-on-surface">Project Activity Timeline</h2>
                    <button
                      type="button"
                      onClick={() => setActiveView('transactions')}
                      className="text-[12px] font-medium text-primary hover:text-primary-hover"
                    >
                      View log →
                    </button>
                  </div>
                  <div className="p-4 flex flex-col gap-4">
                    {state.transactions.slice(0, 5).map((txn, idx, arr) => {
                      const dotCls =
                        txn.category === 'billing'
                          ? 'bg-confirmed'
                          : txn.category === 'channel'
                            ? 'bg-destructive'
                            : txn.category === 'clarification'
                              ? 'bg-unclear'
                              : 'bg-primary';
                      return (
                        <div key={txn.id} className="flex gap-3">
                          <div className="flex flex-col items-center">
                            <span className={`h-2.5 w-2.5 rounded-full mt-1.5 shrink-0 ${dotCls}`} />
                            {idx < arr.length - 1 && <span className="w-px flex-1 bg-outline mt-1" />}
                          </div>
                          <div className="pb-1 min-w-0">
                            <div className="text-[13px] text-on-surface leading-snug">
                              <strong className="font-medium">{txn.action}:</strong> {txn.detail}
                            </div>
                            <div className="text-[11px] text-on-surface-secondary mt-0.5 tabular-nums">
                              {txn.timestamp} · {txn.actor}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </section>
              </aside>
            </div>
          </motion.div>
        ) : (
          <motion.section
            key="empty-overview"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.24, ease: EASE_OUT }}
            className="rounded-xl studio-card overflow-hidden max-w-4xl mx-auto"
          >
            <div className="relative h-56 sm:h-64 w-full border-b border-outline">
              <SafeIllustration
                src={EMPTY_STATE_CLARITY}
                alt="Tangled paper ribbons transforming into neat aligned blueprint cards"
                fallbackTitle="Clarity Before Commitment"
                className="w-full h-full"
              />
            </div>
            <div className="p-7 md:p-10 text-center">
              <h2 className="font-headline text-[24px] font-bold text-on-surface mb-2">
                No projects in this workspace yet
              </h2>
              <p className="text-[14px] text-on-surface-secondary mb-7 leading-relaxed max-w-xl mx-auto">
                Start by creating your first project and pasting an unstructured client request. BriefReady separates confirmed requirements from ambiguous or missing decisions before quoting.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-left mb-8">
                {[
                  ['01. Paste Request', 'Keep the client’s original wording intact as evidence.'],
                  ['02. Spot Gaps', 'Review Confirmed, Unclear, and Missing decisions.'],
                  ['03. Align & Brief', 'Copy client questions and approve a structured brief.'],
                ].map(([title, desc]) => (
                  <div key={title} className="rounded-lg border border-outline bg-background p-4">
                    <div className="text-[13px] font-headline font-bold text-on-surface mb-1">{title}</div>
                    <p className="text-[12px] text-on-surface-secondary leading-snug">{desc}</p>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={() => setActiveView('projects')}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-primary to-accent-indigo px-5 py-2.5 text-[14px] font-medium text-white shadow-sm hover:opacity-95 transition-opacity"
              >
                <Plus className="w-4 h-4" />
                <span>Create Your First Project</span>
              </button>
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Snooze Reminder Confirmation Modal */}
      <AnimatePresence>
        {confirmSnoozeOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setConfirmSnoozeOpen(false)}
              className="fixed inset-0 bg-on-surface/40 backdrop-blur-[2px]"
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              initial={{ opacity: 0, scale: 0.96, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 6 }}
              className="relative z-10 w-full max-w-md rounded-md border border-outline bg-surface p-5 shadow-raised"
            >
              <h2 className="text-[16px] font-semibold text-on-surface">Mark Reminder Reviewed</h2>
              <p className="text-[13px] text-on-surface-secondary mt-1.5">
                Snooze brief review reminder for Kestrel Telemetry Agent for 3 days?
              </p>
              <div className="mt-5 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmSnoozeOpen(false)}
                  className="rounded border border-outline bg-surface px-3.5 py-1.5 text-[13px] font-medium text-on-surface hover:bg-surface-subtle"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setConfirmSnoozeOpen(false);
                    showToast('Reminder snoozed for 3 days.', 'confirmed');
                  }}
                  className="rounded bg-primary px-3.5 py-1.5 text-[13px] font-medium text-on-primary hover:bg-primary-hover"
                >
                  Confirm
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </WorkspaceShell>
  );
}
