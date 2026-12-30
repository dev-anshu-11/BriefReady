import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Plus, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { THUMB_FIELDOPS } from '../data/seedData';
import { LIFECYCLE_STAGES, type SignalStatus } from '../types';
import { IllustrativeBanner } from './StudioArt';
import { WorkspaceShell } from './WorkspaceShell';

export function ProjectsView() {
  const {
    state,
    activeProject,
    setActiveProjectId,
    updateRequirementStatus,
    addProject,
    setActiveView,
  } = useApp();

  const [createOpen, setCreateOpen] = useState(false);
  const [name, setName] = useState('');
  const [client, setClient] = useState('');
  const [owner, setOwner] = useState(state.userName);
  const [dueDate, setDueDate] = useState('2027-03-15');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !client.trim()) return;
    addProject(name.trim(), client.trim(), owner.trim(), dueDate);
    setName('');
    setClient('');
    setCreateOpen(false);
  };

  const statusOrder: SignalStatus[] = ['confirmed', 'unclear', 'scope_change', 'missing'];

  const nextStatusLabel = (status: SignalStatus) => {
    switch (status) {
      case 'confirmed':
        return { text: 'Confirmed', cls: 'bg-confirmed-container text-on-confirmed-container' };
      case 'unclear':
        return { text: 'Unclear', cls: 'bg-unclear-container text-on-unclear-container' };
      case 'scope_change':
        return { text: 'Scope Change', cls: 'bg-destructive-container text-on-destructive-container' };
      default:
        return { text: 'Missing', cls: 'bg-missing-container text-on-missing-container' };
    }
  };

  return (
    <WorkspaceShell
      headerTitle="All Projects & Requirements"
    >
      <IllustrativeBanner
        compact
        kicker="Project Portfolio & Requirement Baselines"
        title="All Projects & Requirements"
        description="Inspect extracted specifications, toggle requirement verification states, and align engineering effort before approving client handoffs."
        imageSrc={THUMB_FIELDOPS}
        imageAlt="Architectural isometric logistics dispatch board and connected schedule cards"
        metaItems={[`${state.projects.length} active engagements`, `Active: ${activeProject.name}`]}
        actions={
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-gradient-to-r from-primary to-accent-indigo px-4 text-[13px] font-medium text-white shadow-sm hover:opacity-95 transition-opacity"
          >
            <Plus className="w-4 h-4" />
            <span>New Project</span>
          </button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-start">
        {/* Project List */}
        <div className="rounded-xl studio-card overflow-hidden">
          <div className="px-4 py-3 border-b border-outline">
            <h2 className="text-[14px] font-semibold text-on-surface">
              Workspace Projects ({state.projects.length})
            </h2>
          </div>
          <div className="divide-y divide-outline">
            {state.projects.map((proj) => {
              const selected = proj.id === activeProject.id;
              const stage = LIFECYCLE_STAGES.find((s) => s.id === proj.lifecycleStage);
              return (
                <button
                  key={proj.id}
                  type="button"
                  onClick={() => setActiveProjectId(proj.id)}
                  className={`relative w-full px-4 py-3 text-left flex flex-col gap-1 transition-colors ${
                    selected ? '' : 'hover:bg-surface-subtle'
                  }`}
                >
                  {selected && (
                    <motion.span
                      layoutId="projects-active-row"
                      transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                      className="absolute inset-0 bg-primary-container/50"
                    />
                  )}
                  <div className="relative z-10 flex items-center justify-between gap-2">
                    <span className="text-[13px] font-medium text-on-surface truncate">{proj.name}</span>
                    <span className="font-mono text-[12px] text-on-surface-secondary tabular-nums shrink-0">
                      {proj.readiness}%
                    </span>
                  </div>
                  <div className="relative z-10 text-[12px] text-on-surface-secondary truncate">
                    {proj.client} · {stage?.short}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Selected Project Requirements */}
        <motion.div
          key={activeProject.id}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-2 rounded-xl studio-card overflow-hidden"
        >
          <div className="p-4 border-b border-outline flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="text-[16px] font-semibold text-on-surface">{activeProject.name}</h1>
              <p className="text-[13px] text-on-surface-secondary">
                {activeProject.client} · Owner: {activeProject.owner} · Due {activeProject.dueDate} ·{' '}
                {activeProject.baselineVersion}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setActiveView('reports')}
              className="rounded border border-outline bg-surface px-3 py-1.5 text-[12px] font-medium text-on-surface hover:bg-surface-subtle"
            >
              Export Brief
            </button>
          </div>

          {activeProject.requirements.length === 0 ? (
            <div className="p-8 text-center flex flex-col items-center gap-2">
              <div className="text-[14px] font-medium text-on-surface">No requirements yet</div>
              <p className="text-[13px] text-on-surface-secondary">
                Import a brief or approve items from the Communication Inbox to populate this project.
              </p>
              <button
                type="button"
                onClick={() => setActiveView('reports')}
                className="mt-1 rounded bg-primary px-3 py-1.5 text-[12px] font-medium text-on-primary hover:bg-primary-hover"
              >
                Import Requirements
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-[13px]">
                <thead>
                  <tr className="border-b border-outline bg-surface-subtle text-on-surface-secondary text-[12px]">
                    <th className="py-2.5 px-4 font-medium">Code</th>
                    <th className="py-2.5 px-4 font-medium">Requirement</th>
                    <th className="py-2.5 px-4 font-medium">Estimate</th>
                    <th className="py-2.5 px-4 font-medium text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-outline">
                  {activeProject.requirements.map((req) => {
                    const badge = nextStatusLabel(req.status);
                    return (
                      <tr key={req.id} className="hover:bg-surface-subtle/50 transition-colors">
                        <td className="py-3 px-4 font-mono text-[12px] text-on-surface-secondary align-top whitespace-nowrap">
                          {req.code}
                        </td>
                        <td className="py-3 px-4 align-top">
                          <div className="font-medium text-on-surface">{req.title}</div>
                          <div className="text-[12px] text-on-surface-secondary mt-0.5">{req.detail}</div>
                          <div className="text-[11px] text-on-surface-muted mt-1">Source: {req.source}</div>
                        </td>
                        <td className="py-3 px-4 font-mono text-[12px] text-on-surface align-top whitespace-nowrap tabular-nums">
                          {req.hoursMin}–{req.hoursMax} hrs
                        </td>
                        <td className="py-3 px-4 text-right align-top whitespace-nowrap">
                          <button
                            type="button"
                            title="Click to cycle status"
                            onClick={() => {
                              const next = statusOrder[(statusOrder.indexOf(req.status) + 1) % statusOrder.length];
                              updateRequirementStatus(activeProject.id, req.id, next);
                            }}
                            className={`rounded px-2 py-0.5 text-[12px] font-medium transition-opacity hover:opacity-85 ${badge.cls}`}
                          >
                            {badge.text}
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </motion.div>
      </div>

      <AnimatePresence>
      {createOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.15 }}
            className="fixed inset-0 bg-on-surface/40 backdrop-blur-[2px]"
            onClick={() => setCreateOpen(false)}
          />
          <motion.form
            onSubmit={handleCreate}
            initial={{ opacity: 0, scale: 0.96, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: 8 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-md rounded-lg border border-outline bg-surface p-5 shadow-raised flex flex-col gap-3"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-[16px] font-semibold text-on-surface">Create New Project</h2>
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                aria-label="Close modal"
                className="h-8 w-8 rounded flex items-center justify-center text-on-surface-secondary hover:bg-surface-subtle"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-medium text-on-surface">Project name</span>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Harbor Scheduling Portal"
                className="rounded border border-outline bg-background px-3 py-2 text-[13px] text-on-surface"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-medium text-on-surface">Client organization</span>
              <input
                type="text"
                required
                value={client}
                onChange={(e) => setClient(e.target.value)}
                placeholder="e.g. Harbor Health"
                className="rounded border border-outline bg-background px-3 py-2 text-[13px] text-on-surface"
              />
            </label>
            <div className="grid grid-cols-2 gap-3">
              <label className="flex flex-col gap-1">
                <span className="text-[12px] font-medium text-on-surface">Owner</span>
                <input
                  type="text"
                  value={owner}
                  onChange={(e) => setOwner(e.target.value)}
                  className="rounded border border-outline bg-background px-3 py-2 text-[13px] text-on-surface"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[12px] font-medium text-on-surface">Target date</span>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="rounded border border-outline bg-background px-3 py-2 text-[13px] text-on-surface"
                />
              </label>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="h-9 rounded-lg border border-outline bg-surface px-3.5 text-[13px] font-medium text-on-surface hover:bg-surface-subtle transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-9 rounded-lg bg-primary px-4 text-[13px] font-semibold text-on-primary hover:bg-primary-hover transition-colors"
              >
                Create Project
              </button>
            </div>
          </motion.form>
        </div>
      )}
      </AnimatePresence>
    </WorkspaceShell>
  );
}
