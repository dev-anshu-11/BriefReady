import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Plus,
  Quote,
  RotateCcw,
  X,
} from 'lucide-react';
import {
  CLASSIFICATION_META,
  type ItemClassification,
  type ItemRecord,
  type ProjectDetailBundle,
  type RequirementType,
} from '../../types/domain';
import { briefApi } from '../../services/briefApi';
import { ClassBadge, EmptyStateCard, ModuleGuidance, ReviewStatePill, type ProjectTab } from './ui';

type FilterKey = 'all' | 'pending' | ItemClassification;

function HighlightedSourceText({
  content,
  quote,
}: {
  content: string;
  quote?: string;
}) {
  if (!quote) {
    return <p className="text-[14px] text-on-surface-secondary whitespace-pre-wrap leading-relaxed">{content}</p>;
  }
  const idx = content.indexOf(quote);
  if (idx === -1) {
    return <p className="text-[14px] text-on-surface-secondary whitespace-pre-wrap leading-relaxed">{content}</p>;
  }
  const before = content.slice(0, idx);
  const match = content.slice(idx, idx + quote.length);
  const after = content.slice(idx + quote.length);
  return (
    <p className="text-[14px] text-on-surface-secondary whitespace-pre-wrap leading-relaxed">
      {before}
      <mark className="rounded bg-unclear-container text-on-surface px-1 py-0.5 font-medium border border-unclear/40">
        {match}
      </mark>
      {after}
    </p>
  );
}

export function RequirementsView({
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
  const [filter, setFilter] = useState<FilterKey>('all');
  const [selectedItemId, setSelectedItemId] = useState<string | null>(bundle.items[0]?.id ?? null);
  const [manualOpen, setManualOpen] = useState(false);
  const [mTitle, setMTitle] = useState('');
  const [mStatement, setMStatement] = useState('');
  const [mClass, setMClass] = useState<ItemClassification>('unclear');
  const [mType, setMType] = useState<RequirementType>('functional');
  const [mSourceVerId, setMSourceVerId] = useState(bundle.sources[0]?.latestVersionId ?? '');
  const [mQuote, setMQuote] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const filteredItems = useMemo(() => {
    return bundle.items.filter((i) => {
      if (filter === 'all') return true;
      if (filter === 'pending') return i.reviewState === 'pending';
      return i.classification === filter;
    });
  }, [bundle.items, filter]);

  const selectedItem: ItemRecord | null = useMemo(() => {
    return (
      bundle.items.find((i) => i.id === selectedItemId) ??
      filteredItems[0] ??
      null
    );
  }, [bundle.items, filteredItems, selectedItemId]);

  const linkedSource = useMemo(() => {
    if (!selectedItem) return bundle.sources[0] ?? null;
    const span = selectedItem.evidence[0];
    if (!span) return bundle.sources[0] ?? null;
    return bundle.sources.find((s) => s.latestVersionId === span.sourceVersionId) ?? bundle.sources[0] ?? null;
  }, [selectedItem, bundle.sources]);

  const handleReview = async (itemId: string, reviewState: 'accepted' | 'rejected' | 'pending') => {
    setBusyId(itemId);
    setError(null);
    try {
      await briefApi.reviewItem(bundle.project.id, itemId, { reviewState });
      await onRefresh();
      onToast(
        reviewState === 'accepted'
          ? 'Item accepted for the brief.'
          : reviewState === 'rejected'
          ? 'Item rejected (recoverable anytime).'
          : 'Item restored to Needs Review.',
        reviewState === 'accepted' ? 'confirmed' : 'primary'
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update item.');
    } finally {
      setBusyId(null);
    }
  };

  const handleManualCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await briefApi.createManualItem(bundle.project.id, {
        title: mTitle,
        statement: mStatement || mTitle,
        classification: mClass,
        type: mType,
        sourceVersionId: mQuote.trim() ? mSourceVerId : undefined,
        evidenceQuote: mQuote.trim() || undefined,
      });
      setMTitle('');
      setMStatement('');
      setMQuote('');
      setManualOpen(false);
      await onRefresh();
      onToast('Manual item added as Needs Review.', 'confirmed');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create manual item.');
    }
  };

  const counts = {
    all: bundle.items.length,
    pending: bundle.items.filter((i) => i.reviewState === 'pending').length,
    confirmed: bundle.items.filter((i) => i.classification === 'confirmed').length,
    unclear: bundle.items.filter((i) => i.classification === 'unclear').length,
    missing_decision: bundle.items.filter((i) => i.classification === 'missing_decision').length,
    ai_insight: bundle.items.filter((i) => i.classification === 'ai_insight').length,
  };

  return (
    <div className="space-y-5">
      <ModuleGuidance
        title="2. Requirements & Evidence Review"
        what="Reviews every extracted item split into four honest classes: Confirmed, Unclear, Missing Decision, and AI Insight."
        why="Confirmed items require a verified client quote or approval record. Humans always review AI proposals before they enter the brief."
        next="Click an item to inspect its highlighted quote on the right, Accept or Reject it, then move to Clarify & Decide."
        primaryAction={
          <>
            <button
              type="button"
              onClick={() => setManualOpen((v) => !v)}
              className="min-h-[40px] inline-flex items-center gap-1.5 rounded-lg border border-outline-strong bg-surface px-3.5 py-2 text-[13px] font-medium text-on-surface hover:bg-surface-subtle"
            >
              <Plus className="w-4 h-4" />
              <span>Add manually</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigate('clarify')}
              className="min-h-[40px] inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-[13px] font-medium text-on-primary hover:bg-primary-hover"
            >
              Clarify &amp; Decide →
            </button>
          </>
        }
      />

      {error && (
        <div role="alert" className="rounded-lg border border-destructive/30 bg-destructive-container px-4 py-3 text-[13px] text-on-destructive-container">
          {error}
        </div>
      )}

      {manualOpen && (
        <form onSubmit={handleManualCreate} className="rounded-xl border border-outline bg-surface p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="font-headline text-[15px] font-semibold text-on-surface">Add manual item</h2>
            <button type="button" onClick={() => setManualOpen(false)} aria-label="Close manual item form" className="p-1 text-on-surface-secondary hover:text-on-surface">
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-[12px] font-medium text-on-surface">Title</span>
              <input
                type="text"
                required
                value={mTitle}
                onChange={(e) => setMTitle(e.target.value)}
                placeholder="e.g., Export orders to CSV"
                className="w-full h-9 rounded-lg border border-outline bg-background px-3 text-[13px] text-on-surface"
              />
            </label>
            <div className="grid grid-cols-2 gap-2">
              <label className="block space-y-1">
                <span className="text-[12px] font-medium text-on-surface">Class</span>
                <select
                  value={mClass}
                  onChange={(e) => setMClass(e.target.value as ItemClassification)}
                  className="w-full h-9 rounded-lg border border-outline bg-background px-2 text-[13px] text-on-surface"
                >
                  <option value="unclear">Unclear</option>
                  <option value="confirmed">Confirmed (needs quote)</option>
                  <option value="missing_decision">Missing Decision</option>
                  <option value="ai_insight">AI Insight</option>
                </select>
              </label>
              <label className="block space-y-1">
                <span className="text-[12px] font-medium text-on-surface">Type</span>
                <select
                  value={mType}
                  onChange={(e) => setMType(e.target.value as RequirementType)}
                  className="w-full h-9 rounded-lg border border-outline bg-background px-2 text-[13px] text-on-surface"
                >
                  <option value="functional">Functional</option>
                  <option value="non_functional">Non-functional</option>
                  <option value="constraint">Constraint</option>
                  <option value="business_rule">Business rule</option>
                  <option value="integration">Integration</option>
                </select>
              </label>
            </div>
          </div>
          <label className="block space-y-1">
            <span className="text-[12px] font-medium text-on-surface">Statement</span>
            <textarea
              rows={2}
              value={mStatement}
              onChange={(e) => setMStatement(e.target.value)}
              placeholder="Clear description of the requirement or open gap."
              className="w-full rounded-lg border border-outline bg-background p-2.5 text-[13px] text-on-surface"
            />
          </label>
          {bundle.sources.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <label className="block space-y-1">
                <span className="text-[12px] font-medium text-on-surface">Evidence source (required if Confirmed)</span>
                <select
                  value={mSourceVerId}
                  onChange={(e) => setMSourceVerId(e.target.value)}
                  className="w-full h-9 rounded-lg border border-outline bg-background px-2 text-[13px] text-on-surface"
                >
                  {bundle.sources.map((s) => (
                    <option key={s.latestVersionId} value={s.latestVersionId}>
                      {s.title} ({s.origin})
                    </option>
                  ))}
                </select>
              </label>
              <label className="block space-y-1">
                <span className="text-[12px] font-medium text-on-surface">Exact quote from source</span>
                <input
                  type="text"
                  value={mQuote}
                  onChange={(e) => setMQuote(e.target.value)}
                  placeholder="Paste verbatim substring"
                  className="w-full h-9 rounded-lg border border-outline bg-background px-3 text-[13px] text-on-surface"
                />
              </label>
            </div>
          )}
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setManualOpen(false)} className="h-9 rounded-lg border border-outline px-3 text-[13px] text-on-surface-secondary">
              Cancel
            </button>
            <button type="submit" className="h-9 rounded-lg bg-primary px-4 text-[13px] font-medium text-on-primary hover:bg-primary-hover">
              Save item
            </button>
          </div>
        </form>
      )}

      {/* Filter Pills */}
      <div className="flex flex-wrap items-center gap-2">
        {(
          [
            ['all', `All (${counts.all})`],
            ['pending', `Needs Review (${counts.pending})`],
            ['confirmed', `Confirmed (${counts.confirmed})`],
            ['unclear', `Unclear (${counts.unclear})`],
            ['missing_decision', `Missing Decisions (${counts.missing_decision})`],
            ['ai_insight', `AI Insights (${counts.ai_insight})`],
          ] as Array<[FilterKey, string]>
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setFilter(key)}
            className={`h-9 rounded-lg px-3 text-[13px] font-medium border transition-colors ${
              filter === key
                ? 'bg-primary text-on-primary border-primary'
                : 'bg-surface text-on-surface-secondary border-outline hover:bg-surface-subtle hover:text-on-surface'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Split Workspace: Items List (Left) + Source Evidence Highlighter (Right) */}
      {bundle.items.length === 0 ? (
        <EmptyStateCard
          title="No requirements extracted yet"
          description="Add a client source and click Analyze sources to extract classified items with verified evidence."
          actionLabel="Go to Sources"
          onAction={() => onNavigate('sources')}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left: Item list */}
          <div className="lg:col-span-7 space-y-2.5">
            {filteredItems.map((item) => {
              const isSelected = selectedItem?.id === item.id;
              const verifiedSpan = item.evidence.find((e) => e.verified);
              return (
                <article
                  key={item.id}
                  onClick={() => setSelectedItemId(item.id)}
                  className={`cursor-pointer rounded-xl border p-4 transition-colors space-y-2.5 ${
                    isSelected
                      ? 'border-primary bg-primary-container/25'
                      : 'border-outline bg-surface hover:border-outline-strong'
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[12px] font-semibold text-on-surface-secondary">
                        {item.code}
                      </span>
                      <ClassBadge classification={item.classification} />
                      <ReviewStatePill state={item.reviewState} />
                    </div>
                    {item.analysisMode === 'precomputed_demo' && (
                      <span className="text-[11px] text-on-surface-muted">Precomputed Demo</span>
                    )}
                    {item.analysisMode === 'local_rule_based' && (
                      <span className="text-[11px] text-on-surface-muted">Local Rule Draft</span>
                    )}
                  </div>

                  <div>
                    <h3 className="text-[15px] font-semibold text-on-surface">{item.title}</h3>
                    <p className="text-[13px] text-on-surface-secondary mt-0.5 leading-relaxed">
                      {item.statement}
                    </p>
                  </div>

                  {verifiedSpan ? (
                    <div className="flex items-start gap-2 rounded-lg bg-surface-subtle border border-outline px-3 py-2 text-[12px] text-on-surface-secondary">
                      <Quote className="w-3.5 h-3.5 text-confirmed shrink-0 mt-0.5" />
                      <div className="min-w-0">
                        <span className="text-on-confirmed-container font-medium">Verified quote:</span>{' '}
                        “{verifiedSpan.quote}”
                      </div>
                    </div>
                  ) : item.approvalRecordId ? (
                    <div className="flex items-center gap-1.5 text-[12px] text-on-confirmed-container font-medium">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Confirmed by recorded decision approval.</span>
                    </div>
                  ) : (
                    <div className="text-[12px] text-on-surface-muted italic">
                      {item.classification === 'missing_decision'
                        ? 'No quote claimed — this choice is missing from the source.'
                        : 'No source quote attached.'}
                    </div>
                  )}

                  {item.conflictWithItemIds.length > 0 && (
                    <div className="inline-flex items-center gap-1.5 rounded-md bg-destructive-container px-2.5 py-1 text-[12px] text-on-destructive-container font-medium">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      <span>Potential contradiction flagged — resolve before baseline.</span>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-outline/60">
                    <span className="text-[12px] text-on-surface-muted">
                      {CLASSIFICATION_META[item.classification].helper}
                    </span>
                    <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                      {item.reviewState !== 'accepted' && (
                        <button
                          type="button"
                          disabled={busyId === item.id}
                          onClick={() => handleReview(item.id, 'accepted')}
                          className="h-8 inline-flex items-center gap-1 rounded-md bg-confirmed px-2.5 text-[12px] font-medium text-white hover:opacity-90"
                        >
                          <Check className="w-3.5 h-3.5" /> Accept
                        </button>
                      )}
                      {item.reviewState !== 'rejected' ? (
                        <button
                          type="button"
                          disabled={busyId === item.id}
                          onClick={() => handleReview(item.id, 'rejected')}
                          className="h-8 inline-flex items-center gap-1 rounded-md border border-outline-strong bg-surface px-2.5 text-[12px] font-medium text-on-surface-secondary hover:text-destructive"
                        >
                          <X className="w-3.5 h-3.5" /> Reject
                        </button>
                      ) : (
                        <button
                          type="button"
                          disabled={busyId === item.id}
                          onClick={() => handleReview(item.id, 'pending')}
                          className="h-8 inline-flex items-center gap-1 rounded-md border border-outline-strong bg-surface px-2.5 text-[12px] font-medium text-on-surface"
                        >
                          <RotateCcw className="w-3.5 h-3.5" /> Restore
                        </button>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Right: Sticky Source Evidence Panel */}
          <aside className="lg:col-span-5 lg:sticky lg:top-20 rounded-xl border border-outline bg-surface p-5 space-y-3">
            <div className="flex items-center justify-between gap-2 border-b border-outline pb-2.5">
              <h2 className="font-headline text-[15px] font-semibold text-on-surface">
                Evidence in Source
              </h2>
              {selectedItem && <span className="font-mono text-[12px] text-primary">{selectedItem.code}</span>}
            </div>

            {selectedItem && (
              <div className="text-[13px] text-on-surface-secondary space-y-1">
                <div className="font-medium text-on-surface">{selectedItem.title}</div>
                <p><strong>Why classified this way:</strong> {selectedItem.reason}</p>
              </div>
            )}

            {linkedSource ? (
              <div className="rounded-lg border border-outline bg-surface-subtle p-4 space-y-2">
                <div className="flex items-center justify-between gap-2 text-[12px]">
                  <span className="font-semibold text-on-surface truncate">{linkedSource.title}</span>
                  <span className="rounded bg-surface border border-outline px-1.5 py-0.5 text-[11px] text-on-surface-secondary shrink-0">
                    {linkedSource.origin}
                  </span>
                </div>
                <HighlightedSourceText
                  content={linkedSource.content}
                  quote={selectedItem?.evidence.find((e) => e.verified)?.quote}
                />
                {selectedItem?.evidence.find((e) => e.verified) && (
                  <div className="text-[11px] font-mono text-on-confirmed-container pt-1 border-t border-outline/60">
                    Verified exact match · offsets {selectedItem.evidence[0].startOffset}–{selectedItem.evidence[0].endOffset}
                  </div>
                )}
              </div>
            ) : (
              <p className="text-[13px] text-on-surface-muted">No source document linked.</p>
            )}
          </aside>
        </div>
      )}
    </div>
  );
}
