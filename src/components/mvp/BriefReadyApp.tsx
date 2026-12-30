import { useCallback, useEffect, useState } from 'react';
import {
  Archive,
  ArrowRight,
  BookOpen,
  CheckSquare,
  FolderOpen,
  History,
  Inbox,
  LogOut,
  Moon,
  Plus,
  RotateCcw,
  Sun,
  X,
} from 'lucide-react';
import {
  PROJECT_DOMAINS,
  type AuthUser,
  type ProjectDetailBundle,
  type ProjectSummary,
} from '../../types/domain';
import { briefApi, getStoredToken, setStoredToken } from '../../services/briefApi';
import { LandingEntry } from './LandingEntry';
import { DemoBanner, EmptyStateCard, WorkflowStepper, type ProjectTab } from './ui';
import { SourcesView } from './SourcesView';
import { RequirementsView } from './RequirementsView';
import { ClarifyDecideView } from './ClarifyDecideView';
import { BriefBuilderView } from './BriefBuilderView';
import { DeveloperHandoffView, ScopeGovernanceView } from './ScopeHandoffView';
import { MemoryView } from './MemoryView';
import { ReviewCenterView } from './ReviewCenterView';

type TopRoute = 'projects' | 'project' | 'review' | 'memory';

export function BriefReadyApp() {
  const [booting, setBooting] = useState(true);
  const [aiMode, setAiMode] = useState('local_rule_based');
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem('briefready-theme') === 'dark';
    } catch {
      return false;
    }
  });

  const [route, setRoute] = useState<TopRoute>('projects');
  const [projects, setProjects] = useState<ProjectSummary[]>([]);
  const [showArchived, setShowArchived] = useState(false);
  const [activeBundle, setActiveBundle] = useState<ProjectDetailBundle | null>(null);
  const [activeTab, setActiveTab] = useState<ProjectTab>('overview');
  const [createOpen, setCreateOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newClient, setNewClient] = useState('');
  const [newDomain, setNewDomain] = useState<string>('E-commerce Systems');
  const [newDesc, setNewDesc] = useState('');
  const [resetting, setResetting] = useState(false);
  const [toast, setToast] = useState<{ text: string; tone: 'confirmed' | 'unclear' | 'destructive' | 'primary' } | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    try {
      localStorage.setItem('briefready-theme', isDark ? 'dark' : 'light');
    } catch {
      // ignore
    }
  }, [isDark]);

  const showToast = useCallback(
    (text: string, tone: 'confirmed' | 'unclear' | 'destructive' | 'primary' = 'confirmed') => {
      setToast({ text, tone });
      window.setTimeout(() => {
        setToast((curr) => (curr?.text === text ? null : curr));
      }, 3600);
    },
    []
  );

  const loadProjects = useCallback(async (includeArch = showArchived) => {
    const res = await briefApi.listProjects(includeArch);
    setProjects(res.projects);
    return res.projects;
  }, [showArchived]);

  const openProject = useCallback(async (projectId: string, tab: ProjectTab = 'overview') => {
    const bundle = await briefApi.getProject(projectId);
    setActiveBundle(bundle);
    setActiveTab(tab);
    setRoute('project');
  }, []);

  const refreshActiveBundle = useCallback(async () => {
    if (!activeBundle) return;
    const bundle = await briefApi.getProject(activeBundle.project.id);
    setActiveBundle(bundle);
    await loadProjects();
  }, [activeBundle, loadProjects]);

  useEffect(() => {
    (async () => {
      try {
        const health = await briefApi.health();
        setAiMode(health.aiMode);
      } catch {
        // ignore
      }
      if (getStoredToken()) {
        try {
          const me = await briefApi.me();
          setUser(me.user);
          const list = await briefApi.listProjects(false);
          setProjects(list.projects);
          if (me.user.isDemo && list.projects[0]) {
            const b = await briefApi.getProject(list.projects[0].id);
            setActiveBundle(b);
            setRoute('project');
            setActiveTab('requirements');
          }
        } catch {
          setStoredToken(null);
        }
      }
      setBooting(false);
    })();
  }, []);

  const handleAuthenticated = async (authedUser: AuthUser, enterDemo?: boolean) => {
    setUser(authedUser);
    const list = await loadProjects(false);
    if (enterDemo && list[0]) {
      await openProject(list[0].id, 'overview');
      showToast('Welcome to the Crumb & Co Bakery demo! Follow steps 1 → 6.', 'primary');
    } else {
      setRoute('projects');
      setActiveBundle(null);
    }
  };

  const handleSignOut = async () => {
    try {
      await briefApi.logout();
    } catch {
      // ignore
    }
    setStoredToken(null);
    setUser(null);
    setProjects([]);
    setActiveBundle(null);
    setRoute('projects');
  };

  const handleResetDemo = async () => {
    setResetting(true);
    try {
      await briefApi.resetDemo();
      const list = await loadProjects(false);
      if (list[0]) {
        await openProject(list[0].id, 'overview');
      }
      showToast('Demo sandbox reset to original Crumb & Co Bakery state.', 'confirmed');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Reset failed.', 'destructive');
    } finally {
      setResetting(false);
    }
  };

  const handleCreateProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    try {
      const bundle = await briefApi.createProject({
        name: newName.trim(),
        clientName: newClient.trim(),
        domainProfiles: [newDomain],
        description: newDesc.trim(),
      });
      setNewName('');
      setNewClient('');
      setNewDesc('');
      setCreateOpen(false);
      await loadProjects();
      setActiveBundle(bundle);
      setActiveTab('sources');
      setRoute('project');
      showToast('Project created! Start by pasting a client message.', 'confirmed');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Failed to create project.', 'destructive');
    }
  };

  if (booting) {
    return (
      <div className="min-h-screen bg-background text-on-surface flex items-center justify-center">
        <p className="text-[14px] text-on-surface-secondary">Loading BriefReady...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <LandingEntry
        onAuthenticated={handleAuthenticated}
        aiMode={aiMode}
        isDark={isDark}
        onToggleTheme={() => setIsDark((d) => !d)}
      />
    );
  }

  const toastClasses =
    toast?.tone === 'destructive'
      ? 'border-destructive/40 bg-destructive-container text-on-destructive-container'
      : toast?.tone === 'unclear'
      ? 'border-unclear/40 bg-unclear-container text-on-unclear-container'
      : toast?.tone === 'primary'
      ? 'border-primary/40 bg-primary-container text-on-primary-container'
      : 'border-confirmed/40 bg-confirmed-container text-on-confirmed-container';

  return (
    <div className="min-h-screen bg-background text-on-surface flex flex-col">
      {user.isDemo && (
        <DemoBanner onReset={handleResetDemo} onSignOut={handleSignOut} resetting={resetting} />
      )}

      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-30 h-14 border-b border-outline bg-surface px-4 sm:px-6 flex items-center justify-between gap-3">
        <div className="flex items-center gap-4 min-w-0">
          <button
            type="button"
            onClick={() => setRoute('projects')}
            className="flex items-center gap-2 shrink-0"
          >
            <div className="h-8 w-8 rounded-lg bg-primary text-on-primary flex items-center justify-center">
              <CheckSquare className="w-4 h-4" />
            </div>
            <span className="font-headline text-[15px] font-bold text-on-surface hidden sm:inline">
              BriefReady
            </span>
          </button>

          <nav className="flex items-center gap-1" aria-label="Main navigation">
            <button
              type="button"
              onClick={() => setRoute('projects')}
              className={`h-9 inline-flex items-center gap-1.5 rounded-lg px-3 text-[13px] font-medium transition-colors ${
                route === 'projects'
                  ? 'bg-primary-container text-on-primary-container'
                  : 'text-on-surface-secondary hover:bg-surface-subtle hover:text-on-surface'
              }`}
            >
              <FolderOpen className="w-4 h-4" />
              <span>Projects</span>
            </button>
            <button
              type="button"
              onClick={() => setRoute('review')}
              className={`h-9 inline-flex items-center gap-1.5 rounded-lg px-3 text-[13px] font-medium transition-colors ${
                route === 'review'
                  ? 'bg-primary-container text-on-primary-container'
                  : 'text-on-surface-secondary hover:bg-surface-subtle hover:text-on-surface'
              }`}
            >
              <Inbox className="w-4 h-4" />
              <span>Review Center</span>
            </button>
            <button
              type="button"
              onClick={() => setRoute('memory')}
              className={`h-9 inline-flex items-center gap-1.5 rounded-lg px-3 text-[13px] font-medium transition-colors ${
                route === 'memory'
                  ? 'bg-primary-container text-on-primary-container'
                  : 'text-on-surface-secondary hover:bg-surface-subtle hover:text-on-surface'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>Memory</span>
            </button>
          </nav>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="hidden md:inline-flex items-center rounded-md border border-outline bg-surface-subtle px-2.5 py-1 text-[12px] text-on-surface-secondary">
            {user.organizationName}
          </span>
          <button
            type="button"
            onClick={() => setIsDark((d) => !d)}
            aria-label="Toggle theme"
            className="h-9 w-9 rounded-lg border border-outline bg-surface flex items-center justify-center text-on-surface-secondary hover:bg-surface-subtle"
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <button
            type="button"
            onClick={handleSignOut}
            aria-label="Sign out"
            className="h-9 inline-flex items-center gap-1.5 rounded-lg border border-outline bg-surface px-2.5 text-[12px] font-medium text-on-surface-secondary hover:bg-surface-subtle"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Sign out</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 space-y-5">
        {route === 'projects' && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="font-headline text-[24px] font-bold text-on-surface">Projects</h1>
                <p className="text-[14px] text-on-surface-secondary">
                  Each project keeps sources, evidence, decisions, and briefs isolated.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const next = !showArchived;
                    setShowArchived(next);
                    loadProjects(next);
                  }}
                  className="h-10 inline-flex items-center gap-1.5 rounded-lg border border-outline bg-surface px-3 text-[13px] text-on-surface-secondary hover:bg-surface-subtle"
                >
                  <Archive className="w-4 h-4" />
                  <span>{showArchived ? 'Hide archived' : 'Show archived'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setCreateOpen(true)}
                  className="h-10 inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 text-[14px] font-semibold text-on-primary hover:bg-primary-hover"
                >
                  <Plus className="w-4 h-4" />
                  <span>New project</span>
                </button>
              </div>
            </div>

            {createOpen && (
              <form onSubmit={handleCreateProject} className="rounded-xl border border-outline bg-surface p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="font-headline text-[16px] font-semibold text-on-surface">Create project</h2>
                  <button type="button" onClick={() => setCreateOpen(false)} aria-label="Close" className="p-1 text-on-surface-secondary">
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <label className="block space-y-1">
                    <span className="text-[12px] font-medium text-on-surface">Project name *</span>
                    <input
                      type="text"
                      required
                      value={newName}
                      onChange={(e) => setNewName(e.target.value)}
                      placeholder="e.g., Inventory Mobile App"
                      className="w-full h-10 rounded-lg border border-outline bg-background px-3 text-[14px] text-on-surface"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-[12px] font-medium text-on-surface">Client name (optional)</span>
                    <input
                      type="text"
                      value={newClient}
                      onChange={(e) => setNewClient(e.target.value)}
                      placeholder="e.g., Acme Corp"
                      className="w-full h-10 rounded-lg border border-outline bg-background px-3 text-[14px] text-on-surface"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-[12px] font-medium text-on-surface">Category</span>
                    <select
                      value={newDomain}
                      onChange={(e) => setNewDomain(e.target.value)}
                      className="w-full h-10 rounded-lg border border-outline bg-background px-3 text-[14px] text-on-surface"
                    >
                      {PROJECT_DOMAINS.map((d) => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                    </select>
                  </label>
                </div>
                <label className="block space-y-1">
                  <span className="text-[12px] font-medium text-on-surface">Short description (optional)</span>
                  <input
                    type="text"
                    value={newDesc}
                    onChange={(e) => setNewDesc(e.target.value)}
                    placeholder="One line describing what this project aims to build"
                    className="w-full h-10 rounded-lg border border-outline bg-background px-3 text-[14px] text-on-surface"
                  />
                </label>
                <div className="flex justify-end gap-2">
                  <button type="button" onClick={() => setCreateOpen(false)} className="h-9 rounded-lg border border-outline px-3 text-[13px]">
                    Cancel
                  </button>
                  <button type="submit" className="h-9 rounded-lg bg-primary px-4 text-[13px] font-semibold text-on-primary">
                    Create &amp; open
                  </button>
                </div>
              </form>
            )}

            {projects.length === 0 ? (
              <EmptyStateCard
                title="Start your first project"
                description="Create a project with just a name, then paste a client email or message to extract evidence-backed requirements."
                actionLabel="Create project"
                onAction={() => setCreateOpen(true)}
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {projects.map((p) => (
                  <article
                    key={p.id}
                    className="rounded-xl border border-outline bg-surface p-5 flex flex-col justify-between gap-4 hover:border-outline-strong transition-colors"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-start justify-between gap-2">
                        <h2 className="font-headline text-[17px] font-semibold text-on-surface">{p.name}</h2>
                        {p.isDemo && (
                          <span className="rounded bg-unclear-container px-2 py-0.5 text-[11px] font-medium text-on-unclear-container shrink-0">
                            DEMO
                          </span>
                        )}
                      </div>
                      <p className="text-[13px] text-on-surface-secondary">
                        {p.clientName || 'No client specified'} · {p.domainProfiles.join(', ') || 'Custom'}
                      </p>
                      <div className="flex flex-wrap gap-2 pt-2 text-[12px]">
                        <span className="rounded-md bg-confirmed-container/60 px-2 py-0.5 text-on-confirmed-container font-medium">
                          {p.counts.confirmedAccepted} confirmed
                        </span>
                        <span className="rounded-md bg-unclear-container/60 px-2 py-0.5 text-on-unclear-container font-medium">
                          {p.counts.unclearOpen} unclear
                        </span>
                        <span className="rounded-md bg-missing-container px-2 py-0.5 text-on-missing-container font-medium">
                          {p.counts.missingDecisionsOpen} missing
                        </span>
                        <span className="rounded-md bg-surface-subtle border border-outline px-2 py-0.5 text-on-surface-secondary">
                          {p.counts.questionsBlocking} blocking Qs
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-outline">
                      <button
                        type="button"
                        onClick={() => openProject(p.id, 'overview')}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3.5 py-2 text-[13px] font-medium text-on-primary hover:bg-primary-hover"
                      >
                        <span>Open project</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                      {p.archived ? (
                        <button
                          type="button"
                          onClick={async () => {
                            await briefApi.restoreProject(p.id);
                            loadProjects();
                          }}
                          className="inline-flex items-center gap-1 text-[12px] text-primary hover:underline"
                        >
                          <RotateCcw className="w-3.5 h-3.5" /> Restore
                        </button>
                      ) : (
                        <span className="text-[12px] text-on-surface-muted">
                          Next: {p.nextAction.label}
                        </span>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}

        {route === 'review' && (
          <ReviewCenterView
            bundle={activeBundle}
            onOpenProjectTab={openProject}
            onRefresh={refreshActiveBundle}
            onToast={showToast}
          />
        )}

        {route === 'memory' && (
          <MemoryView activeProjectId={activeBundle?.project.id} onToast={showToast} />
        )}

        {route === 'project' && activeBundle && (
          <div className="space-y-4">
            {/* Project breadcrumb header */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <button
                  type="button"
                  onClick={() => setRoute('projects')}
                  className="text-[12px] text-on-surface-secondary hover:text-primary"
                >
                  ← All projects
                </button>
                <div className="flex flex-wrap items-center gap-2 mt-0.5">
                  <button
                    type="button"
                    onClick={() => setActiveTab('overview')}
                    className="font-headline text-[22px] font-bold text-on-surface hover:text-primary text-left"
                  >
                    {activeBundle.project.name}
                  </button>
                  {activeBundle.project.clientName && (
                    <span className="text-[13px] text-on-surface-secondary">
                      · {activeBundle.project.clientName}
                    </span>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('overview')}
                className={`h-9 rounded-lg px-3 text-[13px] font-medium border ${
                  activeTab === 'overview'
                    ? 'bg-primary-container text-on-primary-container border-primary/30'
                    : 'bg-surface border-outline text-on-surface-secondary hover:bg-surface-subtle'
                }`}
              >
                Overview
              </button>
            </div>

            <WorkflowStepper
              activeTab={activeTab}
              onSelect={setActiveTab}
              counts={activeBundle.project.counts}
            />

            {activeTab === 'overview' && (
              <div className="space-y-5">
                {/* Single Primary Next Action Card (FR-WSP-003) */}
                <section className="rounded-xl border border-primary/30 bg-primary-container/35 p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="text-[12px] font-semibold uppercase tracking-wide text-primary">
                      Recommended next action
                    </div>
                    <h2 className="font-headline text-[20px] font-bold text-on-surface">
                      {activeBundle.project.nextAction.label}
                    </h2>
                    <p className="text-[14px] text-on-surface-secondary max-w-2xl">
                      {activeBundle.project.nextAction.description}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveTab(activeBundle.project.nextAction.stage)}
                    className="min-h-[44px] shrink-0 inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-[14px] font-semibold text-on-primary hover:bg-primary-hover"
                  >
                    <span>{activeBundle.project.nextAction.label}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </section>

                {/* Real Record Counts */}
                <section className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {[
                    { label: 'Sources', value: activeBundle.project.counts.sources, tab: 'sources' as ProjectTab },
                    { label: 'Confirmed (Accepted)', value: activeBundle.project.counts.confirmedAccepted, tab: 'requirements' as ProjectTab },
                    { label: 'Unclear / Missing', value: activeBundle.project.counts.unclearOpen + activeBundle.project.counts.missingDecisionsOpen, tab: 'requirements' as ProjectTab },
                    { label: 'Blocking Questions', value: activeBundle.project.counts.questionsBlocking, tab: 'clarify' as ProjectTab },
                  ].map((stat) => (
                    <button
                      key={stat.label}
                      type="button"
                      onClick={() => setActiveTab(stat.tab)}
                      className="rounded-xl border border-outline bg-surface p-4 text-left hover:border-outline-strong transition-colors"
                    >
                      <div className="text-[26px] font-headline font-bold text-on-surface tabular-nums">
                        {stat.value}
                      </div>
                      <div className="text-[12px] text-on-surface-secondary mt-0.5">{stat.label}</div>
                    </button>
                  ))}
                </section>

                {/* Recent Audit History (Append-only) */}
                <section className="rounded-xl border border-outline bg-surface p-5 space-y-3">
                  <h3 className="font-headline text-[16px] font-semibold text-on-surface flex items-center gap-2">
                    <History className="w-4 h-4 text-primary" />
                    Audit History ({activeBundle.auditEvents.length})
                  </h3>
                  <div className="divide-y divide-outline">
                    {activeBundle.auditEvents.slice(0, 8).map((ev) => (
                      <div key={ev.id} className="py-2.5 flex flex-wrap items-baseline justify-between gap-2 text-[13px]">
                        <div>
                          <span className="font-medium text-on-surface">{ev.summary}</span>{' '}
                          <span className="text-[12px] text-on-surface-muted">
                            — {ev.actorName} ({ev.actorType === 'ai_service' ? 'AI proposal' : ev.actorType})
                          </span>
                        </div>
                        <span className="text-[11px] font-mono text-on-surface-muted">
                          {new Date(ev.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </span>
                      </div>
                    ))}
                  </div>
                </section>
              </div>
            )}

            {activeTab === 'sources' && (
              <SourcesView
                bundle={activeBundle}
                aiMode={aiMode}
                onRefresh={refreshActiveBundle}
                onNavigate={setActiveTab}
                onToast={showToast}
              />
            )}

            {activeTab === 'requirements' && (
              <RequirementsView
                bundle={activeBundle}
                onRefresh={refreshActiveBundle}
                onNavigate={setActiveTab}
                onToast={showToast}
              />
            )}

            {activeTab === 'clarify' && (
              <ClarifyDecideView
                bundle={activeBundle}
                onRefresh={refreshActiveBundle}
                onNavigate={setActiveTab}
                onToast={showToast}
              />
            )}

            {activeTab === 'brief' && (
              <BriefBuilderView
                bundle={activeBundle}
                isDemo={user.isDemo}
                onRefresh={refreshActiveBundle}
                onNavigate={setActiveTab}
                onToast={showToast}
              />
            )}

            {activeTab === 'governance' && (
              <ScopeGovernanceView
                bundle={activeBundle}
                onRefresh={refreshActiveBundle}
                onToast={showToast}
              />
            )}

            {activeTab === 'handoff' && (
              <DeveloperHandoffView
                bundle={activeBundle}
                onRefresh={refreshActiveBundle}
                onToast={showToast}
              />
            )}
          </div>
        )}
      </main>

      {/* Toast */}
      {toast && (
        <div
          role="status"
          className={`fixed bottom-4 right-4 z-50 max-w-sm rounded-lg border px-4 py-3 text-[13px] font-medium shadow-raised ${toastClasses}`}
        >
          {toast.text}
        </div>
      )}
    </div>
  );
}
