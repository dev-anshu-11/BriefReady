import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Eye, Share2, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { THUMB_VELOCE } from '../data/seedData';
import { IllustrativeBanner } from './StudioArt';
import { WorkspaceShell } from './WorkspaceShell';

export function ClientPortalView() {
  const {
    state,
    activeProject,
    setActiveProjectId,
    toggleClientApproval,
    addInboxItem,
    showToast,
  } = useApp();

  const [shareOpen, setShareOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [changeOpen, setChangeOpen] = useState(false);
  const [changeText, setChangeText] = useState('');
  const [slaAnswer, setSlaAnswer] = useState<string | null>(null);
  const [podAnswer, setPodAnswer] = useState<string | null>(null);

  const shareUrl = `https://app.briefready.io/review/${activeProject.id.replace('proj-', '')}-94a2-8c1e`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
    } catch {
      // Fallback still toggles visual confirmation
    }
    setCopied(true);
    showToast('Secure review link copied to clipboard.', 'confirmed');
    window.setTimeout(() => setCopied(false), 2000);
  };

  const handleChangeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const note = changeText.trim();
    if (!note) return;
    addInboxItem({
      channel: 'Browser Extension',
      subject: `Client Change Request — ${activeProject.name}`,
      sender: activeProject.client,
      state: 'ready',
      matchedProjectId: activeProject.id,
      confidence: 100,
      summary: `Submitted via Client Review Portal · Scope adjustment requested for ${activeProject.name}.`,
      rawBody: note,
      signals: [
        {
          id: `chg-${Date.now()}`,
          code: 'CHG-01',
          title: note.slice(0, 64),
          detail: note,
          status: 'scope_change',
          hoursMin: 8,
          hoursMax: 16,
          complexity: 'Medium',
          accepted: true,
        },
      ],
    });
    setChangeText('');
    setChangeOpen(false);
    showToast('Change request submitted to the Communication Inbox.', 'primary');
  };

  const deliverables = [
    {
      title: 'Real-Time Dispatch Board',
      detail: 'Live driver status, route assignment, and SLA countdowns.',
      status: 'Confirmed' as const,
    },
    {
      title: 'OIDC / SSO Authentication',
      detail: 'Okta / Azure AD single sign-on with dispatcher & supervisor roles.',
      status: 'Confirmed' as const,
    },
    {
      title: 'Explicit Exclusions',
      detail: 'Native offline iOS/Android app & live SIEM streaming are deferred to Phase 2.',
      status: 'Excluded' as const,
    },
  ];

  const openDecisionCount = (slaAnswer ? 0 : 1) + (podAnswer ? 0 : 1);

  return (
    <WorkspaceShell
      headerTitle="Client Review Portal"
      headerBadge="Client View Isolation · Internal notes hidden"
      headerActions={
        <select
          aria-label="Select project brief"
          value={activeProject.id}
          onChange={(e) => {
            setActiveProjectId(e.target.value);
            setSlaAnswer(null);
            setPodAnswer(null);
          }}
          className="h-8 rounded border border-outline bg-background px-2.5 text-[13px] font-medium text-on-surface"
        >
          {state.projects.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      }
    >
      <IllustrativeBanner
        compact
        kicker="Client Sign-Off Workspace"
        title="Client Review Portal"
        description="Present clean, jargon-free deliverables and open decisions for stakeholder approval while keeping internal notes strictly isolated."
        imageSrc={THUMB_VELOCE}
        imageAlt="Modern express client approval flow with structured deliverable blocks"
        metaItems={[`Project: ${activeProject.name}`, `${activeProject.baselineVersion} baseline`, `${openDecisionCount} open decision${openDecisionCount === 1 ? '' : 's'}`]}
        actions={
          <button
            type="button"
            onClick={() => setShareOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-lg bg-gradient-to-r from-primary to-accent-indigo px-4 py-2 text-[12px] font-medium text-white shadow-sm hover:opacity-95 whitespace-nowrap shrink-0 transition-opacity"
          >
            <Share2 className="w-3.5 h-3.5" />
            <span>Share Secure Review Link</span>
          </button>
        }
      />

      {/* Client Portal Isolation Banner */}
      <div className="rounded-lg bg-primary-container/65 border border-primary/20 px-4 py-2.5 flex items-center gap-2 text-on-primary-container">
        <Eye className="w-[18px] h-[18px] shrink-0" />
        <span className="text-[13px] font-medium">
          External Client Review Preview — Internal developer notes &amp; organization memory are strictly excluded.
        </span>
      </div>

      <div className="max-w-4xl w-full mx-auto flex flex-col gap-5">
        {/* Client Header Card */}
        <section className="rounded-md border border-outline bg-surface p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-card">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span className="font-mono text-[12px] font-medium text-on-surface-secondary">
                BRIEF {activeProject.baselineVersion.toUpperCase()}
              </span>
              <span
                className={`rounded px-2 py-0.5 text-[12px] font-medium ${
                  activeProject.clientApproved
                    ? 'bg-confirmed-container text-on-confirmed-container'
                    : 'bg-unclear-container text-on-unclear-container'
                }`}
              >
                {activeProject.clientApproved ? 'Client Approved' : 'Awaiting Client Approval'}
              </span>
            </div>
            <h1 className="text-[24px] leading-8 tracking-tight font-semibold text-on-surface">
              {activeProject.name} — Scope &amp; Brief Review
            </h1>
            <p className="text-[13px] text-on-surface-secondary mt-1">
              Prepared for {activeProject.client} · Owner: {activeProject.owner}
            </p>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <motion.button
              type="button"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.14 }}
              onClick={() => toggleClientApproval(activeProject.id)}
              className="inline-flex items-center gap-1.5 rounded bg-confirmed px-3.5 py-2 text-[13px] font-medium text-on-primary hover:opacity-90 whitespace-nowrap transition-opacity"
            >
              <CheckCircle2 className="w-[18px] h-[18px]" />
              <span>{activeProject.clientApproved ? 'Reopen Scope' : 'Approve Scope'}</span>
            </motion.button>
            <motion.button
              type="button"
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.98 }}
              transition={{ duration: 0.14 }}
              onClick={() => setChangeOpen(true)}
              className="inline-flex items-center gap-1.5 rounded border border-outline bg-surface px-3.5 py-2 text-[13px] font-medium text-on-surface hover:bg-surface-subtle whitespace-nowrap transition-colors"
            >
              <span>Request Change</span>
            </motion.button>
          </div>
        </section>

        {/* Confirmed Scope Summary */}
        <section className="rounded-md border border-outline bg-surface p-5 flex flex-col gap-3 shadow-card">
          <h2 className="text-[16px] font-semibold text-on-surface">1. Confirmed Deliverables (Phase 1)</h2>
          <ul className="divide-y divide-outline text-[13px]">
            {deliverables.map((item) => (
              <li key={item.title} className="py-2.5 flex items-center justify-between gap-3">
                <div>
                  <span className="font-medium text-on-surface">{item.title}</span>
                  <p className="text-on-surface-secondary mt-0.5">{item.detail}</p>
                </div>
                <span
                  className={`rounded px-2 py-0.5 text-[12px] font-medium shrink-0 ${
                    item.status === 'Confirmed'
                      ? 'bg-confirmed-container text-on-confirmed-container'
                      : 'bg-surface-subtle border border-outline text-on-surface-secondary'
                  }`}
                >
                  {item.status}
                </span>
              </li>
            ))}
          </ul>
        </section>

        {/* Open Client Questions */}
        <section className="rounded-md border border-outline bg-surface p-5 flex flex-col gap-3 shadow-card">
          <h2 className="text-[16px] font-semibold text-on-surface">
            2. Open Decisions Needing Your Input ({openDecisionCount})
          </h2>

          <div className="rounded border border-outline bg-surface-subtle p-4 flex flex-col gap-2">
            <div className="text-[13px] font-medium text-on-surface">
              Q1: Should SMS SLA alerts fire at 10 minutes or 15 minutes before scheduled arrival?
            </div>
            <div className="flex flex-wrap gap-2 mt-1">
              <button
                type="button"
                onClick={() => {
                  setSlaAnswer('10 minutes before arrival');
                  showToast('Decision Q1 recorded.', 'confirmed');
                }}
                className={`rounded border px-3 py-1 text-[12px] font-medium transition-colors ${
                  slaAnswer === '10 minutes before arrival'
                    ? 'border-primary bg-primary-container text-on-primary-container'
                    : 'border-outline bg-surface text-on-surface hover:border-primary'
                }`}
              >
                Select: 10 minutes
              </button>
              <button
                type="button"
                onClick={() => {
                  setSlaAnswer('15 minutes before arrival');
                  showToast('Decision Q1 recorded.', 'confirmed');
                }}
                className={`rounded border px-3 py-1 text-[12px] font-medium transition-colors ${
                  slaAnswer === '15 minutes before arrival'
                    ? 'border-primary bg-primary-container text-on-primary-container'
                    : 'border-outline bg-surface text-on-surface hover:border-primary'
                }`}
              >
                Select: 15 minutes
              </button>
            </div>
            {slaAnswer && (
              <div className="text-[13px] text-on-surface-secondary mt-0.5">
                <span className="text-confirmed font-medium">Recorded:</span> {slaAnswer}
              </div>
            )}
          </div>

          <div className="rounded border border-outline bg-surface-subtle p-4 flex flex-col gap-2">
            <div className="text-[13px] font-medium text-on-surface">
              Q2: Should drivers capture Proof-of-Delivery photos via mobile web or an offline-first app?
            </div>
            <div className="flex flex-wrap gap-2 mt-1">
              <button
                type="button"
                onClick={() => {
                  setPodAnswer('Mobile web upload (Phase 1)');
                  showToast('Decision Q2 recorded.', 'confirmed');
                }}
                className={`rounded border px-3 py-1 text-[12px] font-medium transition-colors ${
                  podAnswer === 'Mobile web upload (Phase 1)'
                    ? 'border-primary bg-primary-container text-on-primary-container'
                    : 'border-outline bg-surface text-on-surface hover:border-primary'
                }`}
              >
                Select: Mobile web upload
              </button>
              <button
                type="button"
                onClick={() => {
                  setPodAnswer('Offline native app (Phase 2 scope delta)');
                  showToast('Decision Q2 recorded.', 'confirmed');
                }}
                className={`rounded border px-3 py-1 text-[12px] font-medium transition-colors ${
                  podAnswer === 'Offline native app (Phase 2 scope delta)'
                    ? 'border-primary bg-primary-container text-on-primary-container'
                    : 'border-outline bg-surface text-on-surface hover:border-primary'
                }`}
              >
                Select: Offline native app
              </button>
            </div>
            {podAnswer && (
              <div className="text-[13px] text-on-surface-secondary mt-0.5">
                <span className="text-confirmed font-medium">Recorded:</span> {podAnswer}
              </div>
            )}
          </div>
        </section>
      </div>

      {/* Share Link Modal */}
      <AnimatePresence>
      {shareOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 bg-on-surface/40 backdrop-blur-[2px]"
            onClick={() => setShareOpen(false)}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-md rounded-md border border-outline bg-surface p-4 shadow-raised"
          >
            <div className="flex items-center justify-between pb-3 border-b border-outline">
              <h2 className="text-[16px] font-semibold text-on-surface">Share Client Review Link</h2>
              <button
                type="button"
                onClick={() => setShareOpen(false)}
                aria-label="Close share modal"
                className="text-on-surface-secondary hover:text-on-surface"
              >
                <X className="w-[18px] h-[18px]" />
              </button>
            </div>
            <div className="py-4 flex flex-col gap-3">
              <p className="text-[13px] text-on-surface-secondary">
                Anyone with this token-scoped link can view confirmed scope and answer open decisions. Internal notes remain hidden.
              </p>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  readOnly
                  value={shareUrl}
                  aria-label="Secure review link"
                  className="flex-1 min-w-0 rounded border border-outline bg-background px-2.5 py-1.5 font-mono text-[12px] text-on-surface"
                />
                <button
                  type="button"
                  onClick={handleCopy}
                  className="rounded bg-primary px-3 py-1.5 text-[12px] font-medium text-on-primary hover:bg-primary-hover shrink-0"
                >
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
      </AnimatePresence>

      {/* Request Change Modal */}
      <AnimatePresence>
      {changeOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 bg-on-surface/40 backdrop-blur-[2px]"
            onClick={() => setChangeOpen(false)}
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-md rounded-md border border-outline bg-surface p-4 shadow-raised"
          >
            <div className="flex items-center justify-between pb-3 border-b border-outline">
              <h2 className="text-[16px] font-semibold text-on-surface">Request Scope Adjustment</h2>
              <button
                type="button"
                onClick={() => setChangeOpen(false)}
                aria-label="Close change request modal"
                className="text-on-surface-secondary hover:text-on-surface"
              >
                <X className="w-[18px] h-[18px]" />
              </button>
            </div>
            <form onSubmit={handleChangeSubmit} className="py-3 flex flex-col gap-3">
              <textarea
                rows={3}
                required
                value={changeText}
                onChange={(e) => setChangeText(e.target.value)}
                placeholder="Describe the change or clarification needed..."
                className="rounded border border-outline bg-background px-3 py-2 text-[13px] text-on-surface focus:border-primary focus:outline-none"
              />
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setChangeOpen(false)}
                  className="rounded border border-outline px-3 py-1.5 text-[12px] font-medium text-on-surface-secondary hover:bg-surface-subtle"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded bg-primary px-3 py-1.5 text-[12px] font-medium text-on-primary hover:bg-primary-hover"
                >
                  Submit Feedback
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
      </AnimatePresence>
    </WorkspaceShell>
  );
}
