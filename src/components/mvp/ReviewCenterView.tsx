import { Check, Inbox, Mail, Puzzle, ShieldCheck, Webhook, X } from 'lucide-react';
import type { ProjectDetailBundle } from '../../types/domain';
import { briefApi } from '../../services/briefApi';
import { ClassBadge, EmptyStateCard, ModuleGuidance, type ProjectTab } from './ui';

export function ReviewCenterView({
  bundle,
  onOpenProjectTab,
  onRefresh,
  onToast,
}: {
  bundle: ProjectDetailBundle | null;
  onOpenProjectTab: (projectId: string, tab: ProjectTab) => void;
  onRefresh: () => Promise<void>;
  onToast: (msg: string, tone?: 'confirmed' | 'unclear' | 'destructive' | 'primary') => void;
}) {
  const pendingItems = bundle?.items.filter((i) => i.reviewState === 'pending') ?? [];
  const pendingChanges = bundle?.changes.filter((c) => c.status === 'pending') ?? [];
  const clientComments = bundle?.sources.filter((s) => s.type === 'client_comment') ?? [];

  const handleItemDecision = async (itemId: string, reviewState: 'accepted' | 'rejected') => {
    if (!bundle) return;
    await briefApi.reviewItem(bundle.project.id, itemId, { reviewState });
    await onRefresh();
    onToast(reviewState === 'accepted' ? 'Proposal accepted.' : 'Proposal rejected.', reviewState === 'accepted' ? 'confirmed' : 'primary');
  };

  const handleChangeDecision = async (changeId: string, status: 'approved' | 'rejected') => {
    if (!bundle) return;
    await briefApi.reviewChange(bundle.project.id, changeId, status);
    await onRefresh();
    onToast(`Scope change ${status}.`, status === 'approved' ? 'confirmed' : 'primary');
  };

  return (
    <div className="space-y-6">
      <ModuleGuidance
        title="Review Center (Review Mode)"
        what="Central human approval queue for incoming client comments, AI item proposals, and scope change requests."
        why="Nothing approved ever changes automatically. Scope changes must be reviewed individually — never bulk-approved."
        next={
          pendingItems.length > 0 || pendingChanges.length > 0
            ? 'Accept or reject each pending proposal below.'
            : 'All proposals are reviewed. Open any project to continue scoping.'
        }
      />

      {/* Connector Status Cards (Honest Status — FR-INT-001/004) */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          { name: 'Client Review Links', status: 'Live & Active', detail: 'Expiring, revocable hashed links', Icon: ShieldCheck, ready: true },
          { name: 'Chrome Extension (MV3)', status: 'Ready in extension/', detail: 'Load unpacked in Chrome / Edge', Icon: Puzzle, ready: true },
          { name: 'Gmail (Read-only)', status: 'Planned (OAuth)', detail: 'Requires Google OAuth credentials', Icon: Mail, ready: false },
          { name: 'Outlook / Slack', status: 'Planned (OAuth)', detail: 'Requires tenant app registration', Icon: Webhook, ready: false },
        ].map((conn) => (
          <div key={conn.name} className="rounded-xl border border-outline bg-surface p-4 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <conn.Icon className={`w-4 h-4 ${conn.ready ? 'text-confirmed' : 'text-on-surface-muted'}`} />
              <span
                className={`rounded px-2 py-0.5 text-[11px] font-medium ${
                  conn.ready
                    ? 'bg-confirmed-container text-on-confirmed-container'
                    : 'bg-missing-container text-on-missing-container'
                }`}
              >
                {conn.status}
              </span>
            </div>
            <div className="font-semibold text-[14px] text-on-surface">{conn.name}</div>
            <p className="text-[12px] text-on-surface-secondary">{conn.detail}</p>
          </div>
        ))}
      </section>

      {!bundle ? (
        <EmptyStateCard
          title="Select a project to inspect its review queue"
          description="Open a project from the Projects list to review pending AI proposals, client comments, and scope changes."
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
          {/* Pending AI Proposals */}
          <section className="rounded-xl border border-outline bg-surface p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-headline text-[16px] font-semibold text-on-surface flex items-center gap-2">
                <Inbox className="w-4 h-4 text-primary" />
                Pending AI Proposals ({pendingItems.length})
              </h2>
              <button
                type="button"
                onClick={() => onOpenProjectTab(bundle.project.id, 'requirements')}
                className="text-[12px] font-medium text-primary hover:underline"
              >
                Open full evidence view →
              </button>
            </div>
            {pendingItems.length === 0 ? (
              <p className="text-[13px] text-on-surface-muted">No pending proposals in {bundle.project.name}.</p>
            ) : (
              pendingItems.map((item) => (
                <div key={item.id} className="rounded-lg border border-outline bg-surface-subtle p-3.5 space-y-2 text-[13px]">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-[11px] text-on-surface-muted">{item.code}</span>
                    <ClassBadge classification={item.classification} />
                  </div>
                  <div className="font-semibold text-on-surface">{item.title}</div>
                  <div className="flex gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => handleItemDecision(item.id, 'accepted')}
                      className="h-7 px-2.5 rounded bg-confirmed text-white text-[12px] font-medium inline-flex items-center gap-1"
                    >
                      <Check className="w-3 h-3" /> Accept
                    </button>
                    <button
                      type="button"
                      onClick={() => handleItemDecision(item.id, 'rejected')}
                      className="h-7 px-2.5 rounded border border-outline-strong bg-surface text-on-surface-secondary text-[12px] inline-flex items-center gap-1"
                    >
                      <X className="w-3 h-3" /> Reject
                    </button>
                  </div>
                </div>
              ))
            )}
          </section>

          {/* Scope Changes & Client Comments */}
          <div className="space-y-5">
            <section className="rounded-xl border border-outline bg-surface p-5 space-y-3">
              <h2 className="font-headline text-[16px] font-semibold text-on-surface">
                Scope Change Proposals ({pendingChanges.length})
              </h2>
              <p className="text-[12px] text-on-surface-secondary">
                Individual review required (bulk approval disabled by policy).
              </p>
              {pendingChanges.length === 0 ? (
                <p className="text-[13px] text-on-surface-muted">No pending scope changes.</p>
              ) : (
                pendingChanges.map((chg) => (
                  <div key={chg.id} className="rounded-lg border border-outline bg-surface-subtle p-3.5 space-y-2 text-[13px]">
                    <div className="font-semibold text-on-surface">{chg.title}</div>
                    <p className="text-on-surface-secondary">{chg.proposedValue}</p>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => handleChangeDecision(chg.id, 'approved')}
                        className="h-7 px-2.5 rounded bg-confirmed text-white text-[12px] font-medium"
                      >
                        Approve Change
                      </button>
                      <button
                        type="button"
                        onClick={() => handleChangeDecision(chg.id, 'rejected')}
                        className="h-7 px-2.5 rounded border border-outline-strong bg-surface text-on-surface-secondary text-[12px]"
                      >
                        Reject
                      </button>
                    </div>
                  </div>
                ))
              )}
            </section>

            <section className="rounded-xl border border-outline bg-surface p-5 space-y-3">
              <h2 className="font-headline text-[16px] font-semibold text-on-surface">
                External Client Review Comments ({clientComments.length})
              </h2>
              {clientComments.length === 0 ? (
                <p className="text-[13px] text-on-surface-muted">
                  Comments sent via shared `/review/:token` links appear here as Client-origin sources.
                </p>
              ) : (
                clientComments.map((c) => (
                  <div key={c.id} className="rounded-lg border border-outline bg-surface-subtle p-3 text-[13px] space-y-1">
                    <div className="font-semibold text-on-surface">{c.title}</div>
                    <p className="text-on-surface-secondary">{c.content}</p>
                    <button
                      type="button"
                      onClick={() => onOpenProjectTab(bundle.project.id, 'sources')}
                      className="text-[12px] font-medium text-primary hover:underline"
                    >
                      Open in Sources to analyze →
                    </button>
                  </div>
                ))
              )}
            </section>
          </div>
        </div>
      )}
    </div>
  );
}
