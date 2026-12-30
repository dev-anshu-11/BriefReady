import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AtSign,
  Check,
  FileUp,
  Loader2,
  Mail,
  Puzzle,
  RefreshCw,
  Search,
  Sparkles,
  Upload,
  Webhook,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { INTAKE_ILLUSTRATION } from '../data/seedData';
import { AiCommsComposer } from './AiCommsComposer';
import { IllustrativeBanner } from './StudioArt';
import { WorkspaceShell } from './WorkspaceShell';
import type { ExtractedSignal, InboxItem, InboxState } from '../types';

type FilterTab = 'all' | 'new' | 'ready' | 'matching' | 'approved' | 'failed';

const CHANNEL_ICONS = {
  Gmail: Mail,
  Outlook: AtSign,
  'Browser Ext': Puzzle,
  'Manual Import': Upload,
  'Slack / Webhook': Webhook,
} as const;

export function CommunicationInboxView() {
  const {
    state,
    setActiveView,
    approveAndMergeInboxItem,
    rejectInboxItem,
    assignInboxProject,
    extractInboxItemSignals,
    resolveFailedInboxItem,
    retryChannelSync,
    runAiAnalysis,
    showToast,
  } = useApp();

  const [filter, setFilter] = useState<FilterTab>('all');
  const [commsMode, setCommsMode] = useState<'incoming' | 'outgoing'>('incoming');
  const [searchQuery, setSearchQuery] = useState('');
  const [extensionImports, setExtensionImports] = useState<
    Array<{
      id: string;
      provider: string;
      sender: string;
      subject: string;
      body: string;
      projectName: string;
      receivedAt: string;
      signalsCount: number;
    }>
  >([]);

  useEffect(() => {
    fetch('/api/extension/imports')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (Array.isArray(data?.imports)) setExtensionImports(data.imports);
      })
      .catch(() => {
        // ignore offline
      });
  }, []);
  const [selectedProjects, setSelectedProjects] = useState<Record<string, string>>({});
  const [activeReviewItemId, setActiveReviewItemId] = useState<string | null>(null);
  const [selectedSignals, setSelectedSignals] = useState<Record<string, boolean>>({});
  const [extractingId, setExtractingId] = useState<string | null>(null);
  const [unlockItem, setUnlockItem] = useState<InboxItem | null>(null);
  const [unlockText, setUnlockText] = useState('');

  const counts = useMemo(() => {
    const visible = state.inbox.filter((i) => i.state !== 'rejected');
    return {
      all: visible.length,
      new: visible.filter((i) => i.state === 'new').length,
      ready: visible.filter((i) => i.state === 'ready').length,
      matching: visible.filter((i) => i.state === 'matching').length,
      approved: visible.filter((i) => i.state === 'approved').length,
      failed: visible.filter((i) => i.state === 'failed').length,
    };
  }, [state.inbox]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return state.inbox.filter((item) => {
      if (item.state === 'rejected') return false;
      if (filter !== 'all' && item.state !== filter) return false;
      if (q) {
        const hay = `${item.subject} ${item.sender} ${item.channel} ${item.summary}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [state.inbox, filter, searchQuery]);

  const activeReviewItem = useMemo(
    () => state.inbox.find((i) => i.id === activeReviewItemId) ?? null,
    [state.inbox, activeReviewItemId]
  );

  const openReviewDrawer = (item: InboxItem) => {
    setActiveReviewItemId(item.id);
    const next: Record<string, boolean> = {};
    item.signals.forEach((s) => {
      next[s.id] = s.accepted !== false;
    });
    setSelectedSignals(next);
  };

  const handleExtractNow = async (item: InboxItem) => {
    setExtractingId(item.id);
    try {
      const targetProj = state.projects.find((p) => p.id === item.matchedProjectId);
      const analysis = await runAiAnalysis(item.rawBody || item.subject, targetProj?.name);
      const signals: ExtractedSignal[] = analysis.signals.map((sig, idx) => ({
        id: `sig-${Date.now()}-${idx}`,
        code: `EXT-${String(idx + 1).padStart(2, '0')}`,
        title: sig.title,
        detail: sig.detail,
        status: sig.status,
        hoursMin: sig.hoursMin,
        hoursMax: sig.hoursMax,
        complexity: sig.hoursMax >= 24 ? 'High' : sig.hoursMax >= 12 ? 'Medium' : 'Low',
        accepted: true,
      }));
      extractInboxItemSignals(item.id, signals, analysis.summary);
    } catch (err) {
      // Deterministic line-based fallback only if user wants to parse? No — report real Gemini error cleanly!
      const msg = err instanceof Error ? err.message : 'Extraction failed.';
      showToast(msg, 'destructive');
    } finally {
      setExtractingId(null);
    }
  };

  const handleLocalFallbackExtract = (item: InboxItem) => {
    const lines = (item.rawBody || item.subject)
      .split(/\r?\n/)
      .map((l) => l.replace(/^[-*•@\w]+:\s*/, '').replace(/^[-*•]\s*/, '').trim())
      .filter((l) => l.length >= 16);
    const signals: ExtractedSignal[] = lines.slice(0, 4).map((line, idx) => ({
      id: `sig-local-${Date.now()}-${idx}`,
      code: `FIN-${String(88 + idx)}`,
      title: line.slice(0, 62),
      detail: line,
      status: /\?|need|confirm/i.test(line) ? 'unclear' : 'confirmed',
      hoursMin: 8,
      hoursMax: 16,
      complexity: 'Medium',
      accepted: true,
    }));
    extractInboxItemSignals(
      item.id,
      signals,
      `Parsed ${signals.length} structured requirement signals from ${item.channel} capture.`
    );
  };

  const getStateBadge = (itemState: InboxState) => {
    switch (itemState) {
      case 'ready':
        return { label: 'Ready for Review', cls: 'bg-unclear-container text-on-unclear-container' };
      case 'matching':
        return { label: 'Needs Project Matching', cls: 'bg-unclear-container text-on-unclear-container' };
      case 'new':
        return { label: 'New', cls: 'bg-primary-container text-on-primary-container' };
      case 'approved':
        return { label: 'Approved', cls: 'bg-confirmed-container text-on-confirmed-container' };
      case 'failed':
        return { label: 'Failed Processing', cls: 'bg-destructive-container text-on-destructive-container' };
      default:
        return { label: itemState, cls: 'bg-surface-subtle text-on-surface-secondary' };
    }
  };

  const tabs: Array<{ key: FilterTab; label: string; count: number }> = [
    { key: 'all', label: 'All', count: counts.all },
    { key: 'new', label: 'New', count: counts.new },
    { key: 'ready', label: 'Ready for Review', count: counts.ready },
    { key: 'matching', label: 'Needs Matching', count: counts.matching },
    { key: 'approved', label: 'Approved', count: counts.approved },
    { key: 'failed', label: 'Failed', count: counts.failed },
  ];

  return (
    <WorkspaceShell
      headerTitle="Communication Intake & Review Center"
      headerBadge={state.reviewModeEnabled ? 'Review Mode · No Auto-Overwrite' : 'Direct Merge Mode'}
      headerActions={
        <button
          type="button"
          onClick={() => setActiveView('reports')}
          className="inline-flex h-8 items-center gap-1.5 rounded bg-primary px-3 text-[13px] font-medium text-on-primary hover:bg-primary-hover transition-colors whitespace-nowrap shrink-0"
        >
          <FileUp className="w-4 h-4" />
          <span>Manual Import</span>
        </button>
      }
    >
      <IllustrativeBanner
        compact
        kicker="Multi-Channel Signal Intake"
        title="Communication Inbox"
        description="Triage incoming emails, captured browser threads, and uploaded specs into verified requirement deltas without overwriting locked baselines."
        imageSrc={INTAKE_ILLUSTRATION}
        imageAlt="Structured intake workflow transforming client messages into verified requirements"
        metaItems={[`${counts.all} tracked threads`, `${counts.ready} ready to merge`, state.reviewModeEnabled ? 'Review mode active' : 'Direct merge']}
      />

      {/* Two-Way Communication Mode Switch */}
      <div className="inline-flex rounded-lg border border-outline bg-surface-subtle p-1 gap-1 self-start">
        <button
          type="button"
          onClick={() => setCommsMode('incoming')}
          className={`rounded-md px-3.5 py-1.5 text-[13px] font-medium transition-colors ${
            commsMode === 'incoming'
              ? 'bg-surface text-on-surface shadow-card'
              : 'text-on-surface-secondary hover:text-on-surface'
          }`}
        >
          Incoming Review Queue ({counts.all})
        </button>
        <button
          type="button"
          onClick={() => setCommsMode('outgoing')}
          className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-[13px] font-medium transition-colors ${
            commsMode === 'outgoing'
              ? 'bg-surface text-on-surface shadow-card'
              : 'text-on-surface-secondary hover:text-on-surface'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5 text-primary" />
          <span>AI Outgoing Composer &amp; Review Center</span>
        </button>
      </div>

      {commsMode === 'outgoing' ? (
        <AiCommsComposer />
      ) : (
        <>
      {extensionImports.length > 0 && (
        <section className="rounded-xl studio-card p-4 space-y-2.5 border-l-4 border-l-primary">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-[14px] font-semibold text-on-surface flex items-center gap-2">
              <Puzzle className="w-4 h-4 text-primary" />
              Captured from Chrome Extension ({extensionImports.length})
            </h2>
            <button
              type="button"
              onClick={() => setActiveView('brief_analyzer')}
              className="text-[12px] font-medium text-primary hover:underline"
            >
              Open Brief Analyzer →
            </button>
          </div>
          <div className="divide-y divide-outline">
            {extensionImports.map((imp) => (
              <div key={imp.id} className="py-2.5 flex flex-wrap items-start justify-between gap-2 text-[13px]">
                <div className="min-w-0 flex-1">
                  <div className="font-semibold text-on-surface">{imp.subject}</div>
                  <div className="text-[12px] text-on-surface-secondary">
                    From: {imp.sender} · Project: {imp.projectName} · {imp.signalsCount} signal(s) extracted
                  </div>
                  <p className="text-[12px] text-on-surface-muted line-clamp-2 mt-0.5">{imp.body}</p>
                </div>
                <span className="text-[11px] font-mono text-on-surface-muted shrink-0">
                  {imp.provider.toUpperCase()}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}
      {/* Connected Channels */}
      <section aria-label="Connected intake channels" className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {state.channels.map((ch) => {
          const Icon = CHANNEL_ICONS[ch.name as keyof typeof CHANNEL_ICONS] ?? Mail;
          const statusColor =
            ch.tone === 'confirmed'
              ? 'text-confirmed'
              : ch.tone === 'unclear'
                ? 'text-unclear'
                : 'text-on-surface-secondary';
          const iconColor =
            ch.tone === 'confirmed'
              ? 'text-primary'
              : ch.tone === 'unclear'
                ? 'text-unclear'
                : 'text-on-surface-secondary';
            return (
            <motion.button
              key={ch.id}
              type="button"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.985 }}
              transition={{ duration: 0.14 }}
              onClick={() => {
                if (ch.name === 'Browser Ext') {
                  return;
                } else if (ch.name === 'Manual Import') {
                  setActiveView('reports');
                } else {
                  retryChannelSync(ch.id);
                }
              }}
              className="rounded-md border border-outline bg-surface p-3 flex items-center justify-between text-left hover:border-primary/50 transition-colors shadow-card"
            >
              <div className="min-w-0">
                <div className="text-[13px] font-medium text-on-surface truncate">{ch.name}</div>
                <div className={`text-[12px] truncate ${statusColor}`}>{ch.statusText}</div>
              </div>
              <Icon className={`w-5 h-5 shrink-0 ${iconColor}`} />
            </motion.button>
          );
        })}
      </section>

      {/* Review Queue */}
      <section className="rounded-md border border-outline bg-surface overflow-hidden shadow-card">
        <div className="p-3.5 border-b border-outline flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Filter review queue">
            {tabs.map((tab) => {
              const active = filter === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setFilter(tab.key)}
                  className={`relative rounded px-2.5 py-1 text-[12px] font-medium tabular-nums transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'text-on-primary-container'
                      : 'text-on-surface-secondary hover:bg-surface-subtle hover:text-on-surface'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="inbox-filter-tab"
                      transition={{ type: 'spring', stiffness: 480, damping: 38 }}
                      className="absolute inset-0 rounded bg-primary-container"
                    />
                  )}
                  <span className="relative z-10">
                    {tab.label} ({tab.count})
                  </span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full lg:w-60 shrink-0">
            <Search className="w-3.5 h-3.5 text-on-surface-muted absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search queue..."
              aria-label="Search review queue"
              className="w-full rounded border border-outline bg-background pl-8 pr-3 py-1.5 text-[13px] text-on-surface placeholder:text-on-surface-muted focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
            />
          </div>
        </div>

        {filteredItems.length === 0 ? (
          <div className="p-10 text-center flex flex-col items-center gap-2">
            <div className="text-[14px] font-medium text-on-surface">No items match this view</div>
            <p className="text-[13px] text-on-surface-secondary max-w-sm">
              Try clearing your filter, or capture a new client thread using Manual Import or the Chrome Extension.
            </p>
            <div className="flex items-center gap-2 mt-2">
              <button
                type="button"
                onClick={() => {
                  setFilter('all');
                  setSearchQuery('');
                }}
                className="rounded border border-outline bg-surface px-3 py-1.5 text-[12px] font-medium text-on-surface hover:bg-surface-subtle"
              >
                Show All Items
              </button>
              <button
                type="button"
                onClick={() => {}}
                className="rounded bg-primary px-3 py-1.5 text-[12px] font-medium text-on-primary hover:bg-primary-hover"
              >
                Capture Thread
              </button>
            </div>
          </div>
        ) : (
          <div className="divide-y divide-outline">
            <AnimatePresence initial={false}>
            {filteredItems.map((item) => {
              const badge = getStateBadge(item.state);
              const candidateProjects = item.candidateProjectIds?.length
                ? state.projects.filter((p) => item.candidateProjectIds?.includes(p.id))
                : state.projects;
              const selectedProjId =
                selectedProjects[item.id] ?? item.matchedProjectId ?? candidateProjects[0]?.id ?? state.activeProjectId;

              return (
                <motion.article
                  key={item.id}
                  layout
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, x: -12 }}
                  transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                  className="p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-surface-subtle/50 transition-colors"
                >
                  <div className="flex flex-col gap-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      {item.state === 'failed' ? (
                        <span className="rounded bg-destructive-container px-2 py-0.5 text-on-destructive-container text-[12px] font-medium whitespace-nowrap">
                          {badge.label}
                        </span>
                      ) : (
                        <span
                          className={`rounded px-2 py-0.5 text-[12px] font-medium whitespace-nowrap ${
                            item.channel === 'Gmail'
                              ? 'bg-primary-container text-on-primary-container'
                              : 'bg-surface-subtle border border-outline text-on-surface-secondary'
                          }`}
                        >
                          {item.channel}
                        </span>
                      )}

                      <button
                        type="button"
                        onClick={() => openReviewDrawer(item)}
                        className="text-[13px] font-medium text-on-surface hover:text-primary text-left transition-colors"
                      >
                        {item.subject}
                      </button>

                      {item.state !== 'failed' && (
                        <span className={`rounded px-2 py-0.5 text-[12px] font-medium whitespace-nowrap ${badge.cls}`}>
                          {badge.label}
                        </span>
                      )}
                    </div>
                    <p className="text-[13px] text-on-surface-secondary">{item.summary}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {item.state === 'ready' && (
                      <>
                        <button
                          type="button"
                          onClick={() => openReviewDrawer(item)}
                          className="rounded border border-outline bg-surface px-3 py-1.5 text-[12px] font-medium text-on-surface hover:bg-surface-subtle whitespace-nowrap"
                        >
                          Inspect ({item.signals.length})
                        </button>
                        <button
                          type="button"
                          onClick={() => approveAndMergeInboxItem(item.id)}
                          className="rounded bg-primary px-3 py-1.5 text-[12px] font-medium text-on-primary hover:bg-primary-hover whitespace-nowrap"
                        >
                          Approve &amp; Merge
                        </button>
                        <button
                          type="button"
                          onClick={() => rejectInboxItem(item.id)}
                          className="rounded border border-outline px-3 py-1.5 text-[12px] font-medium text-on-surface-secondary hover:bg-surface-subtle whitespace-nowrap"
                        >
                          Reject
                        </button>
                      </>
                    )}

                    {item.state === 'matching' && (
                      <>
                        <select
                          aria-label={`Select project for ${item.subject}`}
                          value={selectedProjId}
                          onChange={(e) =>
                            setSelectedProjects((prev) => ({ ...prev, [item.id]: e.target.value }))
                          }
                          className="rounded border border-outline bg-background px-2.5 py-1.5 text-[13px] text-on-surface focus:border-primary focus:outline-none"
                        >
                          {candidateProjects.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.name}
                            </option>
                          ))}
                        </select>
                        <button
                          type="button"
                          onClick={() => assignInboxProject(item.id, selectedProjId)}
                          className="rounded bg-primary px-3 py-1.5 text-[12px] font-medium text-on-primary hover:bg-primary-hover whitespace-nowrap"
                        >
                          Assign
                        </button>
                      </>
                    )}

                    {item.state === 'new' && (
                      <>
                        <button
                          type="button"
                          onClick={() => handleExtractNow(item)}
                          disabled={extractingId === item.id}
                          className="inline-flex items-center gap-1.5 rounded border border-outline bg-surface px-3 py-1.5 text-[12px] font-medium text-on-surface hover:bg-surface-subtle whitespace-nowrap disabled:opacity-60"
                        >
                          {extractingId === item.id ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          ) : (
                            <Sparkles className="w-3.5 h-3.5 text-primary" />
                          )}
                          <span>{extractingId === item.id ? 'Extracting…' : 'Extract with AI'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleLocalFallbackExtract(item)}
                          className="rounded border border-outline bg-surface-subtle px-3 py-1.5 text-[12px] font-medium text-on-surface-secondary hover:text-on-surface whitespace-nowrap"
                        >
                          Quick Parse
                        </button>
                      </>
                    )}

                    {item.state === 'failed' && (
                      <button
                        type="button"
                        onClick={() => {
                          setUnlockItem(item);
                          setUnlockText(
                            'ERP export must deliver signed nightly CSV inventory snapshots\nConfirm retry interval if SOAP gateway returns HTTP 503'
                          );
                        }}
                        className="rounded border border-outline bg-surface px-3 py-1.5 text-[12px] font-medium text-on-surface hover:bg-surface-subtle whitespace-nowrap"
                      >
                        Re-upload
                      </button>
                    )}

                    {item.state === 'approved' && (
                      <span className="inline-flex items-center gap-1 rounded bg-confirmed-container px-3 py-1.5 text-[12px] font-medium text-on-confirmed-container whitespace-nowrap">
                        <Check className="w-3.5 h-3.5" />
                        <span>Approved</span>
                      </span>
                    )}
                  </div>
                </motion.article>
              );
            })}
            </AnimatePresence>
          </div>
        )}
      </section>

      {/* Review Drawer / Modal for Inspecting Extracted Signals */}
      <AnimatePresence>
      {activeReviewItem && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            className="fixed inset-0 bg-on-surface/35 backdrop-blur-[2px]"
            onClick={() => setActiveReviewItemId(null)}
          />
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-lg bg-surface border-l border-outline h-full flex flex-col shadow-raised"
          >
            <div className="p-4 border-b border-outline flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="text-[12px] font-medium text-on-surface-secondary">
                  {activeReviewItem.channel} · {activeReviewItem.sender} · {activeReviewItem.receivedAt}
                </div>
                <h2 className="text-[16px] font-semibold text-on-surface mt-0.5 leading-snug">
                  {activeReviewItem.subject}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveReviewItemId(null)}
                aria-label="Close review drawer"
                className="h-8 w-8 rounded flex items-center justify-center text-on-surface-secondary hover:bg-surface-subtle"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-5">
              <div>
                <h3 className="text-[12px] font-medium uppercase tracking-wider text-on-surface-secondary mb-2">
                  Source Message
                </h3>
                <pre className="whitespace-pre-wrap rounded border border-outline bg-background p-3 text-[13px] font-body text-on-surface leading-relaxed">
                  {activeReviewItem.rawBody || activeReviewItem.errorDetail || 'No raw text attached.'}
                </pre>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-[12px] font-medium uppercase tracking-wider text-on-surface-secondary">
                    Extracted Signals ({activeReviewItem.signals.length})
                  </h3>
                  {activeReviewItem.matchedProjectId && (
                    <span className="text-[12px] text-on-surface-secondary">
                      Target:{' '}
                      <strong className="text-on-surface">
                        {state.projects.find((p) => p.id === activeReviewItem.matchedProjectId)?.name}
                      </strong>
                    </span>
                  )}
                </div>

                {activeReviewItem.signals.length === 0 ? (
                  <p className="text-[13px] text-on-surface-secondary rounded border border-outline bg-surface-subtle p-3">
                    No signals extracted yet. Run extraction or unlock the failed file to review items.
                  </p>
                ) : (
                  <div className="flex flex-col gap-2">
                    {activeReviewItem.signals.map((sig) => {
                      const checked = selectedSignals[sig.id] ?? true;
                      return (
                        <label
                          key={sig.id}
                          className="rounded border border-outline bg-surface-subtle p-3 flex items-start gap-3 cursor-pointer"
                        >
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={(e) =>
                              setSelectedSignals((prev) => ({ ...prev, [sig.id]: e.target.checked }))
                            }
                            className="mt-1 rounded border-outline-strong text-primary focus:ring-primary"
                          />
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[13px] font-medium text-on-surface">{sig.title}</span>
                              <span className="font-mono text-[11px] text-on-surface-secondary shrink-0 tabular-nums">
                                {sig.hoursMin}–{sig.hoursMax}h
                              </span>
                            </div>
                            <p className="text-[12px] text-on-surface-secondary mt-0.5">{sig.detail}</p>
                          </div>
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            <div className="p-4 border-t border-outline bg-surface-subtle flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setActiveReviewItemId(null)}
                className="rounded border border-outline bg-surface px-3.5 py-2 text-[13px] font-medium text-on-surface hover:bg-background"
              >
                Close
              </button>
              {activeReviewItem.state !== 'approved' && activeReviewItem.signals.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    const chosen = activeReviewItem.signals
                      .filter((s) => selectedSignals[s.id] ?? true)
                      .map((s) => s.id);
                    approveAndMergeInboxItem(activeReviewItem.id, chosen);
                    setActiveReviewItemId(null);
                  }}
                  className="rounded bg-primary px-3.5 py-2 text-[13px] font-medium text-on-primary hover:bg-primary-hover"
                >
                  Approve &amp; Merge Selected
                </button>
              )}
            </div>
          </motion.div>
        </div>
      )}
      </AnimatePresence>

      {/* Recover Failed Attachment Modal */}
      <AnimatePresence>
      {unlockItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 bg-on-surface/40 backdrop-blur-[2px]"
            onClick={() => setUnlockItem(null)}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-lg rounded-lg border border-outline bg-surface p-5 shadow-raised flex flex-col gap-3"
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <h2 className="text-[16px] font-semibold text-on-surface">Recover Failed Attachment</h2>
                <p className="text-[13px] text-on-surface-secondary mt-0.5">{unlockItem.subject}</p>
              </div>
              <button
                type="button"
                onClick={() => setUnlockItem(null)}
                aria-label="Close modal"
                className="h-8 w-8 rounded flex items-center justify-center text-on-surface-secondary hover:bg-surface-subtle"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-[12px] text-on-destructive-container rounded bg-destructive-container px-3 py-2">
              {unlockItem.errorDetail}
            </p>
            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-medium text-on-surface">Paste unlocked document text (one requirement per line)</span>
              <textarea
                rows={5}
                value={unlockText}
                onChange={(e) => setUnlockText(e.target.value)}
                className="rounded border border-outline bg-background p-2.5 text-[13px] text-on-surface focus:border-primary focus:outline-none focus-visible:ring-2 focus-visible:ring-focus-ring"
              />
            </label>
            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setUnlockItem(null)}
                className="rounded border border-outline bg-surface px-3 py-1.5 text-[13px] font-medium text-on-surface hover:bg-surface-subtle"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  resolveFailedInboxItem(unlockItem.id, unlockText);
                  setUnlockItem(null);
                }}
                disabled={!unlockText.trim()}
                className="inline-flex items-center gap-1.5 rounded bg-primary px-3 py-1.5 text-[13px] font-medium text-on-primary hover:bg-primary-hover disabled:opacity-50"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Parse &amp; Queue</span>
              </button>
            </div>
          </motion.div>
        </div>
      )}
      </AnimatePresence>
        </>
      )}
    </WorkspaceShell>
  );
}
