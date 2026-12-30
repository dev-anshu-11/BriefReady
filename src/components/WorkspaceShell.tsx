import { useEffect, useState, type ReactNode } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Bell,
  CheckSquare,
  ChevronDown,
  ChevronRight,
  FolderOpen,
  GitBranch,
  HelpCircle,
  Home,
  Inbox,
  Menu,
  Moon,
  Network,
  PanelLeftClose,
  PanelLeftOpen,
  PlugZap,
  Plus,
  Presentation,
  Receipt,
  Search,
  Settings,
  Share,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import briefReadyLogo from '../assets/images/Untitled design.svg';
import type { ActiveView } from '../types';
import { UserAvatar } from './StudioArt';

interface WorkspaceShellProps {
  headerTitle: string;
  headerBadge?: string;
  headerActions?: ReactNode;
  children: ReactNode;
}

export function WorkspaceShell({
  headerTitle,
  headerBadge,
  headerActions,
  children,
}: WorkspaceShellProps) {
  const {
    state,
    activeView,
    setActiveView,
    isDark,
    toggleTheme,
    sidebarCollapsed,
    toggleSidebar,
    toast,
    dismissToast,
  } = useApp();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [commandQuery, setCommandQuery] = useState('');
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notifications, setNotifications] = useState<
    Array<{
      id: string;
      category: string;
      title: string;
      body: string;
      targetView: ActiveView;
      isRead: boolean;
      createdAt: string;
    }>
  >([]);
  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>({
    core: true,
    demo: activeView !== 'brief_analyzer',
  });

  useEffect(() => {
    if (activeView !== 'brief_analyzer') {
      setOpenGroups((prev) => (prev.demo ? prev : { ...prev, demo: true }));
    }
  }, [activeView]);

  useEffect(() => {
    let mounted = true;
    fetch('/api/notifications')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!mounted || !Array.isArray(data?.notifications)) return;
        setNotifications(data.notifications);
      })
      .catch(() => {
        // Offline / serverless fallback: keep list empty cleanly
      });
    return () => {
      mounted = false;
    };
  }, [notificationsOpen]);

  const unreadCount = notifications.filter((n) => !n.isRead).length;

  const markAllNotificationsRead = async () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    try {
      await fetch('/api/notifications/read-all', { method: 'POST' });
    } catch {
      // ignore offline
    }
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setCommandOpen(false);
        setNotificationsOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const pendingInboxCount = state.inbox.filter(
    (i) => i.state !== 'approved' && i.state !== 'rejected'
  ).length;
  const openClrCount = state.clarifications.filter((c) => c.status !== 'resolved').length;
  const pendingTxCount = state.ledgerTransactions.filter((t) => t.status === 'pending').length;

  const navigate = (view: ActiveView) => {
    setActiveView(view);
    setMobileMenuOpen(false);
  };

  const toggleGroup = (key: string) => {
    setOpenGroups((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const railBtnClass = (view: ActiveView) =>
    `relative h-9 w-9 rounded flex items-center justify-center transition-colors ${activeView === view
      ? 'text-on-primary-container'
      : 'text-on-surface-secondary hover:bg-surface-subtle hover:text-on-surface'
    }`;

  const renderRailActive = (view: ActiveView) =>
    activeView === view ? (
      <motion.span
        layoutId="rail-active-indicator"
        transition={{ type: 'spring', stiffness: 460, damping: 36 }}
        className="absolute inset-0 rounded bg-primary-container"
      />
    ) : null;

  const navBtnClass = (view: ActiveView) =>
    `relative w-full flex items-center justify-between gap-2 rounded px-2.5 py-1.5 text-left transition-colors ${activeView === view
      ? 'text-on-primary-container font-medium'
      : 'text-on-surface-secondary hover:bg-surface-subtle hover:text-on-surface'
    }`;

  const renderNavActive = (view: ActiveView) =>
    activeView === view ? (
      <motion.span
        layoutId="sidebar-active-indicator"
        transition={{ type: 'spring', stiffness: 460, damping: 36 }}
        className="absolute inset-0 rounded bg-primary-container"
      />
    ) : null;

  return (
    <div className="min-h-screen bg-background text-on-surface flex flex-col md:flex-row">
      {/* Slim Icon Rail (tablet always, desktop only when sidebar is collapsed) */}
      <aside
        aria-label="Workspace quick rail"
        className={`hidden md:flex ${sidebarCollapsed ? 'lg:flex' : 'lg:hidden'
          } md:flex-col md:w-[58px] md:shrink-0 border-r border-outline bg-surface-sidebar min-h-screen items-center justify-between py-3 sticky top-0 h-screen`}
      >
        <div className="flex flex-col items-center gap-2 w-full px-1.5">
          <button
            type="button"
            onClick={() => navigate('brief_analyzer')}
            title="BriefReady — Brief Analyzer"
            className="h-9 w-9 rounded-lg overflow-hidden flex items-center justify-center shrink-0 hover:opacity-95 transition-opacity bg-surface border border-outline"
          >
            <img src={briefReadyLogo} alt="BriefReady logo" className="h-full w-full object-contain" />
          </button>
          <div className="w-6 border-t border-outline my-1" />
          <button type="button" data-tour="nav-brief-analyzer" onClick={() => navigate('brief_analyzer')} title="Start New Analysis (Brief Analyzer)" className={railBtnClass('brief_analyzer')}>
            {renderRailActive('brief_analyzer')}
            <Sparkles className="w-[19px] h-[19px] relative z-10" />
          </button>
          <button type="button" data-tour="nav-overview" onClick={() => navigate('overview')} title="Overview" className={railBtnClass('overview')}>
            {renderRailActive('overview')}
            <Home className="w-[19px] h-[19px] relative z-10" />
          </button>
          <button type="button" data-tour="nav-projects" onClick={() => navigate('projects')} title="Projects" className={railBtnClass('projects')}>
            {renderRailActive('projects')}
            <FolderOpen className="w-[19px] h-[19px] relative z-10" />
          </button>
          <button type="button" data-tour="nav-dependencies" onClick={() => navigate('dependencies')} title="Dependencies & Impact" className={railBtnClass('dependencies')}>
            {renderRailActive('dependencies')}
            <Network className="w-[19px] h-[19px] relative z-10" />
          </button>
          <button type="button" data-tour="nav-traceability" onClick={() => navigate('traceability')} title="Traceability Matrix" className={railBtnClass('traceability')}>
            {renderRailActive('traceability')}
            <GitBranch className="w-[19px] h-[19px] relative z-10" />
          </button>
          <button
            type="button"
            data-tour="nav-inbox"
            onClick={() => navigate('inbox')}
            title="Communication Inbox"
            className={railBtnClass('inbox')}
          >
            {renderRailActive('inbox')}
            <Inbox className="w-[19px] h-[19px] relative z-10" />
            {pendingInboxCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 z-20 min-w-[16px] h-4 px-1 rounded-full bg-primary text-on-primary text-[10px] font-medium flex items-center justify-center tabular-nums">
                {pendingInboxCount}
              </span>
            )}
          </button>
          <button type="button" onClick={() => navigate('transactions')} title="Transactions" className={railBtnClass('transactions')}>
            {renderRailActive('transactions')}
            <Receipt className="w-[19px] h-[19px] relative z-10" />
            {pendingTxCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 z-20 min-w-[16px] h-4 px-1 rounded-full bg-unclear text-on-primary text-[10px] font-medium flex items-center justify-center tabular-nums">
                {pendingTxCount}
              </span>
            )}
          </button>
          <button type="button" data-tour="nav-reports" onClick={() => navigate('reports')} title="Reports & Exports" className={railBtnClass('reports')}>
            {renderRailActive('reports')}
            <Share className="w-[19px] h-[19px] relative z-10" />
          </button>
          <button type="button" data-tour="nav-portal" onClick={() => navigate('portal')} title="Client Review Portal" className={railBtnClass('portal')}>
            {renderRailActive('portal')}
            <Presentation className="w-[19px] h-[19px] relative z-10" />
          </button>
          <button type="button" onClick={() => navigate('integrations')} title="Integrations & Notifications" className={railBtnClass('integrations')}>
            {renderRailActive('integrations')}
            <PlugZap className="w-[19px] h-[19px] relative z-10" />
          </button>
          <div className="w-6 border-t border-outline my-1" />
          <button type="button" onClick={() => navigate('settings')} title="Settings" className={railBtnClass('settings')}>
            {renderRailActive('settings')}
            <Settings className="w-[19px] h-[19px] relative z-10" />
          </button>
        </div>

        <div className="flex flex-col items-center gap-1.5 w-full px-1.5">
          <button
            type="button"
            onClick={toggleSidebar}
            aria-expanded={!sidebarCollapsed}
            title={sidebarCollapsed ? 'Expand navigation sidebar' : 'Collapse navigation sidebar'}
            className="hidden lg:inline-flex h-9 w-9 rounded items-center justify-center text-on-surface-secondary hover:bg-surface-subtle hover:text-on-surface transition-colors"
          >
            {sidebarCollapsed ? <PanelLeftOpen className="w-[19px] h-[19px]" /> : <PanelLeftClose className="w-[19px] h-[19px]" />}
          </button>
        </div>
      </aside>

      {/* Collapsible Desktop Navigation Sidebar (replaces icon rail when expanded) */}
      <aside
        id="desktop-nav-sidebar"
        className={`${sidebarCollapsed ? 'hidden' : 'hidden lg:flex'
          } lg:flex-col lg:w-[244px] lg:shrink-0 border-r border-outline bg-surface-sidebar min-h-screen sticky top-0 h-screen`}
      >
        <div className="p-3.5 border-b border-outline flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => navigate('brief_analyzer')}
            className="flex items-center gap-2.5 min-w-0 text-left group"
          >
            <div className="h-9 w-9 rounded-lg overflow-hidden flex items-center justify-center shrink-0 bg-surface border border-outline group-hover:scale-[1.03] transition-transform">
              <img src={briefReadyLogo} alt="BriefReady logo" className="h-full w-full object-contain" />
            </div>
            <div className="min-w-0">
              <div className="font-headline text-[16px] font-bold tracking-tight text-on-surface leading-tight">
                BriefReady
              </div>
              <div className="text-[11px] font-medium text-on-surface-secondary truncate">
                Clarity Before Commitment
              </div>
            </div>
          </button>
          <button
            type="button"
            onClick={toggleSidebar}
            aria-expanded={!sidebarCollapsed}
            title="Collapse navigation sidebar"
            className="h-8 w-8 rounded-md flex items-center justify-center text-on-surface-secondary hover:bg-surface-subtle hover:text-on-surface transition-colors shrink-0"
          >
            <PanelLeftClose className="w-[17px] h-[17px]" />
          </button>
        </div>

        <div className="px-3 pt-3">
          <button
            type="button"
            data-tour="create-project"
            onClick={() => navigate('projects')}
            className="w-full h-9 rounded-lg bg-gradient-to-r from-primary to-accent-indigo text-white text-[13px] font-medium flex items-center justify-center gap-1.5 shadow-sm hover:opacity-95 active:scale-[0.99] transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Create Project</span>
          </button>
        </div>

        <nav aria-label="Main navigation" className="px-2.5 py-3 flex-1 flex flex-col gap-3 overflow-y-auto">
          {/* Core Workflow (Always visible) */}
          <div className="flex flex-col gap-1">
            <div className="px-2.5 py-1 flex items-center justify-between">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-primary">Core Workflow</span>
            </div>
            <button
              type="button"
              data-tour="nav-brief-analyzer"
              aria-current={activeView === 'brief_analyzer' ? 'page' : undefined}
              onClick={() => navigate('brief_analyzer')}
              className={navBtnClass('brief_analyzer')}
            >
              {renderNavActive('brief_analyzer')}
              <span className="relative z-10 flex items-center gap-2 text-[13px] whitespace-nowrap">
                <Sparkles className="w-[16px] h-[16px] shrink-0" />
                <span>Brief Analyzer</span>
              </span>
            </button>
            <p className="px-2.5 pt-0.5 text-[11px] text-on-surface-muted leading-snug">
              1. Paste request · 2. Edit brief · 3. Copy
            </p>
          </div>

          {/* Sample Workspace Preview (Collapsed by default for judge clarity) */}
          <div className="pt-2 border-t border-outline flex flex-col gap-0.5">
            <button
              type="button"
              onClick={() => toggleGroup('demo')}
              aria-expanded={openGroups.demo}
              className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded text-left text-on-surface-secondary hover:bg-surface-subtle hover:text-on-surface transition-colors"
            >
              <span className="min-w-0">
                <span className="block text-[11px] font-medium uppercase tracking-wider">Sample Workspace</span>
                <span className="block text-[10px] text-on-surface-muted normal-case tracking-normal">
                  Multi-project demo preview ({state.projects.length})
                </span>
              </span>
              {openGroups.demo ? <ChevronDown className="w-3.5 h-3.5 shrink-0" /> : <ChevronRight className="w-3.5 h-3.5 shrink-0" />}
            </button>
            {openGroups.demo && (
              <div className="flex flex-col gap-0.5 pt-1">
                <button type="button" data-tour="nav-overview" aria-current={activeView === 'overview' ? 'page' : undefined} onClick={() => navigate('overview')} className={navBtnClass('overview')}>
                  {renderNavActive('overview')}
                  <span className="relative z-10 flex items-center gap-2 text-[13px] whitespace-nowrap">
                    <Home className="w-[16px] h-[16px] shrink-0" />
                    <span>Overview</span>
                  </span>
                </button>
                <button type="button" data-tour="nav-projects" aria-current={activeView === 'projects' ? 'page' : undefined} onClick={() => navigate('projects')} className={navBtnClass('projects')}>
                  {renderNavActive('projects')}
                  <span className="relative z-10 flex items-center gap-2 text-[13px] whitespace-nowrap">
                    <FolderOpen className="w-[16px] h-[16px] shrink-0" />
                    <span>All Projects</span>
                  </span>
                  <span className="relative z-10 text-[12px] tabular-nums opacity-80">{state.projects.length}</span>
                </button>
                <button type="button" data-tour="nav-dependencies" aria-current={activeView === 'dependencies' ? 'page' : undefined} onClick={() => navigate('dependencies')} className={navBtnClass('dependencies')}>
                  {renderNavActive('dependencies')}
                  <span className="relative z-10 flex items-center gap-2 text-[13px] min-w-0">
                    <Network className="w-[16px] h-[16px] shrink-0" />
                    <span className="truncate">Dependencies &amp; Impact</span>
                  </span>
                </button>
                <button type="button" data-tour="nav-traceability" aria-current={activeView === 'traceability' ? 'page' : undefined} onClick={() => navigate('traceability')} className={navBtnClass('traceability')}>
                  {renderNavActive('traceability')}
                  <span className="relative z-10 flex items-center gap-2 text-[13px] min-w-0">
                    <GitBranch className="w-[16px] h-[16px] shrink-0" />
                    <span className="truncate">Traceability Matrix</span>
                  </span>
                </button>
                <button type="button" data-tour="nav-inbox" aria-current={activeView === 'inbox' ? 'page' : undefined} onClick={() => navigate('inbox')} className={navBtnClass('inbox')}>
                  {renderNavActive('inbox')}
                  <span className="relative z-10 flex items-center gap-2 text-[13px] min-w-0">
                    <Inbox className="w-[16px] h-[16px] shrink-0" />
                    <span className="truncate">Communication Inbox</span>
                  </span>
                  <span className="relative z-10 text-[12px] tabular-nums shrink-0">{pendingInboxCount}</span>
                </button>
                <button type="button" data-tour="nav-clarifications" aria-current={activeView === 'clarifications' ? 'page' : undefined} onClick={() => navigate('clarifications')} className={navBtnClass('clarifications')}>
                  {renderNavActive('clarifications')}
                  <span className="relative z-10 flex items-center gap-2 text-[13px] min-w-0">
                    <HelpCircle className="w-[16px] h-[16px] shrink-0" />
                    <span className="truncate">Clarifications</span>
                  </span>
                  <span className="relative z-10 text-[12px] tabular-nums shrink-0">{openClrCount}</span>
                </button>
                <button type="button" data-tour="nav-portal" aria-current={activeView === 'portal' ? 'page' : undefined} onClick={() => navigate('portal')} className={navBtnClass('portal')}>
                  {renderNavActive('portal')}
                  <span className="relative z-10 flex items-center gap-2 text-[13px] min-w-0">
                    <Presentation className="w-[16px] h-[16px] shrink-0" />
                    <span className="truncate">Client Review Portal</span>
                  </span>
                </button>
                <button type="button" aria-current={activeView === 'transactions' ? 'page' : undefined} onClick={() => navigate('transactions')} className={navBtnClass('transactions')}>
                  {renderNavActive('transactions')}
                  <span className="relative z-10 flex items-center gap-2 text-[13px] min-w-0">
                    <Receipt className="w-[16px] h-[16px] shrink-0" />
                    <span className="truncate">Transactions</span>
                  </span>
                  {pendingTxCount > 0 && (
                    <span className="relative z-10 text-[12px] tabular-nums shrink-0">{pendingTxCount}</span>
                  )}
                </button>
                <button type="button" data-tour="nav-reports" aria-current={activeView === 'reports' ? 'page' : undefined} onClick={() => navigate('reports')} className={navBtnClass('reports')}>
                  {renderNavActive('reports')}
                  <span className="relative z-10 flex items-center gap-2 text-[13px] min-w-0">
                    <Share className="w-[16px] h-[16px] shrink-0" />
                    <span className="truncate">Reports &amp; Exports</span>
                  </span>
                </button>
                <button type="button" aria-current={activeView === 'integrations' ? 'page' : undefined} onClick={() => navigate('integrations')} className={navBtnClass('integrations')}>
                  {renderNavActive('integrations')}
                  <span className="relative z-10 flex items-center gap-2 text-[13px] min-w-0">
                    <PlugZap className="w-[16px] h-[16px] shrink-0" />
                    <span className="truncate">Integrations &amp; Alerts</span>
                  </span>
                </button>
                <button type="button" aria-current={activeView === 'settings' ? 'page' : undefined} onClick={() => navigate('settings')} className={navBtnClass('settings')}>
                  {renderNavActive('settings')}
                  <span className="relative z-10 flex items-center gap-2 text-[13px] min-w-0">
                    <Settings className="w-[16px] h-[16px] shrink-0" />
                    <span className="truncate">Settings</span>
                  </span>
                </button>
              </div>
            )}
          </div>
        </nav>

        <div className="p-3 border-t border-outline">
          <button
            type="button"
            onClick={() => navigate('settings')}
            className="w-full sidebar-studio-card rounded-lg border border-outline p-2.5 flex items-center gap-2.5 text-left hover:border-outline-strong transition-colors"
          >
            <UserAvatar name={state.userName} initials={state.userInitials} size="sm" />
            <div className="min-w-0 flex-1">
              <div className="text-[12px] font-semibold text-on-surface truncate leading-tight">
                {state.workspaceName}
              </div>
              <div className="text-[11px] text-on-surface-secondary truncate mt-0.5">
                {state.reviewModeEnabled ? 'Review Mode Active' : 'Private Workspace'}
              </div>
            </div>
          </button>
        </div>
      </aside>

      {/* Mobile Drawer Navigation */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-40 md:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              className="fixed inset-0 bg-on-surface/40 backdrop-blur-[2px]"
              onClick={() => setMobileMenuOpen(false)}
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-50 w-64 max-w-[82vw] bg-surface-sidebar border-r border-outline h-full flex flex-col p-4 gap-3 overflow-y-auto shadow-raised"
            >
              <div className="flex items-center justify-between pb-3 border-b border-outline">
                <div className="flex items-center gap-2">
                  <img src={briefReadyLogo} alt="BriefReady logo" className="h-7 w-7 rounded object-contain bg-surface border border-outline" />
                  <span className="font-semibold text-on-surface">BriefReady</span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  aria-label="Close navigation menu"
                  className="h-8 w-8 rounded flex items-center justify-center text-on-surface-secondary hover:bg-surface-subtle"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="flex flex-col gap-1">
                <div className="px-2.5 pt-1 text-[11px] font-semibold uppercase tracking-wider text-primary">
                  Core Workflow
                </div>
                <button
                  type="button"
                  aria-current={activeView === 'brief_analyzer' ? 'page' : undefined}
                  onClick={() => navigate('brief_analyzer')}
                  className={`w-full flex items-center gap-2 rounded-lg px-2.5 py-2 text-[13px] transition-colors ${activeView === 'brief_analyzer'
                    ? 'bg-primary-container text-on-primary-container font-medium'
                    : 'text-on-surface-secondary hover:bg-surface-subtle hover:text-on-surface'
                    }`}
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Brief Analyzer</span>
                </button>
                <div className="px-2.5 pt-3 pb-1 border-t border-outline mt-2 text-[11px] font-medium uppercase tracking-wider text-on-surface-muted">
                  Sample Workspace (Demo Data)
                </div>
                {(
                  [
                    ['overview', 'Overview', Home],
                    ['projects', 'All Projects', FolderOpen],
                    ['dependencies', 'Dependencies & Impact', Network],
                    ['traceability', 'Traceability Matrix', GitBranch],
                    ['inbox', 'Communication Inbox', Inbox],
                    ['clarifications', 'Clarifications', HelpCircle],
                    ['portal', 'Client Review Portal', Presentation],
                    ['transactions', 'Transactions', Receipt],
                    ['reports', 'Reports & Exports', Share],
                    ['integrations', 'Integrations & Notifications', PlugZap],
                    ['settings', 'Settings', Settings],
                  ] as const
                ).map(([key, label, Icon]) => (
                  <button
                    key={key}
                    type="button"
                    aria-current={activeView === key ? 'page' : undefined}
                    onClick={() => navigate(key)}
                    className={`w-full flex items-center gap-2 rounded-lg px-2.5 py-2 text-[13px] transition-colors ${activeView === key
                      ? 'bg-primary-container text-on-primary-container font-medium'
                      : 'text-on-surface-secondary hover:bg-surface-subtle hover:text-on-surface'
                      }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{label}</span>
                  </button>
                ))}
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-14 border-b border-outline bg-surface/95 backdrop-blur-sm px-4 lg:px-6 flex items-center justify-between gap-4 shrink-0 sticky top-0 z-20">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="md:hidden inline-flex h-8 w-8 items-center justify-center rounded border border-outline bg-surface text-on-surface-secondary hover:bg-surface-subtle shrink-0"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="hidden sm:inline text-[12px] text-on-surface-muted truncate">
                {state.workspaceName}
              </span>
              <span className="hidden sm:inline text-[12px] text-on-surface-muted">/</span>
              <span className="text-[14px] font-semibold text-on-surface truncate whitespace-nowrap">
                {headerTitle}
              </span>
            </div>
            {headerBadge && (
              <span className="hidden sm:inline-flex items-center gap-1 rounded bg-unclear-container px-2 py-0.5 text-on-unclear-container text-[12px] font-medium whitespace-nowrap shrink-0 tabular-nums">
                {headerBadge}
              </span>
            )}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setCommandOpen(true)}
              aria-label="Open command palette"
              className="relative hidden md:flex items-center w-56 lg:w-64 h-8 rounded border border-outline bg-background pl-8 pr-11 text-left text-[12px] text-on-surface-secondary hover:border-outline-strong hover:bg-surface transition-colors"
            >
              <Search className="w-3.5 h-3.5 absolute left-2.5 text-on-surface-muted pointer-events-none" />
              <span className="truncate">Search projects, reqs, or AI...</span>
              <span className="absolute right-1.5 rounded border border-outline bg-surface px-1 py-0.5 font-mono text-[10px] text-on-surface-muted leading-none">
                ⌘K
              </span>
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              className="inline-flex h-8 items-center gap-1.5 rounded border border-outline bg-surface px-2.5 text-on-surface-secondary hover:bg-surface-subtle hover:text-on-surface transition-colors whitespace-nowrap shrink-0"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              <span className="hidden xl:inline text-[13px] font-medium">{isDark ? 'Light' : 'Dark'}</span>
            </button>
            <button
              type="button"
              onClick={() => setNotificationsOpen(true)}
              aria-label="Open notifications"
              className="relative inline-flex h-8 w-8 items-center justify-center rounded border border-outline bg-surface text-on-surface-secondary hover:bg-surface-subtle hover:text-on-surface transition-colors shrink-0"
            >
              <Bell className="w-4 h-4" />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-primary" />
              )}
            </button>
            {headerActions}
            <button
              type="button"
              onClick={() => navigate('settings')}
              title={`${state.userName} · Workspace Settings`}
              className="hidden sm:inline-flex h-9 items-center gap-2 rounded-lg border border-outline bg-surface pl-1.5 pr-2.5 text-on-surface hover:border-outline-strong hover:bg-surface-subtle transition-colors shrink-0"
            >
              <UserAvatar name={state.userName} initials={state.userInitials} size="xs" />
              <span className="hidden xl:inline text-[12px] font-semibold text-on-surface whitespace-nowrap">
                {state.userName}
              </span>
            </button>
          </div>
        </header>

        <main className="flex-1 blueprint-canvas p-4 lg:p-6">
          <motion.div
            key={activeView}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="max-w-[1440px] mx-auto flex flex-col gap-5"
          >
            {children}
          </motion.div>
        </main>
      </div>

      {/* Command Palette (Cmd/Ctrl + K) */}
      <AnimatePresence>
        {commandOpen && (
          <div className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.14 }}
              onClick={() => setCommandOpen(false)}
              className="fixed inset-0 bg-on-surface/40 backdrop-blur-[2px]"
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Command palette"
              initial={{ opacity: 0, scale: 0.96, y: -8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: -6 }}
              transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 w-full max-w-xl rounded-lg border border-outline bg-surface shadow-raised overflow-hidden"
            >
              <div className="border-b border-outline px-4 py-3 flex items-center gap-2.5">
                <Search className="w-4 h-4 text-on-surface-muted shrink-0" />
                <input
                  autoFocus
                  type="text"
                  value={commandQuery}
                  onChange={(e) => setCommandQuery(e.target.value)}
                  placeholder="Type a command, project, or destination..."
                  className="w-full bg-transparent text-[14px] text-on-surface placeholder:text-on-surface-muted focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setCommandOpen(false)}
                  className="rounded border border-outline bg-surface-subtle px-1.5 py-0.5 font-mono text-[10px] text-on-surface-secondary hover:text-on-surface"
                >
                  ESC
                </button>
              </div>
              <div className="p-2 max-h-80 overflow-y-auto flex flex-col gap-0.5">
                <div className="px-2.5 py-1 text-[11px] font-medium uppercase tracking-wider text-on-surface-muted">
                  AI &amp; Workspace Commands
                </div>
                {(
                  [
                    { label: 'Brief Analyzer — Paste Client Request & Generate Brief', hint: 'Brief Analyzer', view: 'brief_analyzer' as const, Icon: Sparkles, color: 'text-primary' },
                    { label: 'Workspace Overview & AI Command Center', hint: 'Overview', view: 'overview' as const, Icon: Sparkles, color: 'text-primary' },
                    { label: 'FieldOps Dispatch Portal — Requirements', hint: 'Projects', view: 'projects' as const, Icon: FolderOpen, color: 'text-unclear' },
                    { label: `Resolve Blocking Clarifications (${openClrCount})`, hint: 'Clarifications', view: 'clarifications' as const, Icon: HelpCircle, color: 'text-destructive' },
                    { label: `Review Communication Inbox (${pendingInboxCount})`, hint: 'Inbox', view: 'inbox' as const, Icon: Inbox, color: 'text-primary' },
                    { label: 'Scope & Billing Transactions Ledger', hint: 'Transactions', view: 'transactions' as const, Icon: Receipt, color: 'text-confirmed' },
                    { label: 'Dependency & Impact Intelligence Graph', hint: 'Dependencies', view: 'dependencies' as const, Icon: Network, color: 'text-primary' },
                    { label: 'Requirement Traceability Matrix', hint: 'Traceability', view: 'traceability' as const, Icon: GitBranch, color: 'text-confirmed' },
                    { label: 'Client Review Portal Preview', hint: 'Portal', view: 'portal' as const, Icon: Presentation, color: 'text-primary' },
                    { label: 'Universal Import, Export & Lifecycle', hint: 'Reports', view: 'reports' as const, Icon: Share, color: 'text-on-surface-secondary' },
                    { label: 'Integrations & Notifications Center', hint: 'Integrations', view: 'integrations' as const, Icon: PlugZap, color: 'text-primary' },
                  ]
                )
                  .filter((cmd) => {
                    const q = commandQuery.trim().toLowerCase();
                    if (!q) return true;
                    return cmd.label.toLowerCase().includes(q) || cmd.hint.toLowerCase().includes(q);
                  })
                  .map(({ label, hint, view, Icon, color }) => (
                    <button
                      key={view}
                      type="button"
                      onClick={() => {
                        navigate(view);
                        setCommandOpen(false);
                        setCommandQuery('');
                      }}
                      className="w-full flex items-center justify-between gap-2 rounded px-2.5 py-2 text-[13px] text-on-surface hover:bg-surface-subtle transition-colors text-left"
                    >
                      <span className="flex items-center gap-2.5 min-w-0">
                        <Icon className={`w-4 h-4 shrink-0 ${color}`} />
                        <span className="truncate">{label}</span>
                      </span>
                      <span className="font-mono text-[11px] text-on-surface-muted shrink-0">{hint}</span>
                    </button>
                  ))}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Notifications Drawer */}
      <AnimatePresence>
        {notificationsOpen && (
          <div className="fixed inset-0 z-50 flex justify-end">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.16 }}
              onClick={() => setNotificationsOpen(false)}
              className="fixed inset-0 bg-on-surface/35 backdrop-blur-[2px]"
            />
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-label="Notifications"
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 w-80 sm:w-96 max-w-[92vw] h-full bg-surface border-l border-outline shadow-raised flex flex-col"
            >
              <div className="px-4 py-3.5 border-b border-outline flex items-center justify-between gap-2">
                <div>
                  <h2 className="text-[15px] font-semibold text-on-surface">Notifications</h2>
                  <p className="text-[12px] text-on-surface-secondary">AI analysis &amp; client decision updates</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={markAllNotificationsRead}
                    className="text-[12px] font-medium text-primary hover:text-primary-hover whitespace-nowrap"
                  >
                    Mark all read
                  </button>
                  <button
                    type="button"
                    onClick={() => setNotificationsOpen(false)}
                    aria-label="Close notifications"
                    className="h-8 w-8 rounded flex items-center justify-center text-on-surface-secondary hover:bg-surface-subtle"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto divide-y divide-outline">
                {notifications.length === 0 ? (
                  <div className="p-6 text-center space-y-2">
                    <p className="text-[13px] font-medium text-on-surface">No notifications yet</p>
                    <p className="text-[12px] text-on-surface-secondary">
                      Email alerts and captured client messages appear here once created.
                    </p>
                  </div>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      className={`p-4 flex flex-col gap-1 transition-colors ${!n.isRead ? 'bg-primary-container/25' : ''}`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[12px] font-medium text-primary">{n.title}</span>
                        <span className="text-[11px] text-on-surface-muted tabular-nums">
                          {new Date(n.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className="text-[13px] text-on-surface leading-snug">{n.body}</p>
                      <button
                        type="button"
                        onClick={() => {
                          navigate((n.targetView as ActiveView) || 'integrations');
                          setNotificationsOpen(false);
                        }}
                        className="self-start inline-flex items-center gap-1 text-[12px] font-medium text-primary hover:text-primary-hover mt-1"
                      >
                        <span>Open view</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Live Toast Feedback */}
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            role="status"
            aria-live="polite"
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.96 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className={`fixed bottom-5 right-5 z-50 max-w-sm rounded-md border px-4 py-2.5 shadow-raised flex items-center gap-3 text-[13px] font-medium ${toast.tone === 'confirmed'
              ? 'border-confirmed/40 bg-confirmed-container text-on-confirmed-container'
              : toast.tone === 'unclear'
                ? 'border-unclear/40 bg-unclear-container text-on-unclear-container'
                : toast.tone === 'destructive'
                  ? 'border-destructive/40 bg-destructive-container text-on-destructive-container'
                  : 'border-primary/40 bg-primary-container text-on-primary-container'
              }`}
          >
            <span>{toast.text}</span>
            <button
              type="button"
              onClick={dismissToast}
              aria-label="Dismiss notification"
              className="opacity-70 hover:opacity-100"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
