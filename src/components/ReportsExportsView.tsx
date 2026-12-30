import { useRef, useState, type DragEvent } from 'react';
import { motion } from 'framer-motion';
import { CloudUpload, Plus } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { EMPTY_STATE_CLARITY } from '../data/seedData';
import { LIFECYCLE_STAGES, type CompatibilityStatus } from '../types';
import {
  exportCsvMatrix,
  exportDocxHtml,
  exportJsonPack,
  exportMarkdownBrief,
  exportPdfPrintBrief,
  parseImportedContent,
} from '../utils/exports';
import { IllustrativeBanner } from './StudioArt';
import { WorkspaceShell } from './WorkspaceShell';

export function ReportsExportsView() {
  const {
    state,
    activeProject,
    setActiveProjectId,
    setProjectLifecycleStage,
    importRequirementsToQueue,
    addCompatibilityCheck,
    cycleCompatibilityStatus,
    recordExportTransaction,
    setActiveView,
    showToast,
  } = useApp();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [importStatus, setImportStatus] = useState<string | null>(null);
  const [importError, setImportError] = useState<string | null>(null);
  const [exportStatus, setExportStatus] = useState<string | null>(null);
  const [showAddCheck, setShowAddCheck] = useState(false);
  const [newTech, setNewTech] = useState('');
  const [newStatus, setNewStatus] = useState<CompatibilityStatus>('compatible');
  const [newNote, setNewNote] = useState('');

  const handleSampleImport = () => {
    const sample = Array.from({ length: 14 }, (_, idx) => ({
      code: `SMP-${String(idx + 1).padStart(2, '0')}`,
      title: [
        'Dispatcher daily shift sign-in summary',
        'Automatic route conflict warning',
        'Driver photo proof timestamp watermark',
        'Customer ETA notification preferences',
        'Warehouse loading bay queue filter',
        'CSV export for completed loads',
        'Role-scoped audit trail download',
        'SSO session timeout configuration',
        'Fleet maintenance hold indicator',
        'Batch dispatch reassignment action',
        'Driver mobile offline retry queue',
        'Contract carrier rate card lookup',
        'Late arrival SLA escalation alert',
        'Quarterly compliance archive pack',
      ][idx],
      detail: `Validated sample requirement #${idx + 1} for ${activeProject.name}.`,
      status: idx === 7 ? ('unclear' as const) : ('confirmed' as const),
      hoursMin: 8,
      hoursMax: 14,
      complexity: idx % 3 === 0 ? ('High' as const) : idx % 2 === 0 ? ('Medium' as const) : ('Low' as const),
    }));
    importRequirementsToQueue(activeProject.id, 'fieldops_brief_sample.json', sample);
    setImportError(null);
    setImportStatus('Validated 14 requirements (0 schema errors) — ready for Review Queue.');
  };

  const handleFiles = async (files: FileList | null) => {
    if (!files || !files.length) return;
    const file = files[0];
    setImportError(null);
    try {
      const text = await file.text();
      const parsed = parseImportedContent(file.name, text);
      importRequirementsToQueue(activeProject.id, file.name, parsed);
      setImportStatus(`Validated ${parsed.length} requirements from ${file.name} — ready for Review Queue.`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to parse file.';
      setImportError(msg);
      showToast(msg, 'destructive');
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    void handleFiles(e.dataTransfer.files);
  };

  const handleExport = (fmt: string) => {
    if (fmt === 'PDF Brief') {
      exportPdfPrintBrief(activeProject, state.clarifications);
    } else if (fmt === 'DOCX Spec') {
      exportDocxHtml(activeProject, state.clarifications);
    } else if (fmt === 'Markdown') {
      exportMarkdownBrief(activeProject, state.clarifications);
    } else if (fmt === 'JSON Pack') {
      exportJsonPack(activeProject, state.clarifications);
    } else if (fmt === 'CSV Matrix') {
      exportCsvMatrix(activeProject);
    }
    recordExportTransaction(activeProject.id, fmt);
    const msg = `Prepared ${fmt} package for ${activeProject.name} (${activeProject.baselineVersion}).`;
    setExportStatus(msg);
    showToast(msg, 'confirmed');
  };

  const handleCreateCheck = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTech.trim()) return;
    addCompatibilityCheck(
      activeProject.id,
      newTech.trim(),
      newStatus,
      newNote.trim() || 'Added manually for technical readiness verification.'
    );
    setNewTech('');
    setNewNote('');
    setShowAddCheck(false);
  };

  const totalMin = activeProject.effortItems.reduce((sum, i) => sum + i.hoursMin, 0);
  const totalMax = activeProject.effortItems.reduce((sum, i) => sum + i.hoursMax, 0);

  return (
    <WorkspaceShell
      headerTitle="Universal Import, Export & Lifecycle"
      headerActions={
        <select
          aria-label="Select active project"
          value={activeProject.id}
          onChange={(e) => {
            setActiveProjectId(e.target.value);
            setImportStatus(null);
            setExportStatus(null);
          }}
          className="h-8 rounded border border-outline bg-background px-2.5 text-[13px] font-medium text-on-surface focus:border-primary focus:outline-none"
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
        kicker="Handoff Packs & Lifecycle Governance"
        title="Reports, Imports & Exports"
        description="Import raw requirement files, inspect stack compatibility checks, advance lifecycle stages, and export client-ready PDF, DOCX, CSV, or JSON packs."
        imageSrc={EMPTY_STATE_CLARITY}
        imageAlt="Unstructured paper streams organizing into aligned exportable blueprint documents"
        metaItems={[activeProject.name, `Stage ${activeProject.lifecycleStage} of 7`, `${activeProject.readiness}% ready`]}
      />

      {/* 7-Stage Project Lifecycle Timeline */}
      <section className="rounded-md border border-outline bg-surface p-4 flex flex-col gap-3 shadow-card">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-[16px] font-semibold tracking-tight text-on-surface">
            Project Lifecycle — {activeProject.name}
          </h1>
          <span className="text-[12px] font-medium text-on-surface-secondary tabular-nums">
            Stage {activeProject.lifecycleStage} of 7 · {activeProject.readiness}% Ready
          </span>
        </div>

        <div className="w-full h-1.5 rounded-full bg-surface-subtle overflow-hidden">
          <motion.div
            initial={false}
            animate={{ scaleX: activeProject.lifecycleStage / 7 }}
            transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
            style={{ transformOrigin: 'left center' }}
            className="h-full w-full rounded-full bg-primary"
          />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2">
          {LIFECYCLE_STAGES.map((stage) => {
            const isDone = stage.id < activeProject.lifecycleStage;
            const isActive = stage.id === activeProject.lifecycleStage;
            return (
              <motion.button
                key={stage.id}
                type="button"
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.14 }}
                onClick={() => setProjectLifecycleStage(activeProject.id, stage.id)}
                className={`relative rounded border p-2.5 text-left transition-colors overflow-hidden ${
                  isDone
                    ? 'border-confirmed/40 bg-confirmed-container/40 hover:bg-confirmed-container/70'
                    : isActive
                      ? 'border-primary'
                      : 'border-outline bg-surface-subtle hover:border-outline-strong'
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="lifecycle-active-stage"
                    transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                    className="absolute inset-0 bg-primary-container"
                  />
                )}
                <div
                  className={`relative z-10 text-[12px] font-medium ${
                    isDone
                      ? 'text-on-confirmed-container'
                      : isActive
                        ? 'text-on-primary-container'
                        : 'text-on-surface-secondary'
                  }`}
                >
                  {stage.label}
                </div>
                <div
                  className={`relative z-10 text-[13px] ${
                    isActive ? 'text-on-primary-container' : 'text-on-surface-secondary'
                  }`}
                >
                  {isDone ? 'Done' : isActive ? 'Active' : 'Pending'}
                </div>
              </motion.button>
            );
          })}
        </div>
      </section>

      {/* Import & Export Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* Universal Import */}
        <section className="rounded-md border border-outline bg-surface p-5 flex flex-col gap-3 shadow-card">
          <h2 className="text-[16px] font-semibold text-on-surface">Universal Import</h2>
          <p className="text-[13px] text-on-surface-secondary">
            Ingest client briefs, transcripts, emails, or structured JSON into any project.
          </p>
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={handleDrop}
            className={`rounded border border-dashed p-6 text-center flex flex-col items-center gap-2 transition-colors ${
              dragging ? 'border-primary bg-primary-container/30' : 'border-outline-strong bg-background'
            }`}
          >
            <CloudUpload className="w-7 h-7 text-primary" />
            <div className="text-[13px] font-medium text-on-surface">
              Drop Markdown, EML, TXT, or JSON
            </div>
            <div className="flex flex-wrap items-center justify-center gap-2 mt-1">
              <button
                type="button"
                onClick={handleSampleImport}
                className="rounded bg-primary px-3.5 py-1.5 text-[12px] font-medium text-on-primary hover:bg-primary-hover transition-colors"
              >
                Validate &amp; Import Sample
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="rounded border border-outline bg-surface px-3.5 py-1.5 text-[12px] font-medium text-on-surface hover:bg-surface-subtle transition-colors"
              >
                Choose File
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json,.md,.txt,.eml,.csv"
                className="hidden"
                onChange={(e) => {
                  void handleFiles(e.target.files);
                  e.target.value = '';
                }}
              />
            </div>

            {importStatus && (
              <div className="text-[13px] text-confirmed mt-1 flex flex-wrap items-center justify-center gap-2">
                <span>{importStatus}</span>
                <button
                  type="button"
                  onClick={() => setActiveView('inbox')}
                  className="underline font-medium text-primary hover:text-primary-hover"
                >
                  Open Inbox
                </button>
              </div>
            )}
            {importError && <div className="text-[13px] text-destructive mt-1">{importError}</div>}
          </div>
        </section>

        {/* Universal Export */}
        <section className="rounded-md border border-outline bg-surface p-5 flex flex-col gap-3 shadow-card">
          <h2 className="text-[16px] font-semibold text-on-surface">Universal Export</h2>
          <p className="text-[13px] text-on-surface-secondary">
            Generate client-ready or developer-ready packages from confirmed project intelligence.
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {(
              [
                ['PDF Brief', 'Client sign-off'],
                ['DOCX Spec', 'Editable Word'],
                ['Markdown', 'Repo README'],
                ['JSON Pack', 'API / CI sync'],
                ['CSV Matrix', 'Traceability'],
              ] as const
            ).map(([fmt, desc]) => (
              <motion.button
                key={fmt}
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.975 }}
                transition={{ duration: 0.14 }}
                onClick={() => handleExport(fmt)}
                className="rounded border border-outline bg-surface-subtle p-3 text-left hover:border-primary hover:bg-surface transition-colors"
              >
                <div className="text-[13px] font-medium text-on-surface">{fmt}</div>
                <div className="text-[12px] text-on-surface-secondary">{desc}</div>
              </motion.button>
            ))}
          </div>
          {exportStatus && (
            <div className="rounded bg-confirmed-container px-3 py-2 text-[13px] text-on-confirmed-container">
              {exportStatus}
            </div>
          )}
        </section>
      </div>

      {/* Effort & Compatibility Summary */}
      <section className="rounded-md border border-outline bg-surface p-5 grid grid-cols-1 md:grid-cols-2 gap-5 shadow-card">
        <div>
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-[16px] font-semibold text-on-surface">Effort &amp; Complexity Estimation</h2>
            <span className="font-mono text-[12px] text-on-surface-secondary tabular-nums">
              {totalMin}–{totalMax} hrs total
            </span>
          </div>
          <div className="flex flex-col text-[13px]">
            {activeProject.effortItems.map((item, idx) => (
              <div
                key={item.id}
                className={`flex justify-between py-2 ${
                  idx < activeProject.effortItems.length - 1 ? 'border-b border-outline' : ''
                }`}
              >
                <span className="text-on-surface-secondary">{item.workstream}</span>
                <span className="font-mono text-on-surface tabular-nums">
                  {item.hoursMin}–{item.hoursMax} hrs ({item.complexity})
                </span>
              </div>
            ))}
          </div>
        </div>

        <div>
          <div className="flex items-center justify-between mb-2">
            <h2 className="text-[16px] font-semibold text-on-surface">Technical Compatibility Checker</h2>
            <button
              type="button"
              onClick={() => setShowAddCheck((v) => !v)}
              className="inline-flex items-center gap-1 text-[12px] font-medium text-primary hover:text-primary-hover"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Stack</span>
            </button>
          </div>

          {showAddCheck && (
            <form onSubmit={handleCreateCheck} className="mb-3 rounded border border-outline bg-background p-3 flex flex-col gap-2">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newTech}
                  onChange={(e) => setNewTech(e.target.value)}
                  placeholder="Technology (e.g. Redis Streams)"
                  className="flex-1 min-w-0 rounded border border-outline bg-surface px-2.5 py-1.5 text-[13px] text-on-surface focus:border-primary focus:outline-none"
                />
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value as CompatibilityStatus)}
                  className="rounded border border-outline bg-surface px-2 py-1.5 text-[12px] text-on-surface"
                >
                  <option value="compatible">Compatible</option>
                  <option value="adapter">Needs Adapter</option>
                  <option value="risk">Review Risk</option>
                </select>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={newNote}
                  onChange={(e) => setNewNote(e.target.value)}
                  placeholder="Short integration note"
                  className="flex-1 min-w-0 rounded border border-outline bg-surface px-2.5 py-1.5 text-[13px] text-on-surface focus:border-primary focus:outline-none"
                />
                <button
                  type="submit"
                  className="rounded bg-primary px-3 py-1.5 text-[12px] font-medium text-on-primary hover:bg-primary-hover"
                >
                  Save
                </button>
              </div>
            </form>
          )}

          <div className="flex flex-col gap-2 text-[13px]">
            {activeProject.compatibilityChecks.map((check) => {
              const cls =
                check.status === 'compatible'
                  ? 'bg-confirmed-container/40 text-on-confirmed-container'
                  : check.status === 'adapter'
                    ? 'bg-unclear-container/50 text-on-unclear-container'
                    : 'bg-destructive-container/60 text-on-destructive-container';
              const label =
                check.status === 'compatible'
                  ? 'Compatible'
                  : check.status === 'adapter'
                    ? 'Needs Adapter'
                    : 'Review Risk';
              return (
                <button
                  key={check.id}
                  type="button"
                  onClick={() => cycleCompatibilityStatus(activeProject.id, check.id)}
                  title="Click to cycle compatibility status"
                  className={`flex items-center justify-between rounded px-3 py-2 text-left transition-opacity hover:opacity-90 ${cls}`}
                >
                  <span className="text-on-surface font-medium">{check.technology}</span>
                  <span className="text-[12px] font-medium shrink-0">{label}</span>
                </button>
              );
            })}
            {activeProject.compatibilityChecks.length === 0 && (
              <p className="text-[13px] text-on-surface-secondary py-2">No stack checks logged yet.</p>
            )}
          </div>
        </div>
      </section>
    </WorkspaceShell>
  );
}
