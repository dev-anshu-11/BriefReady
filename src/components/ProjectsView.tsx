import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  Copy,
  HelpCircle,
  Pencil,
  Plus,
  Search,
  Share,
  Trash2,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { THUMB_FIELDOPS } from '../data/seedData';
import { LIFECYCLE_STAGES, type Project, type SignalStatus } from '../types';
import { IllustrativeBanner } from './StudioArt';
import { WorkspaceShell } from './WorkspaceShell';

export function ProjectsView() {
  const {
    state,
    activeProject,
    setActiveProjectId,
    updateRequirementStatus,
    addRequirement,
    deleteRequirement,
    addProject,
    updateProject,
    duplicateProject,
    deleteProject,
    setActiveView,
  } = useApp();

  const [projectSearch, setProjectSearch] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [name, setName] = useState('');
  const [client, setClient] = useState('');
  const [owner, setOwner] = useState(state.userName);
  const [dueDate, setDueDate] = useState('2027-03-15');

  // Edit project modal
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [editName, setEditName] = useState('');
  const [editClient, setEditClient] = useState('');
  const [editOwner, setEditOwner] = useState('');
  const [editDueDate, setEditDueDate] = useState('');

  // Delete confirmation modal
  const [deletingProject, setDeletingProject] = useState<Project | null>(null);

  // Add requirement inline form
  const [newReqTitle, setNewReqTitle] = useState('');
  const [newReqDetail, setNewReqDetail] = useState('');
  const [newReqStatus, setNewReqStatus] = useState<SignalStatus>('confirmed');

  const filteredProjects = useMemo(() => {
    const q = projectSearch.trim().toLowerCase();
    if (!q) return state.projects;
    return state.projects.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.client.toLowerCase().includes(q) ||
        p.owner.toLowerCase().includes(q)
    );
  }, [state.projects, projectSearch]);

  const openEditModal = (proj: Project) => {
    setEditingProject(proj);
    setEditName(proj.name);
    setEditClient(proj.client);
    setEditOwner(proj.owner);
    setEditDueDate(proj.dueDate);
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !client.trim()) return;
    addProject(name.trim(), client.trim(), owner.trim(), dueDate);
    setName('');
    setClient('');
    setCreateOpen(false);
  };

  const handleEditSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProject || !editName.trim() || !editClient.trim()) return;
    updateProject(editingProject.id, {
      name: editName,
      client: editClient,
      owner: editOwner,
      dueDate: editDueDate,
    });
    setEditingProject(null);
  };

  const handleAddReq = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReqTitle.trim()) return;
    addRequirement(activeProject.id, newReqTitle, newReqDetail, newReqStatus);
    setNewReqTitle('');
    setNewReqDetail('');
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

  const canDelete = state.projects.length > 1;
  const deletingClarificationCount = deletingProject
    ? state.clarifications.filter((c) => c.projectId === deletingProject.id).length
    : 0;

  return (
    <WorkspaceShell headerTitle="All Projects & Requirements">
      <IllustrativeBanner
        compact
        kicker="Project Portfolio & Requirement Baselines"
        title="All Projects & Requirements"
        description="Create, edit, duplicate, or delete projects, manage extracted specifications, and toggle requirement verification states before client handoff."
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
          <div className="px-4 py-3 border-b border-outline space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-[14px] font-semibold text-on-surface">
                Workspace Projects ({state.projects.length})
              </h2>
              <button
                type="button"
                onClick={() => setCreateOpen(true)}
                className="h-7 inline-flex items-center gap-1 rounded-md border border-outline bg-surface px-2 text-[11px] font-medium text-on-surface hover:bg-surface-subtle"
              >
                <Plus className="w-3 h-3" /> Add
              </button>
            </div>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-on-surface-muted absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={projectSearch}
                onChange={(e) => setProjectSearch(e.target.value)}
                placeholder="Search projects or clients…"
                className="w-full h-8 rounded-lg border border-outline bg-background pl-8 pr-2.5 text-[12px] text-on-surface placeholder:text-on-surface-muted"
              />
            </div>
          </div>

          <div className="divide-y divide-outline">
            {filteredProjects.length === 0 ? (
              <div className="p-5 text-center text-[12px] text-on-surface-muted">
                No projects match “{projectSearch}”.
              </div>
            ) : (
              filteredProjects.map((proj) => {
                const selected = proj.id === activeProject.id;
                const stage = LIFECYCLE_STAGES.find((s) => s.id === proj.lifecycleStage);
                return (
                  <div
                    key={proj.id}
                    className={`relative group flex items-center gap-1 px-3 py-2.5 transition-colors ${
                      selected ? '' : 'hover:bg-surface-subtle'
                    }`}
                  >
                    {selected && (
                      <motion.span
                        layoutId="projects-active-row"
                        transition={{ type: 'spring', stiffness: 460, damping: 36 }}
                        className="absolute inset-0 bg-primary-container/50 pointer-events-none"
                      />
                    )}
                    <button
                      type="button"
                      onClick={() => setActiveProjectId(proj.id)}
                      className="relative z-10 flex-1 min-w-0 text-left flex flex-col gap-0.5 py-0.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[13px] font-medium text-on-surface truncate">{proj.name}</span>
                        <span className="font-mono text-[11px] text-on-surface-secondary tabular-nums shrink-0">
                          {proj.readiness}%
                        </span>
                      </div>
                      <div className="text-[12px] text-on-surface-secondary truncate">
                        {proj.client} · {stage?.short}
                      </div>
                    </button>
                    <div className="relative z-10 flex items-center gap-0.5 shrink-0 opacity-85 group-hover:opacity-100">
                      <button
                        type="button"
                        onClick={() => openEditModal(proj)}
                        title={`Edit ${proj.name}`}
                        aria-label={`Edit ${proj.name}`}
                        className="h-7 w-7 rounded flex items-center justify-center text-on-surface-secondary hover:bg-surface hover:text-on-surface"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={!canDelete}
                        onClick={() => setDeletingProject(proj)}
                        title={canDelete ? `Delete ${proj.name}` : 'Keep at least one project'}
                        aria-label={`Delete ${proj.name}`}
                        className="h-7 w-7 rounded flex items-center justify-center text-on-surface-secondary hover:bg-destructive-container hover:text-destructive disabled:opacity-35"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })
            )}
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
          <div className="p-4 border-b border-outline flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0">
              <h1 className="text-[16px] font-semibold text-on-surface">{activeProject.name}</h1>
              <p className="text-[13px] text-on-surface-secondary">
                {activeProject.client} · Owner: {activeProject.owner} · Due {activeProject.dueDate} ·{' '}
                {activeProject.baselineVersion}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => openEditModal(activeProject)}
                className="h-8 inline-flex items-center gap-1.5 rounded-lg border border-outline bg-surface px-2.5 text-[12px] font-medium text-on-surface hover:bg-surface-subtle"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>Edit</span>
              </button>
              <button
                type="button"
                onClick={() => duplicateProject(activeProject.id)}
                className="h-8 inline-flex items-center gap-1.5 rounded-lg border border-outline bg-surface px-2.5 text-[12px] font-medium text-on-surface hover:bg-surface-subtle"
              >
                <Copy className="w-3.5 h-3.5" />
                <span>Duplicate</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveView('clarifications')}
                className="h-8 inline-flex items-center gap-1.5 rounded-lg border border-outline bg-surface px-2.5 text-[12px] font-medium text-on-surface hover:bg-surface-subtle"
              >
                <HelpCircle className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Clarifications</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveView('reports')}
                className="h-8 inline-flex items-center gap-1.5 rounded-lg border border-outline bg-surface px-2.5 text-[12px] font-medium text-on-surface hover:bg-surface-subtle"
              >
                <Share className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Export Brief</span>
              </button>
              <button
                type="button"
                disabled={!canDelete}
                onClick={() => setDeletingProject(activeProject)}
                title={canDelete ? `Delete ${activeProject.name}` : 'Keep at least one project in the workspace'}
                className="h-8 inline-flex items-center gap-1.5 rounded-lg border border-destructive/30 bg-destructive-container/40 px-2.5 text-[12px] font-medium text-on-destructive-container hover:bg-destructive-container disabled:opacity-40"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete</span>
              </button>
            </div>
          </div>

          {activeProject.requirements.length === 0 ? (
            <div className="p-8 text-center flex flex-col items-center gap-2">
              <div className="text-[14px] font-medium text-on-surface">No requirements yet</div>
              <p className="text-[13px] text-on-surface-secondary">
                Add a requirement below, push a brief from Brief Analyzer, or approve items from the Communication Inbox.
              </p>
              <button
                type="button"
                onClick={() => setActiveView('brief_analyzer')}
                className="mt-1 rounded-lg bg-primary px-3 py-1.5 text-[12px] font-medium text-on-primary hover:bg-primary-hover"
              >
                Open Brief Analyzer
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
                    <th className="py-2.5 px-3 font-medium text-right">Action</th>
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
                        <td className="py-3 px-3 text-right align-top whitespace-nowrap">
                          <button
                            type="button"
                            onClick={() => deleteRequirement(activeProject.id, req.id)}
                            title={`Delete ${req.code}`}
                            aria-label={`Delete ${req.code}`}
                            className="h-7 w-7 inline-flex items-center justify-center rounded text-on-surface-muted hover:bg-destructive-container hover:text-destructive transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Add Requirement Bar */}
          <form onSubmit={handleAddReq} className="p-4 border-t border-outline bg-surface-subtle/50 flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={newReqTitle}
              onChange={(e) => setNewReqTitle(e.target.value)}
              placeholder="New requirement title…"
              className="flex-1 h-9 rounded-lg border border-outline bg-background px-3 text-[13px] text-on-surface"
            />
            <input
              type="text"
              value={newReqDetail}
              onChange={(e) => setNewReqDetail(e.target.value)}
              placeholder="Short detail (optional)"
              className="flex-1 h-9 rounded-lg border border-outline bg-background px-3 text-[13px] text-on-surface"
            />
            <select
              value={newReqStatus}
              onChange={(e) => setNewReqStatus(e.target.value as SignalStatus)}
              aria-label="New requirement status"
              className="h-9 rounded-lg border border-outline bg-background px-2.5 text-[12px] text-on-surface"
            >
              <option value="confirmed">Confirmed</option>
              <option value="unclear">Unclear</option>
              <option value="scope_change">Scope Change</option>
              <option value="missing">Missing</option>
            </select>
            <button
              type="submit"
              disabled={!newReqTitle.trim()}
              className="h-9 inline-flex items-center justify-center gap-1 rounded-lg bg-primary px-3.5 text-[12px] font-semibold text-on-primary hover:bg-primary-hover disabled:opacity-45 shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add</span>
            </button>
          </form>
        </motion.div>
      </div>

      {/* Create Project Modal */}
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
              className="relative z-10 w-full max-w-md rounded-xl border border-outline bg-surface p-5 shadow-raised flex flex-col gap-3"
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
                  className="rounded-lg border border-outline bg-background px-3 py-2 text-[13px] text-on-surface"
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
                  className="rounded-lg border border-outline bg-background px-3 py-2 text-[13px] text-on-surface"
                />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="text-[12px] font-medium text-on-surface">Owner</span>
                  <input
                    type="text"
                    value={owner}
                    onChange={(e) => setOwner(e.target.value)}
                    className="rounded-lg border border-outline bg-background px-3 py-2 text-[13px] text-on-surface"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[12px] font-medium text-on-surface">Target date</span>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="rounded-lg border border-outline bg-background px-3 py-2 text-[13px] text-on-surface"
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

      {/* Edit Project Modal */}
      <AnimatePresence>
        {editingProject && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="fixed inset-0 bg-on-surface/40 backdrop-blur-[2px]"
              onClick={() => setEditingProject(null)}
            />
            <motion.form
              onSubmit={handleEditSave}
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 8 }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 w-full max-w-md rounded-xl border border-outline bg-surface p-5 shadow-raised flex flex-col gap-3"
            >
              <div className="flex items-center justify-between">
                <h2 className="text-[16px] font-semibold text-on-surface">Edit Project</h2>
                <button
                  type="button"
                  onClick={() => setEditingProject(null)}
                  aria-label="Close edit modal"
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
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="rounded-lg border border-outline bg-background px-3 py-2 text-[13px] text-on-surface"
                />
              </label>
              <label className="flex flex-col gap-1">
                <span className="text-[12px] font-medium text-on-surface">Client organization</span>
                <input
                  type="text"
                  required
                  value={editClient}
                  onChange={(e) => setEditClient(e.target.value)}
                  className="rounded-lg border border-outline bg-background px-3 py-2 text-[13px] text-on-surface"
                />
              </label>
              <div className="grid grid-cols-2 gap-3">
                <label className="flex flex-col gap-1">
                  <span className="text-[12px] font-medium text-on-surface">Owner</span>
                  <input
                    type="text"
                    value={editOwner}
                    onChange={(e) => setEditOwner(e.target.value)}
                    className="rounded-lg border border-outline bg-background px-3 py-2 text-[13px] text-on-surface"
                  />
                </label>
                <label className="flex flex-col gap-1">
                  <span className="text-[12px] font-medium text-on-surface">Target date</span>
                  <input
                    type="date"
                    value={editDueDate}
                    onChange={(e) => setEditDueDate(e.target.value)}
                    className="rounded-lg border border-outline bg-background px-3 py-2 text-[13px] text-on-surface"
                  />
                </label>
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setEditingProject(null)}
                  className="h-9 rounded-lg border border-outline bg-surface px-3.5 text-[13px] font-medium text-on-surface hover:bg-surface-subtle transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-9 rounded-lg bg-primary px-4 text-[13px] font-semibold text-on-primary hover:bg-primary-hover transition-colors"
                >
                  Save Changes
                </button>
              </div>
            </motion.form>
          </div>
        )}
      </AnimatePresence>

      {/* Delete Project Confirmation Modal */}
      <AnimatePresence>
        {deletingProject && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              className="fixed inset-0 bg-on-surface/45 backdrop-blur-[2px]"
              onClick={() => setDeletingProject(null)}
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="br-delete-project-title"
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 8 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 w-full max-w-md rounded-xl border border-outline bg-surface p-5 shadow-raised space-y-4"
            >
              <div className="flex items-start gap-3">
                <div className="h-10 w-10 rounded-lg bg-destructive-container text-on-destructive-container flex items-center justify-center shrink-0">
                  <AlertTriangle className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h2 id="br-delete-project-title" className="text-[16px] font-semibold text-on-surface">
                    Delete “{deletingProject.name}”?
                  </h2>
                  <p className="text-[13px] text-on-surface-secondary leading-relaxed">
                    This permanently removes this project along with{' '}
                    <strong>{deletingProject.requirements.length}</strong> requirement(s) and{' '}
                    <strong>{deletingClarificationCount}</strong> clarification(s). Linked inbox messages will be
                    unassigned.
                  </p>
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setDeletingProject(null)}
                  className="h-9 rounded-lg border border-outline bg-surface px-3.5 text-[13px] font-medium text-on-surface hover:bg-surface-subtle transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => {
                    deleteProject(deletingProject.id);
                    setDeletingProject(null);
                  }}
                  className="h-9 rounded-lg bg-destructive px-4 text-[13px] font-semibold text-on-destructive hover:opacity-90 transition-opacity"
                >
                  Delete Project
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </WorkspaceShell>
  );
}
