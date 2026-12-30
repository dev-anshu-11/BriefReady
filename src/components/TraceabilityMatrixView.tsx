import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Download } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { HERO_WORKSPACE_BANNER } from '../data/seedData';
import { IllustrativeBanner } from './StudioArt';
import { WorkspaceShell } from './WorkspaceShell';

interface TraceRow {
  id: string;
  clientSource: string;
  requirement: string;
  clarification: string;
  clarificationDone: boolean;
  decision: string;
  devStory: string;
  acceptanceCriteria: string;
  criteriaDefined: boolean;
  testCase: string;
  hasTestCase: boolean;
}

const INITIAL_TRACE_ROWS: TraceRow[] = [
  {
    id: 'tr-1',
    clientSource: 'Email #14 · M. Vance',
    requirement: 'REQ-01 Live Dispatch',
    clarification: 'CLR-01 Answered',
    clarificationDone: true,
    decision: 'DEC-03',
    devStory: 'ST-101',
    acceptanceCriteria: '3 / 3 Defined',
    criteriaDefined: true,
    testCase: 'TC-101A, B',
    hasTestCase: true,
  },
  {
    id: 'tr-2',
    clientSource: 'Call Transcript #3',
    requirement: 'REQ-06 Route ETA',
    clarification: 'CLR-02 Pending',
    clarificationDone: false,
    decision: '—',
    devStory: 'ST-104',
    acceptanceCriteria: 'Missing Criteria',
    criteriaDefined: false,
    testCase: 'No Test Case',
    hasTestCase: false,
  },
  {
    id: 'tr-3',
    clientSource: 'RFP PDF p.12',
    requirement: 'REQ-04 OIDC SSO',
    clarification: 'CLR-04 Answered',
    clarificationDone: true,
    decision: 'DEC-01',
    devStory: 'ST-102',
    acceptanceCriteria: '4 / 4 Defined',
    criteriaDefined: true,
    testCase: 'TC-102A..D',
    hasTestCase: true,
  },
  {
    id: 'tr-4',
    clientSource: 'Slack #fieldops',
    requirement: 'REQ-11 CSV Export',
    clarification: 'CLR-07 Answered',
    clarificationDone: true,
    decision: 'DEC-05',
    devStory: 'ST-108',
    acceptanceCriteria: '2 / 2 Defined',
    criteriaDefined: true,
    testCase: 'No Test Case',
    hasTestCase: false,
  },
  {
    id: 'tr-5',
    clientSource: 'Email #19 · M. Vance',
    requirement: 'REQ-14 Audit Trail',
    clarification: 'CLR-08 Answered',
    clarificationDone: true,
    decision: 'DEC-06',
    devStory: 'ST-110',
    acceptanceCriteria: '3 / 3 Defined',
    criteriaDefined: true,
    testCase: 'TC-110A, B',
    hasTestCase: true,
  },
];

export function TraceabilityMatrixView() {
  const { activeProject, recordExportTransaction, showToast } = useApp();
  const [rows, setRows] = useState<TraceRow[]>(INITIAL_TRACE_ROWS);
  const [mode, setMode] = useState<'all' | 'gap'>('all');

  const isRowGap = (row: TraceRow) => !row.criteriaDefined || !row.hasTestCase;

  const gapCount = useMemo(() => rows.filter(isRowGap).length, [rows]);
  const coveragePct = useMemo(() => {
    const totalChecks = rows.length * 3;
    const passed = rows.reduce(
      (sum, r) =>
        sum + (r.clarificationDone ? 1 : 0) + (r.criteriaDefined ? 1 : 0) + (r.hasTestCase ? 1 : 0),
      0
    );
    return Math.round((passed / totalChecks) * 100);
  }, [rows]);

  const visibleRows = mode === 'gap' ? rows.filter(isRowGap) : rows;

  const handleExportCsv = () => {
    const esc = (v: string) => `"${v.replaceAll('"', '""')}"`;
    const header = [
      'Client Source',
      'Requirement',
      'Clarification',
      'Decision',
      'Dev Story',
      'Acceptance Criteria',
      'Test Case',
    ];
    const body = rows.map((r) =>
      [
        r.clientSource,
        r.requirement,
        r.clarification,
        r.decision,
        r.devStory,
        r.acceptanceCriteria,
        r.testCase,
      ]
        .map(esc)
        .join(',')
    );
    const csv = [header.map(esc).join(','), ...body].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeProject.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-traceability-matrix.csv`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    recordExportTransaction(activeProject.id, 'Traceability CSV');
    showToast('Exported Requirement Traceability CSV.', 'confirmed');
  };

  const defineMissingCriteria = (id: string) => {
    setRows((prev) =>
      prev.map((r) =>
        r.id === id
          ? {
              ...r,
              criteriaDefined: true,
              acceptanceCriteria: '3 / 3 Defined',
              decision: r.decision === '—' ? 'DEC-09' : r.decision,
              clarificationDone: true,
              clarification: r.clarificationDone ? r.clarification : 'CLR-02 Answered',
            }
          : r
      )
    );
    showToast('Acceptance criteria linked and coverage updated.', 'confirmed');
  };

  const linkTestCase = (id: string) => {
    setRows((prev) =>
      prev.map((r) =>
        r.id === id
          ? {
              ...r,
              hasTestCase: true,
              testCase: `TC-${r.devStory.replace('ST-', '')}A`,
            }
          : r
      )
    );
    showToast('Test case linked to story.', 'confirmed');
  };

  return (
    <WorkspaceShell
      headerTitle={activeProject.name}
      headerBadge={`Coverage: ${coveragePct}% Complete`}
      headerActions={
        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex h-8 items-center gap-1.5 rounded border border-outline bg-surface px-3 text-[13px] font-medium text-on-surface hover:bg-surface-subtle whitespace-nowrap shrink-0 transition-colors"
        >
          <Download className="w-4 h-4" />
          <span>Export CSV</span>
        </button>
      }
    >
      <IllustrativeBanner
        compact
        kicker="Source-to-Test Audit Chain"
        title="Requirement Traceability Matrix"
        description="Trace every approved feature from original client source through engineering stories and QA test cases. Coverage gaps surface automatically."
        imageSrc={HERO_WORKSPACE_BANNER}
        imageAlt="Blueprint layers showing end-to-end requirement traceability"
        metaItems={[activeProject.name, `Coverage: ${coveragePct}% complete`]}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-[13px] font-medium text-on-surface-secondary">
          Filter matrix rows to focus on missing acceptance criteria or unlinked test cases.
        </span>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setMode('all')}
            className={`relative rounded px-3 py-1.5 text-[12px] font-medium tabular-nums whitespace-nowrap transition-colors ${
              mode === 'all'
                ? 'text-on-primary-container'
                : 'border border-outline text-on-surface-secondary hover:bg-surface-subtle'
            }`}
          >
            {mode === 'all' && (
              <motion.span
                layoutId="trace-filter-tab"
                transition={{ type: 'spring', stiffness: 480, damping: 38 }}
                className="absolute inset-0 rounded bg-primary-container"
              />
            )}
            <span className="relative z-10">All ({rows.length})</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('gap')}
            className={`relative rounded px-3 py-1.5 text-[12px] font-medium tabular-nums whitespace-nowrap transition-colors ${
              mode === 'gap'
                ? 'text-on-primary-container'
                : 'border border-outline text-on-surface-secondary hover:bg-surface-subtle'
            }`}
          >
            {mode === 'gap' && (
              <motion.span
                layoutId="trace-filter-tab"
                transition={{ type: 'spring', stiffness: 480, damping: 38 }}
                className="absolute inset-0 rounded bg-primary-container"
              />
            )}
            <span className="relative z-10">Coverage Gaps ({gapCount})</span>
          </button>
        </div>
      </div>

      <section className="rounded-md border border-outline bg-surface overflow-hidden shadow-card">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-outline bg-surface-subtle text-on-surface-secondary text-[12px] font-medium">
                <th className="py-2.5 px-3 whitespace-nowrap">Client Source</th>
                <th className="py-2.5 px-3 whitespace-nowrap">Requirement</th>
                <th className="py-2.5 px-3 whitespace-nowrap">Clarification</th>
                <th className="py-2.5 px-3 whitespace-nowrap">Decision</th>
                <th className="py-2.5 px-3 whitespace-nowrap">Dev Story</th>
                <th className="py-2.5 px-3 whitespace-nowrap">Acceptance Criteria</th>
                <th className="py-2.5 px-3 whitespace-nowrap">Test Case</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-outline text-[13px]">
              <AnimatePresence initial={false}>
              {visibleRows.map((row) => {
                const gap = isRowGap(row);
                return (
                  <motion.tr
                    key={row.id}
                    layout
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                    className={
                      gap
                        ? 'bg-unclear-container/15 hover:bg-unclear-container/25 transition-colors'
                        : 'hover:bg-surface-subtle/50 transition-colors'
                    }
                  >
                    <td className="py-3 px-3 text-on-surface-secondary whitespace-nowrap">
                      {row.clientSource}
                    </td>
                    <td className="py-3 px-3 font-mono text-[12px] font-medium text-on-surface whitespace-nowrap">
                      {row.requirement}
                    </td>
                    <td
                      className={`py-3 px-3 font-mono text-[12px] font-medium whitespace-nowrap ${
                        row.clarificationDone ? 'text-confirmed' : 'text-unclear'
                      }`}
                    >
                      {row.clarification}
                    </td>
                    <td
                      className={`py-3 px-3 font-mono text-[12px] font-medium whitespace-nowrap ${
                        row.decision === '—' ? 'text-on-surface-secondary' : 'text-on-surface'
                      }`}
                    >
                      {row.decision}
                    </td>
                    <td className="py-3 px-3 font-mono text-[12px] font-medium text-primary whitespace-nowrap">
                      {row.devStory}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      {row.criteriaDefined ? (
                        <span className="rounded bg-confirmed-container px-2 py-0.5 text-on-confirmed-container text-[12px] font-medium">
                          {row.acceptanceCriteria}
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => defineMissingCriteria(row.id)}
                          title="Click to define acceptance criteria"
                          className="rounded bg-unclear-container px-2 py-0.5 text-on-unclear-container text-[12px] font-medium hover:opacity-85 transition-opacity"
                        >
                          Missing Criteria
                        </button>
                      )}
                    </td>
                    <td className="py-3 px-3 whitespace-nowrap">
                      {row.hasTestCase ? (
                        <span className="font-mono text-[12px] font-medium text-confirmed">
                          {row.testCase}
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => linkTestCase(row.id)}
                          title="Click to attach a test case"
                          className="rounded bg-destructive-container px-2 py-0.5 text-on-destructive-container text-[12px] font-medium hover:opacity-85 transition-opacity"
                        >
                          No Test Case
                        </button>
                      )}
                    </td>
                  </motion.tr>
                );
              })}
              </AnimatePresence>
              {visibleRows.length === 0 && (
                <tr>
                  <td colSpan={7} className="py-8 px-4 text-center text-[13px] text-confirmed">
                    All requirements have full acceptance criteria and test case coverage.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </WorkspaceShell>
  );
}
