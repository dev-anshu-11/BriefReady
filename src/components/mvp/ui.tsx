import {
  AlertCircle,
  CheckCircle2,
  ClipboardCheck,
  FileText,
  FlaskConical,
  HelpCircle,
  Lightbulb,
  MessageSquare,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  Upload,
} from 'lucide-react';
import {
  CLASSIFICATION_META,
  type ItemClassification,
  type ProjectCounts,
  type ReviewState,
} from '../../types/domain';

export function ClassBadge({
  classification,
  showHelper = false,
}: {
  classification: ItemClassification;
  showHelper?: boolean;
}) {
  const meta = CLASSIFICATION_META[classification];
  const styleMap: Record<ItemClassification, { cls: string; Icon: typeof CheckCircle2 }> = {
    confirmed: {
      cls: 'bg-confirmed-container text-on-confirmed-container border-confirmed/25',
      Icon: CheckCircle2,
    },
    unclear: {
      cls: 'bg-unclear-container text-on-unclear-container border-unclear/25',
      Icon: AlertCircle,
    },
    missing_decision: {
      cls: 'bg-missing-container text-on-missing-container border-outline-strong',
      Icon: HelpCircle,
    },
    ai_insight: {
      cls: 'bg-primary-container text-on-primary-container border-primary/25',
      Icon: Lightbulb,
    },
  };
  const { cls, Icon } = styleMap[classification];

  return (
    <span
      title={meta.helper}
      className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-[12px] font-medium whitespace-nowrap ${cls}`}
    >
      <Icon className="w-3.5 h-3.5 shrink-0" />
      <span>{meta.shortLabel}</span>
      {showHelper && <span className="font-normal opacity-80 hidden sm:inline">· {meta.helper}</span>}
    </span>
  );
}

export function ReviewStatePill({ state }: { state: ReviewState }) {
  const styles: Record<ReviewState, string> = {
    pending: 'bg-unclear-container/70 text-on-unclear-container border-unclear/20',
    accepted: 'bg-confirmed-container/70 text-on-confirmed-container border-confirmed/20',
    rejected: 'bg-destructive-container/70 text-on-destructive-container border-destructive/20',
    superseded: 'bg-missing-container text-on-missing-container border-outline',
  };
  const labels: Record<ReviewState, string> = {
    pending: 'Needs Review',
    accepted: 'Accepted',
    rejected: 'Rejected',
    superseded: 'Superseded',
  };
  return (
    <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-medium ${styles[state]}`}>
      {labels[state]}
    </span>
  );
}

export function ModuleGuidance({
  title,
  what,
  why,
  next,
  primaryAction,
}: {
  title: string;
  what: string;
  why: string;
  next: string;
  primaryAction?: React.ReactNode;
}) {
  return (
    <section className="rounded-xl border border-outline bg-surface p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
      <div className="space-y-1.5 max-w-3xl">
        <h1 className="font-headline text-[22px] sm:text-[26px] font-bold tracking-tight text-on-surface leading-tight">
          {title}
        </h1>
        <p className="text-[14px] text-on-surface-secondary leading-relaxed">
          <strong className="text-on-surface font-medium">What this does:</strong> {what}{' '}
          <strong className="text-on-surface font-medium">Why it matters:</strong> {why}
        </p>
        <p className="text-[13px] text-primary font-medium">
          Next step: {next}
        </p>
      </div>
      {primaryAction && <div className="shrink-0 flex flex-wrap items-center gap-2">{primaryAction}</div>}
    </section>
  );
}

export type ProjectTab =
  | 'overview'
  | 'sources'
  | 'requirements'
  | 'clarify'
  | 'brief'
  | 'governance'
  | 'handoff';

export function WorkflowStepper({
  activeTab,
  onSelect,
  counts,
}: {
  activeTab: ProjectTab;
  onSelect: (tab: ProjectTab) => void;
  counts: ProjectCounts;
}) {
  const steps: Array<{
    id: ProjectTab;
    label: string;
    short: string;
    Icon: typeof Upload;
    done: boolean;
    badge?: string;
  }> = [
    {
      id: 'sources',
      label: '1. Sources',
      short: 'Sources',
      Icon: Upload,
      done: counts.sources > 0,
      badge: counts.sources > 0 ? String(counts.sources) : undefined,
    },
    {
      id: 'requirements',
      label: '2. Requirements',
      short: 'Review',
      Icon: ClipboardCheck,
      done: counts.itemsTotal > 0 && counts.pendingReview === 0,
      badge: counts.pendingReview > 0 ? `${counts.pendingReview} new` : counts.itemsTotal > 0 ? String(counts.itemsTotal) : undefined,
    },
    {
      id: 'clarify',
      label: '3. Clarify & Decide',
      short: 'Clarify',
      Icon: MessageSquare,
      done: counts.itemsTotal > 0 && counts.questionsBlocking === 0,
      badge: counts.questionsBlocking > 0 ? `${counts.questionsBlocking} open` : undefined,
    },
    {
      id: 'brief',
      label: '4. Project Brief',
      short: 'Brief',
      Icon: FileText,
      done: counts.briefStatus === 'approved',
      badge: counts.briefStale ? 'stale' : counts.briefStatus === 'approved' ? 'approved' : undefined,
    },
    {
      id: 'governance',
      label: '5. Scope & Changes',
      short: 'Scope',
      Icon: ShieldCheck,
      done: counts.baselinesCount > 0,
      badge: counts.pendingChanges > 0 ? `${counts.pendingChanges}` : undefined,
    },
    {
      id: 'handoff',
      label: '6. Dev Handoff',
      short: 'Handoff',
      Icon: Sparkles,
      done: false,
    },
  ];

  const activeIdx = steps.findIndex((s) => s.id === activeTab);

  return (
    <nav aria-label="Project workflow steps" className="rounded-xl border border-outline bg-surface px-3 py-2.5">
      <div className="sm:hidden text-[12px] font-medium text-on-surface-secondary mb-2">
        {activeIdx >= 0 ? `Step ${activeIdx + 1} of ${steps.length} · ${steps[activeIdx].short}` : 'Project Overview'}
      </div>
      <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
        {steps.map((step) => {
          const isActive = activeTab === step.id;
          return (
            <button
              key={step.id}
              type="button"
              onClick={() => onSelect(step.id)}
              className={`min-h-[40px] shrink-0 inline-flex items-center gap-2 rounded-lg px-3 py-1.5 text-[13px] font-medium transition-colors border ${
                isActive
                  ? 'bg-primary-container text-on-primary-container border-primary/30'
                  : step.done
                  ? 'bg-confirmed-container/40 text-on-confirmed-container border-confirmed/20 hover:bg-confirmed-container/70'
                  : 'bg-surface-subtle/60 text-on-surface-secondary border-transparent hover:bg-surface-subtle hover:text-on-surface'
              }`}
            >
              <step.Icon className="w-4 h-4 shrink-0" />
              <span>{step.label}</span>
              {step.badge && (
                <span className="rounded px-1.5 py-0.5 text-[11px] bg-surface/80 text-on-surface border border-outline tabular-nums">
                  {step.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}

export function DemoBanner({
  onReset,
  onSignOut,
  resetting,
}: {
  onReset: () => void;
  onSignOut: () => void;
  resetting?: boolean;
}) {
  return (
    <div
      role="status"
      className="bg-unclear-container border-b border-unclear/30 px-4 py-2 text-[13px] text-on-unclear-container flex flex-wrap items-center justify-between gap-2"
    >
      <div className="flex items-center gap-2">
        <FlaskConical className="w-4 h-4 shrink-0" />
        <span>
          <strong>DEMO DATA</strong> — Fictional sample project (<strong>Crumb &amp; Co Bakery</strong>) in an isolated sandbox. Never mixed with real workspaces.
        </span>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onReset}
          disabled={resetting}
          className="inline-flex items-center gap-1.5 rounded-md border border-unclear/40 bg-surface px-2.5 py-1 text-[12px] font-medium text-on-surface hover:bg-surface-subtle disabled:opacity-60"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>{resetting ? 'Resetting...' : 'Reset demo'}</span>
        </button>
        <button
          type="button"
          onClick={onSignOut}
          className="inline-flex items-center rounded-md px-2.5 py-1 text-[12px] font-medium text-on-unclear-container hover:bg-unclear/10"
        >
          Exit demo
        </button>
      </div>
    </div>
  );
}

export function EmptyStateCard({
  title,
  description,
  actionLabel,
  onAction,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="rounded-xl border border-dashed border-outline-strong bg-surface-subtle/50 p-8 text-center flex flex-col items-center gap-2">
      <h3 className="font-headline text-[16px] font-semibold text-on-surface">{title}</h3>
      <p className="text-[14px] text-on-surface-secondary max-w-md">{description}</p>
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-2 inline-flex h-10 items-center justify-center rounded-lg bg-primary px-4 text-[14px] font-medium text-on-primary hover:bg-primary-hover"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}
