import { useMemo, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowDownLeft,
  ArrowUpRight,
  Ban,
  Check,
  Download,
  FileSpreadsheet,
  History,
  Plus,
  Receipt,
  RotateCcw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { THUMB_MERIDIAN } from '../data/seedData';
import type {
  LedgerTransaction,
  LedgerTransactionStatus,
  LedgerTransactionType,
  TransactionLog,
} from '../types';
import { IllustrativeBanner } from './StudioArt';
import { WorkspaceShell } from './WorkspaceShell';

type MainTab = 'ledger' | 'audit';
type StatusFilter = 'all' | LedgerTransactionStatus;
type AuditCategoryFilter = 'all' | TransactionLog['category'];

const EASE_OUT = [0.16, 1, 0.3, 1] as const;

const STATUS_META: Record<
  LedgerTransactionStatus,
  { label: string; badgeClass: string }
> = {
  pending: {
    label: 'Pending',
    badgeClass: 'bg-unclear-container text-on-unclear-container',
  },
  approved: {
    label: 'Approved',
    badgeClass: 'bg-primary-container text-on-primary-container',
  },
  invoiced: {
    label: 'Invoiced',
    badgeClass: 'bg-confirmed-container text-on-confirmed-container',
  },
  void: {
    label: 'Void',
    badgeClass: 'bg-missing-container text-on-missing-container line-through',
  },
};

const TYPE_OPTIONS: LedgerTransactionType[] = [
  'Change Order',
  'Milestone',
  'Scope Credit',
  'Retainer',
];

function formatCurrency(amount: number, showSign = false): string {
  const abs = Math.abs(amount).toLocaleString('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  });
  if (amount < 0) return `-${abs}`;
  if (showSign && amount > 0) return `+${abs}`;
  return abs;
}

function downloadLedgerCsv(
  rows: LedgerTransaction[],
  projectNameById: Map<string, string>
) {
  const header = [
    'Code',
    'Date',
    'Project',
    'Title',
    'Type',
    'Counterparty',
    'Amount USD',
    'Hours Delta',
    'Status',
    'Note',
  ];
  const escapeCell = (val: string | number) => {
    const str = String(val);
    return /[",\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
  };
  const lines = [
    header.join(','),
    ...rows.map((r) =>
      [
        r.code,
        r.date,
        projectNameById.get(r.projectId) ?? r.projectId,
        r.title,
        r.type,
        r.counterparty,
        r.amount,
        r.hoursDelta,
        r.status,
        r.note,
      ]
        .map(escapeCell)
        .join(',')
    ),
  ];
  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `briefready-transactions-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function TransactionsView() {
  const {
    state,
    activeProject,
    addLedgerTransaction,
    updateLedgerTransactionStatus,
    deleteLedgerTransaction,
    showToast,
  } = useApp();

  const [tab, setTab] = useState<MainTab>('ledger');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [typeFilter, setTypeFilter] = useState<'all' | LedgerTransactionType>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [auditCategory, setAuditCategory] = useState<AuditCategoryFilter>('all');
  const [auditSearch, setAuditSearch] = useState('');
  const [expandedTxId, setExpandedTxId] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  // New transaction form state
  const [formProjectId, setFormProjectId] = useState(activeProject?.id ?? state.projects[0]?.id ?? '');
  const [formType, setFormType] = useState<LedgerTransactionType>('Change Order');
  const [formTitle, setFormTitle] = useState('');
  const [formCounterparty, setFormCounterparty] = useState('');
  const [formAmount, setFormAmount] = useState('3200');
  const [formHours, setFormHours] = useState('20');
  const [formStatus, setFormStatus] = useState<LedgerTransactionStatus>('pending');
  const [formNote, setFormNote] = useState('');

  const projectNameById = useMemo(() => {
    const map = new Map<string, string>();
    for (const p of state.projects) map.set(p.id, p.name);
    return map;
  }, [state.projects]);

  const metrics = useMemo(() => {
    let approvedValue = 0;
    let pendingValue = 0;
    let invoicedValue = 0;
    let netHours = 0;
    let pendingCount = 0;

    for (const tx of state.ledgerTransactions) {
      if (tx.status === 'void') continue;
      netHours += tx.hoursDelta;
      if (tx.status === 'approved') approvedValue += tx.amount;
      if (tx.status === 'pending') {
        pendingValue += tx.amount;
        pendingCount += 1;
      }
      if (tx.status === 'invoiced') invoicedValue += tx.amount;
    }

    return { approvedValue, pendingValue, invoicedValue, netHours, pendingCount };
  }, [state.ledgerTransactions]);

  const filteredLedger = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return state.ledgerTransactions.filter((tx) => {
      if (statusFilter !== 'all' && tx.status !== statusFilter) return false;
      if (typeFilter !== 'all' && tx.type !== typeFilter) return false;
      if (!q) return true;
      const projName = (projectNameById.get(tx.projectId) ?? '').toLowerCase();
      return (
        tx.code.toLowerCase().includes(q) ||
        tx.title.toLowerCase().includes(q) ||
        tx.counterparty.toLowerCase().includes(q) ||
        tx.type.toLowerCase().includes(q) ||
        projName.includes(q)
      );
    });
  }, [state.ledgerTransactions, statusFilter, typeFilter, searchQuery, projectNameById]);

  const filteredAudit = useMemo(() => {
    const q = auditSearch.trim().toLowerCase();
    return state.transactions.filter((log) => {
      if (auditCategory !== 'all' && log.category !== auditCategory) return false;
      if (!q) return true;
      return (
        log.action.toLowerCase().includes(q) ||
        log.detail.toLowerCase().includes(q) ||
        log.actor.toLowerCase().includes(q) ||
        log.category.toLowerCase().includes(q)
      );
    });
  }, [state.transactions, auditCategory, auditSearch]);

  const openNewModal = () => {
    setFormProjectId(activeProject?.id ?? state.projects[0]?.id ?? '');
    setFormType('Change Order');
    setFormTitle('');
    setFormCounterparty(activeProject?.client ?? '');
    setFormAmount('3200');
    setFormHours('20');
    setFormStatus('pending');
    setFormNote('');
    setModalOpen(true);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const title = formTitle.trim();
    if (!title) {
      showToast('Enter a transaction title before saving.', 'unclear');
      return;
    }
    const rawAmount = Number(formAmount);
    const rawHours = Number(formHours);
    if (!Number.isFinite(rawAmount) || !Number.isFinite(rawHours)) {
      showToast('Amount and hours must be valid numbers.', 'unclear');
      return;
    }
    const normalizedAmount =
      formType === 'Scope Credit' ? -Math.abs(rawAmount) : Math.abs(rawAmount);
    const normalizedHours =
      formType === 'Scope Credit' ? -Math.abs(rawHours) : rawHours;

    addLedgerTransaction({
      date: new Date().toISOString().slice(0, 10),
      projectId: formProjectId,
      title,
      type: formType,
      amount: normalizedAmount,
      hoursDelta: normalizedHours,
      status: formStatus,
      counterparty: formCounterparty.trim() || projectNameById.get(formProjectId) || 'Client',
      note: formNote.trim() || `${formType} logged via Transactions ledger.`,
    });
    setModalOpen(false);
  };

  const handleExportCsv = () => {
    downloadLedgerCsv(filteredLedger, projectNameById);
    showToast(`Exported ${filteredLedger.length} ledger rows to CSV.`, 'confirmed');
  };

  const statusCounts = useMemo(() => {
    const counts: Record<StatusFilter, number> = {
      all: state.ledgerTransactions.length,
      pending: 0,
      approved: 0,
      invoiced: 0,
      void: 0,
    };
    for (const tx of state.ledgerTransactions) {
      counts[tx.status] += 1;
    }
    return counts;
  }, [state.ledgerTransactions]);

  return (
    <WorkspaceShell
      headerTitle="Transactions"
      headerBadge={metrics.pendingCount > 0 ? `${metrics.pendingCount} Pending` : undefined}
      headerActions={
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportCsv}
            className="hidden sm:inline-flex h-8 items-center gap-1.5 rounded border border-outline bg-surface px-2.5 text-[13px] font-medium text-on-surface-secondary hover:bg-surface-subtle hover:text-on-surface transition-colors whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
          <motion.button
            type="button"
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.98 }}
            transition={{ duration: 0.14 }}
            onClick={openNewModal}
            className="inline-flex h-8 items-center gap-1.5 rounded bg-primary px-3 text-[13px] font-medium text-on-primary hover:bg-primary-hover transition-colors whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>New Transaction</span>
          </motion.button>
        </div>
      }
    >
      <IllustrativeBanner
        compact
        kicker="Financial Governance & Scope Audit"
        title="Scope & Billing Transactions"
        description="Track approved change orders, milestone deposits, scope credits, and immutable workspace audit events across every engagement."
        imageSrc={THUMB_MERIDIAN}
        imageAlt="Layered glass billing ledger vault with emerald security shield conduits"
        metaItems={[`${state.ledgerTransactions.length} ledger entries`, `${metrics.pendingCount} awaiting approval`, `${state.transactions.length} audit events`]}
      />

      {/* Segmented View Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <span className="text-[13px] font-medium text-on-surface-secondary">
          Switch between financial ledger records and chronological workspace activity.
        </span>

        <div
          role="tablist"
          aria-label="Transaction view tabs"
          className="inline-flex p-1 rounded-md border border-outline bg-surface-subtle self-start sm:self-auto"
        >
          {(
            [
              { id: 'ledger', label: 'Billing Ledger', icon: Receipt, count: state.ledgerTransactions.length },
              { id: 'audit', label: 'Audit Log', icon: History, count: state.transactions.length },
            ] as const
          ).map(({ id, label, icon: Icon, count }) => {
            const active = tab === id;
            return (
              <button
                key={id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setTab(id)}
                className={`relative px-3 py-1.5 rounded text-[13px] font-medium inline-flex items-center gap-1.5 transition-colors whitespace-nowrap ${
                  active ? 'text-on-surface' : 'text-on-surface-secondary hover:text-on-surface'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="transactions-main-tab"
                    transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                    className="absolute inset-0 rounded bg-surface border border-outline shadow-card"
                  />
                )}
                <Icon className="w-3.5 h-3.5 relative z-10" />
                <span className="relative z-10">{label}</span>
                <span className="relative z-10 text-[11px] tabular-nums text-on-surface-muted">{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* KPI Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {[
          {
            label: 'Approved Value',
            value: formatCurrency(metrics.approvedValue),
            hint: 'Ready for next invoice cycle',
            toneClass: 'text-primary',
          },
          {
            label: 'Pending Scope Deltas',
            value: formatCurrency(metrics.pendingValue),
            hint: `${metrics.pendingCount} awaiting sign-off`,
            toneClass: 'text-unclear',
          },
          {
            label: 'Invoiced Total',
            value: formatCurrency(metrics.invoicedValue),
            hint: 'Issued milestones & retainers',
            toneClass: 'text-confirmed',
          },
          {
            label: 'Net Hours Delta',
            value: `${metrics.netHours >= 0 ? '+' : ''}${metrics.netHours}h`,
            hint: 'Active non-void transactions',
            toneClass: 'text-on-surface',
          },
        ].map((kpi, idx) => (
          <motion.div
            key={kpi.label}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.24, delay: idx * 0.04, ease: EASE_OUT }}
            className="rounded-lg border border-outline bg-surface p-4 shadow-card flex flex-col gap-1.5"
          >
            <span className="text-[12px] font-medium text-on-surface-secondary">
              {kpi.label}
            </span>
            <span className={`text-[24px] font-semibold tracking-tight tabular-nums leading-none ${kpi.toneClass}`}>
              {kpi.value}
            </span>
            <span className="text-[12px] text-on-surface-muted">
              {kpi.hint}
            </span>
          </motion.div>
        ))}
      </div>

      <AnimatePresence mode="wait">
        {tab === 'ledger' ? (
          <motion.section
            key="ledger-panel"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18, ease: EASE_OUT }}
            className="rounded-lg border border-outline bg-surface shadow-card overflow-hidden flex flex-col"
          >
            {/* Filter Toolbar */}
            <div className="p-3.5 border-b border-outline flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="flex items-center gap-1 flex-wrap">
                {(
                  [
                    ['all', 'All'],
                    ['pending', 'Pending'],
                    ['approved', 'Approved'],
                    ['invoiced', 'Invoiced'],
                    ['void', 'Void'],
                  ] as const
                ).map(([key, label]) => {
                  const active = statusFilter === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setStatusFilter(key)}
                      className={`relative px-2.5 py-1 rounded text-[12px] font-medium inline-flex items-center gap-1.5 transition-colors ${
                        active
                          ? 'text-on-primary-container'
                          : 'text-on-surface-secondary hover:bg-surface-subtle hover:text-on-surface'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="ledger-status-filter"
                          transition={{ type: 'spring', stiffness: 480, damping: 38 }}
                          className="absolute inset-0 rounded bg-primary-container"
                        />
                      )}
                      <span className="relative z-10">{label}</span>
                      <span className="relative z-10 tabular-nums opacity-75">
                        {statusCounts[key]}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="relative flex-1 sm:flex-initial">
                  <Search className="w-3.5 h-3.5 text-on-surface-muted absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search code, project, client..."
                    className="h-8 w-full sm:w-56 rounded border border-outline bg-surface-subtle pl-8 pr-2.5 text-[13px] text-on-surface placeholder:text-on-surface-muted focus:outline-none focus:border-primary focus:bg-surface transition-colors"
                  />
                </div>
                <select
                  aria-label="Filter by transaction type"
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value as 'all' | LedgerTransactionType)}
                  className="h-8 rounded border border-outline bg-surface-subtle px-2.5 text-[13px] text-on-surface focus:outline-none focus:border-primary transition-colors"
                >
                  <option value="all">All Types</option>
                  {TYPE_OPTIONS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={handleExportCsv}
                  className="sm:hidden inline-flex h-8 items-center gap-1 rounded border border-outline bg-surface px-2.5 text-[12px] font-medium text-on-surface-secondary"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5" />
                  CSV
                </button>
              </div>
            </div>

            {/* Responsive Ledger Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[780px]">
                <thead>
                  <tr className="border-b border-outline bg-surface-subtle text-[11px] font-medium uppercase tracking-wider text-on-surface-secondary">
                    <th className="py-2.5 px-4">Transaction</th>
                    <th className="py-2.5 px-3">Project &amp; Counterparty</th>
                    <th className="py-2.5 px-3">Type</th>
                    <th className="py-2.5 px-3 text-right">Hours</th>
                    <th className="py-2.5 px-3 text-right">Amount</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline">
                  <AnimatePresence initial={false}>
                    {filteredLedger.map((tx) => {
                      const isExpanded = expandedTxId === tx.id;
                      const isCredit = tx.amount < 0;
                      const meta = STATUS_META[tx.status];
                      return (
                        <motion.tr
                          key={tx.id}
                          layout
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, x: -12 }}
                          transition={{ duration: 0.18, ease: EASE_OUT }}
                          onClick={() => setExpandedTxId(isExpanded ? null : tx.id)}
                          className={`group cursor-pointer transition-colors hover:bg-surface-subtle/70 ${
                            tx.status === 'void' ? 'opacity-60' : ''
                          }`}
                        >
                          <td className="py-3 px-4 align-top">
                            <div className="flex items-start gap-2.5">
                              <span
                                className={`mt-0.5 h-6 w-6 rounded flex items-center justify-center shrink-0 ${
                                  isCredit
                                    ? 'bg-confirmed-container text-on-confirmed-container'
                                    : 'bg-surface-subtle border border-outline text-on-surface-secondary'
                                }`}
                              >
                                {isCredit ? (
                                  <ArrowDownLeft className="w-3.5 h-3.5" />
                                ) : (
                                  <ArrowUpRight className="w-3.5 h-3.5" />
                                )}
                              </span>
                              <div className="min-w-0">
                                <div className="text-[13px] font-medium text-on-surface leading-snug">
                                  {tx.title}
                                </div>
                                <div className="flex items-center gap-2 mt-0.5 text-[12px] text-on-surface-muted font-mono tabular-nums">
                                  <span>{tx.code}</span>
                                  <span>·</span>
                                  <span>{tx.date}</span>
                                </div>
                                {isExpanded && (
                                  <motion.p
                                    initial={{ opacity: 0, y: -2 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.14 }}
                                    className="mt-2 text-[12px] text-on-surface-secondary bg-surface-subtle border border-outline rounded px-2.5 py-2 max-w-md leading-relaxed"
                                  >
                                    {tx.note}
                                  </motion.p>
                                )}
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-3 align-top">
                            <div className="text-[13px] text-on-surface font-medium truncate max-w-[200px]">
                              {projectNameById.get(tx.projectId) ?? 'Workspace'}
                            </div>
                            <div className="text-[12px] text-on-surface-secondary truncate max-w-[200px]">
                              {tx.counterparty}
                            </div>
                          </td>
                          <td className="py-3 px-3 align-top text-[12px] text-on-surface-secondary whitespace-nowrap">
                            {tx.type}
                          </td>
                          <td className="py-3 px-3 align-top text-right text-[13px] tabular-nums text-on-surface-secondary whitespace-nowrap">
                            {tx.hoursDelta > 0 ? `+${tx.hoursDelta}h` : `${tx.hoursDelta}h`}
                          </td>
                          <td
                            className={`py-3 px-3 align-top text-right text-[13px] font-semibold tabular-nums whitespace-nowrap ${
                              isCredit ? 'text-confirmed' : 'text-on-surface'
                            }`}
                          >
                            {formatCurrency(tx.amount, isCredit)}
                          </td>
                          <td className="py-3 px-3 align-top whitespace-nowrap">
                            <span
                              className={`inline-flex items-center rounded px-2 py-0.5 text-[11px] font-medium ${meta.badgeClass}`}
                            >
                              {meta.label}
                            </span>
                          </td>
                          <td
                            className="py-3 px-4 align-top text-right whitespace-nowrap"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <div className="inline-flex items-center gap-1 justify-end">
                              {tx.status === 'pending' && (
                                <button
                                  type="button"
                                  onClick={() => updateLedgerTransactionStatus(tx.id, 'approved')}
                                  className="inline-flex h-7 items-center gap-1 rounded border border-outline bg-surface px-2 text-[12px] font-medium text-primary hover:bg-primary-container hover:border-primary/40 transition-colors"
                                >
                                  <Check className="w-3 h-3" />
                                  Approve
                                </button>
                              )}
                              {tx.status === 'approved' && (
                                <button
                                  type="button"
                                  onClick={() => updateLedgerTransactionStatus(tx.id, 'invoiced')}
                                  className="inline-flex h-7 items-center gap-1 rounded border border-outline bg-surface px-2 text-[12px] font-medium text-confirmed hover:bg-confirmed-container hover:border-confirmed/40 transition-colors"
                                >
                                  <Receipt className="w-3 h-3" />
                                  Invoice
                                </button>
                              )}
                              {tx.status !== 'void' ? (
                                <button
                                  type="button"
                                  title="Void transaction"
                                  aria-label={`Void ${tx.code}`}
                                  onClick={() => updateLedgerTransactionStatus(tx.id, 'void')}
                                  className="inline-flex h-7 w-7 items-center justify-center rounded border border-transparent text-on-surface-muted hover:text-destructive hover:bg-destructive-container transition-colors"
                                >
                                  <Ban className="w-3.5 h-3.5" />
                                </button>
                              ) : (
                                <>
                                  <button
                                    type="button"
                                    title="Restore to pending"
                                    aria-label={`Restore ${tx.code}`}
                                    onClick={() => updateLedgerTransactionStatus(tx.id, 'pending')}
                                    className="inline-flex h-7 w-7 items-center justify-center rounded border border-transparent text-on-surface-muted hover:text-primary hover:bg-primary-container transition-colors"
                                  >
                                    <RotateCcw className="w-3.5 h-3.5" />
                                  </button>
                                  <button
                                    type="button"
                                    title="Delete permanently"
                                    aria-label={`Delete ${tx.code}`}
                                    onClick={() => deleteLedgerTransaction(tx.id)}
                                    className="inline-flex h-7 w-7 items-center justify-center rounded border border-transparent text-on-surface-muted hover:text-destructive hover:bg-destructive-container transition-colors"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </>
                              )}
                            </div>
                          </td>
                        </motion.tr>
                      );
                    })}
                  </AnimatePresence>
                </tbody>
              </table>

              {filteredLedger.length === 0 && (
                <div className="py-12 px-4 text-center">
                  <p className="text-[14px] font-medium text-on-surface">
                    No matching transactions
                  </p>
                  <p className="text-[13px] text-on-surface-secondary mt-1">
                    Adjust your filters or add a new change order, milestone, or scope credit.
                  </p>
                </div>
              )}
            </div>
          </motion.section>
        ) : (
          <motion.section
            key="audit-panel"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.18, ease: EASE_OUT }}
            className="rounded-lg border border-outline bg-surface shadow-card overflow-hidden flex flex-col"
          >
            <div className="p-3.5 border-b border-outline flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="flex items-center gap-1 flex-wrap">
                {(
                  [
                    'all',
                    'billing',
                    'inbox',
                    'project',
                    'clarification',
                    'import',
                    'export',
                  ] as const
                ).map((cat) => {
                  const active = auditCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setAuditCategory(cat)}
                      className={`relative px-2.5 py-1 rounded text-[12px] font-medium capitalize transition-colors ${
                        active
                          ? 'text-on-primary-container'
                          : 'text-on-surface-secondary hover:bg-surface-subtle hover:text-on-surface'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="audit-cat-filter"
                          transition={{ type: 'spring', stiffness: 480, damping: 38 }}
                          className="absolute inset-0 rounded bg-primary-container"
                        />
                      )}
                      <span className="relative z-10">{cat}</span>
                    </button>
                  );
                })}
              </div>

              <div className="relative">
                <Search className="w-3.5 h-3.5 text-on-surface-muted absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={auditSearch}
                  onChange={(e) => setAuditSearch(e.target.value)}
                  placeholder="Search audit events..."
                  className="h-8 w-full md:w-56 rounded border border-outline bg-surface-subtle pl-8 pr-2.5 text-[13px] text-on-surface placeholder:text-on-surface-muted focus:outline-none focus:border-primary focus:bg-surface transition-colors"
                />
              </div>
            </div>

            <div className="divide-y divide-outline">
              <AnimatePresence initial={false}>
                {filteredAudit.map((entry, idx) => (
                  <motion.div
                    key={entry.id}
                    layout
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.16, delay: Math.min(idx * 0.02, 0.12), ease: EASE_OUT }}
                    className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-surface-subtle/60 transition-colors"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[13px] font-medium text-on-surface">
                          {entry.action}
                        </span>
                        <span className="text-[11px] uppercase tracking-wider font-medium text-on-surface-muted">
                          {entry.category}
                        </span>
                      </div>
                      <p className="text-[13px] text-on-surface-secondary mt-0.5 leading-snug">
                        {entry.detail}
                      </p>
                    </div>
                    <div className="text-[12px] text-on-surface-muted whitespace-nowrap shrink-0 tabular-nums sm:text-right">
                      <div className="font-medium text-on-surface-secondary">{entry.actor}</div>
                      <div>{entry.timestamp}</div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>

              {filteredAudit.length === 0 && (
                <div className="py-10 text-center text-[13px] text-on-surface-secondary">
                  No audit log events match this filter.
                </div>
              )}
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* New Transaction Modal */}
      <AnimatePresence>
        {modalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              onClick={() => setModalOpen(false)}
              className="fixed inset-0 bg-on-surface/40 backdrop-blur-[2px]"
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="new-tx-modal-title"
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 8 }}
              transition={{ duration: 0.2, ease: EASE_OUT }}
              className="relative z-10 w-full max-w-lg rounded-lg border border-outline bg-surface shadow-raised overflow-hidden"
            >
              <div className="px-5 py-3.5 border-b border-outline flex items-center justify-between">
                <h2 id="new-tx-modal-title" className="text-[15px] font-semibold text-on-surface">
                  New Scope or Billing Transaction
                </h2>
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  aria-label="Close modal"
                  className="h-7 w-7 rounded flex items-center justify-center text-on-surface-secondary hover:bg-surface-subtle transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="p-5 flex flex-col gap-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <label className="flex flex-col gap-1 text-[12px] font-medium text-on-surface-secondary">
                    Project
                    <select
                      value={formProjectId}
                      onChange={(e) => setFormProjectId(e.target.value)}
                      className="h-9 rounded border border-outline bg-surface-subtle px-2.5 text-[13px] font-normal text-on-surface focus:outline-none focus:border-primary"
                    >
                      {state.projects.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="flex flex-col gap-1 text-[12px] font-medium text-on-surface-secondary">
                    Type
                    <select
                      value={formType}
                      onChange={(e) => setFormType(e.target.value as LedgerTransactionType)}
                      className="h-9 rounded border border-outline bg-surface-subtle px-2.5 text-[13px] font-normal text-on-surface focus:outline-none focus:border-primary"
                    >
                      {TYPE_OPTIONS.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <label className="flex flex-col gap-1 text-[12px] font-medium text-on-surface-secondary">
                  Title
                  <input
                    type="text"
                    required
                    value={formTitle}
                    onChange={(e) => setFormTitle(e.target.value)}
                    placeholder="e.g., SSO Okta SAML Adapter"
                    className="h-9 rounded border border-outline bg-surface-subtle px-3 text-[13px] font-normal text-on-surface placeholder:text-on-surface-muted focus:outline-none focus:border-primary focus:bg-surface"
                  />
                </label>

                <label className="flex flex-col gap-1 text-[12px] font-medium text-on-surface-secondary">
                  Counterparty / Stakeholder
                  <input
                    type="text"
                    value={formCounterparty}
                    onChange={(e) => setFormCounterparty(e.target.value)}
                    placeholder="e.g., Vance Logistics Group"
                    className="h-9 rounded border border-outline bg-surface-subtle px-3 text-[13px] font-normal text-on-surface placeholder:text-on-surface-muted focus:outline-none focus:border-primary focus:bg-surface"
                  />
                </label>

                <div className="grid grid-cols-3 gap-3">
                  <label className="flex flex-col gap-1 text-[12px] font-medium text-on-surface-secondary">
                    Amount ($)
                    <input
                      type="number"
                      step="1"
                      value={formAmount}
                      onChange={(e) => setFormAmount(e.target.value)}
                      className="h-9 rounded border border-outline bg-surface-subtle px-3 text-[13px] font-normal tabular-nums text-on-surface focus:outline-none focus:border-primary focus:bg-surface"
                    />
                  </label>
                  <label className="flex flex-col gap-1 text-[12px] font-medium text-on-surface-secondary">
                    Hours Delta
                    <input
                      type="number"
                      step="1"
                      value={formHours}
                      onChange={(e) => setFormHours(e.target.value)}
                      className="h-9 rounded border border-outline bg-surface-subtle px-3 text-[13px] font-normal tabular-nums text-on-surface focus:outline-none focus:border-primary focus:bg-surface"
                    />
                  </label>
                  <label className="flex flex-col gap-1 text-[12px] font-medium text-on-surface-secondary">
                    Initial Status
                    <select
                      value={formStatus}
                      onChange={(e) => setFormStatus(e.target.value as LedgerTransactionStatus)}
                      className="h-9 rounded border border-outline bg-surface-subtle px-2 text-[13px] font-normal text-on-surface focus:outline-none focus:border-primary"
                    >
                      <option value="pending">Pending</option>
                      <option value="approved">Approved</option>
                      <option value="invoiced">Invoiced</option>
                    </select>
                  </label>
                </div>

                <label className="flex flex-col gap-1 text-[12px] font-medium text-on-surface-secondary">
                  Note (optional)
                  <textarea
                    rows={2}
                    value={formNote}
                    onChange={(e) => setFormNote(e.target.value)}
                    placeholder="Reference requirement code, delivery impact, or invoice note..."
                    className="rounded border border-outline bg-surface-subtle p-2.5 text-[13px] font-normal text-on-surface placeholder:text-on-surface-muted focus:outline-none focus:border-primary focus:bg-surface resize-none"
                  />
                </label>

                <div className="pt-2 border-t border-outline flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setModalOpen(false)}
                    className="h-8 px-3 rounded border border-outline bg-surface text-[13px] font-medium text-on-surface-secondary hover:bg-surface-subtle transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="h-8 px-3.5 rounded bg-primary text-[13px] font-medium text-on-primary hover:bg-primary-hover transition-colors"
                  >
                    Save Transaction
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
