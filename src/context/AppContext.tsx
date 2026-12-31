import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { createSeedState } from '../data/seedData';
import type {
  ActiveView,
  AIAnalysisResult,
  AppState,
  Clarification,
  CompatibilityStatus,
  ComplexityLevel,
  ExtractedSignal,
  InboxItem,
  LedgerTransaction,
  LedgerTransactionStatus,
  Requirement,
  ThemeMode,
  TransactionLog,
} from '../types';

const STORAGE_KEY = 'briefready-state-v1';
const THEME_KEY = 'briefready-theme';
const SIDEBAR_KEY = 'briefready-sidebar-collapsed';

interface ToastMessage {
  id: string;
  text: string;
  tone: 'confirmed' | 'unclear' | 'destructive' | 'primary';
}

interface AppContextValue {
  state: AppState;
  activeView: ActiveView;
  setActiveView: (view: ActiveView) => void;
  themeMode: ThemeMode;
  isDark: boolean;
  setThemeMode: (mode: ThemeMode) => void;
  toggleTheme: () => void;
  sidebarCollapsed: boolean;
  toggleSidebar: () => void;
  activeProject: AppState['projects'][number];
  setActiveProjectId: (id: string) => void;
  toast: ToastMessage | null;
  dismissToast: () => void;
  showToast: (text: string, tone?: ToastMessage['tone']) => void;
  // Transactions & actions
  approveAndMergeInboxItem: (itemId: string, selectedSignalIds?: string[], overrideProjectId?: string) => void;
  rejectInboxItem: (itemId: string) => void;
  assignInboxProject: (itemId: string, projectId: string) => void;
  extractInboxItemSignals: (itemId: string, signals: ExtractedSignal[], summary?: string) => void;
  resolveFailedInboxItem: (itemId: string, rawText: string) => void;
  addInboxItem: (item: Omit<InboxItem, 'id' | 'receivedAt'>) => void;
  retryChannelSync: (channelId: string) => void;
  setProjectLifecycleStage: (projectId: string, stage: number) => void;
  importRequirementsToQueue: (
    projectId: string,
    sourceName: string,
    signals: Array<{
      code: string;
      title: string;
      detail: string;
      status: ExtractedSignal['status'];
      hoursMin: number;
      hoursMax: number;
      complexity: ComplexityLevel;
    }>
  ) => void;
  addCompatibilityCheck: (projectId: string, technology: string, status: CompatibilityStatus, note: string) => void;
  cycleCompatibilityStatus: (projectId: string, checkId: string) => void;
  recordExportTransaction: (projectId: string, format: string) => void;
  nudgeClarification: (clarificationId: string) => void;
  resolveClarification: (clarificationId: string, note: string) => void;
  addClarification: (projectId: string, reqCode: string, question: string, recipient: string) => void;
  toggleClientApproval: (projectId: string) => void;
  updateRequirementStatus: (projectId: string, reqId: string, status: Requirement['status']) => void;
  addRequirement: (projectId: string, title: string, detail: string, status: Requirement['status']) => void;
  deleteRequirement: (projectId: string, reqId: string) => void;
  addProject: (name: string, client: string, owner: string, dueDate: string) => void;
  updateProject: (projectId: string, patch: { name: string; client: string; owner: string; dueDate: string }) => void;
  duplicateProject: (projectId: string) => void;
  deleteProject: (projectId: string) => boolean;
  pushBriefToWorkspace: (payload: {
    projectName: string;
    confirmedRequirements: Array<{ code: string; title: string; statement: string; evidenceQuote?: string }>;
    unclearWording: Array<{ code: string; title: string; statement: string; evidenceQuote?: string }>;
    missingDecisions: Array<{ code: string; title: string; reason: string }>;
    clarificationQuestions: Array<{ code: string; question: string; priority: string; whyItMatters: string }>;
  }) => string;
  updateAccountProfile: (name: string, email: string, workspaceName: string) => void;
  toggleReviewMode: () => void;
  resetWorkspaceData: () => void;
  runAiAnalysis: (prompt: string, projectName?: string) => Promise<AIAnalysisResult>;
  addLedgerTransaction: (tx: Omit<LedgerTransaction, 'id' | 'code'>) => void;
  updateLedgerTransactionStatus: (txId: string, status: LedgerTransactionStatus) => void;
  deleteLedgerTransaction: (txId: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function formatNowTime(): string {
  return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function recalcProjectReadiness(project: AppState['projects'][number], clarifications: Clarification[]): number {
  const reqs = project.requirements;
  if (!reqs.length) return 50;
  const confirmed = reqs.filter((r) => r.status === 'confirmed').length;
  const openBlocking = clarifications.filter(
    (c) => c.projectId === project.id && c.status === 'blocking'
  ).length;
  const base = Math.round((confirmed / reqs.length) * 100);
  const adjusted = Math.max(15, Math.min(100, base - openBlocking * 6 + (project.clientApproved ? 8 : 0)));
  return adjusted;
}

function loadInitialState(): AppState {
  const seed = createSeedState();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AppState>;
      if (parsed && Array.isArray(parsed.projects) && Array.isArray(parsed.inbox)) {
        const migratedUserName = parsed.userName === 'Alex Lin' ? seed.userName : parsed.userName;
        const migratedInitials = parsed.userName === 'Alex Lin' ? seed.userInitials : parsed.userInitials;
        const migratedEmail = parsed.userEmail === 'alex@northstar.dev' ? seed.userEmail : parsed.userEmail;
        return {
          ...seed,
          ...parsed,
          userName: migratedUserName ?? seed.userName,
          userInitials: migratedInitials ?? seed.userInitials,
          userEmail: migratedEmail ?? seed.userEmail,
          projects: parsed.projects.map((p) =>
            p.owner === 'Alex Lin' ? { ...p, owner: seed.userName } : p
          ),
          inbox: parsed.inbox.map((i) =>
            i.sender === 'Alex Lin (Extension)'
              ? { ...i, sender: `${seed.userName} (Extension)` }
              : i
          ),
          ledgerTransactions: Array.isArray(parsed.ledgerTransactions)
            ? parsed.ledgerTransactions
            : seed.ledgerTransactions,
          transactions: (Array.isArray(parsed.transactions) ? parsed.transactions : seed.transactions).map((t) =>
            t.actor === 'Alex Lin' ? { ...t, actor: seed.userName } : t
          ),
          clarifications: Array.isArray(parsed.clarifications)
            ? parsed.clarifications
            : seed.clarifications,
        };
      }
    }
  } catch {
    // Fallback to seed state
  }
  return seed;
}

function loadInitialTheme(): ThemeMode {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'light' || saved === 'dark' || saved === 'system') return saved;
  } catch {
    // ignore
  }
  return 'system';
}

function loadInitialSidebarCollapsed(): boolean {
  try {
    return localStorage.getItem(SIDEBAR_KEY) === 'true';
  } catch {
    return false;
  }
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(() => loadInitialState());
  const [activeView, setActiveView] = useState<ActiveView>('brief_analyzer');
  const [themeMode, setThemeModeState] = useState<ThemeMode>(() => loadInitialTheme());
  const [sidebarCollapsed, setSidebarCollapsed] = useState<boolean>(() => loadInitialSidebarCollapsed());
  const [systemPrefersDark, setSystemPrefersDark] = useState<boolean>(() =>
    typeof window !== 'undefined' && window.matchMedia
      ? window.matchMedia('(prefers-color-scheme: dark)').matches
      : false
  );
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const isDark = themeMode === 'dark' || (themeMode === 'system' && systemPrefersDark);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
    document.documentElement.setAttribute('data-theme-mode', themeMode);
  }, [isDark, themeMode]);

  useEffect(() => {
    if (!window.matchMedia) return;
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const handler = (e: MediaQueryListEvent) => setSystemPrefersDark(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  const hydratedFromServerRef = useRef(false);

  // Hydrate existing UI state from SQLite backend if present
  useEffect(() => {
    let active = true;
    fetch('/api/workspace/state')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active) return;
        if (data?.state && Array.isArray(data.state.projects) && Array.isArray(data.state.inbox)) {
          setState((prev) => ({
            ...prev,
            ...data.state,
            ledgerTransactions: Array.isArray(data.state.ledgerTransactions)
              ? data.state.ledgerTransactions
              : prev.ledgerTransactions,
            transactions: Array.isArray(data.state.transactions)
              ? data.state.transactions
              : prev.transactions,
            clarifications: Array.isArray(data.state.clarifications)
              ? data.state.clarifications
              : prev.clarifications,
          }));
        }
      })
      .catch(() => {
        // Offline / fallback to localStorage silently
      })
      .finally(() => {
        hydratedFromServerRef.current = true;
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore quota errors
    }
    if (!hydratedFromServerRef.current) return;
    const timer = window.setTimeout(() => {
      fetch('/api/workspace/state', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ state }),
      }).catch(() => {
        // ignore transient network errors
      });
    }, 350);
    return () => window.clearTimeout(timer);
  }, [state]);

  const showToast = useCallback((text: string, tone: ToastMessage['tone'] = 'confirmed') => {
    const id = uid('toast');
    setToast({ id, text, tone });
    window.setTimeout(() => {
      setToast((curr) => (curr?.id === id ? null : curr));
    }, 3400);
  }, []);

  const dismissToast = useCallback(() => setToast(null), []);

  const setThemeMode = useCallback((mode: ThemeMode) => {
    setThemeModeState(mode);
    try {
      localStorage.setItem(THEME_KEY, mode);
    } catch {
      // ignore
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeMode(isDark ? 'light' : 'dark');
  }, [isDark, setThemeMode]);

  const toggleSidebar = useCallback(() => {
    setSidebarCollapsed((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(SIDEBAR_KEY, next ? 'true' : 'false');
      } catch {
        // ignore
      }
      return next;
    });
  }, []);

  const appendTxn = useCallback(
    (category: TransactionLog['category'], action: string, detail: string, actor?: string): TransactionLog => ({
      id: uid('txn'),
      timestamp: formatNowTime(),
      actor: actor ?? state.userName,
      category,
      action,
      detail,
    }),
    [state.userName]
  );

  const activeProject = useMemo(
    () => state.projects.find((p) => p.id === state.activeProjectId) ?? state.projects[0],
    [state.activeProjectId, state.projects]
  );

  const setActiveProjectId = useCallback((id: string) => {
    setState((prev) => ({ ...prev, activeProjectId: id }));
  }, []);

  const approveAndMergeInboxItem = useCallback(
    (itemId: string, selectedSignalIds?: string[], overrideProjectId?: string) => {
      setState((prev) => {
        const item = prev.inbox.find((i) => i.id === itemId);
        if (!item) return prev;
        const targetProjId = overrideProjectId || item.matchedProjectId || prev.activeProjectId;
        const targetProject = prev.projects.find((p) => p.id === targetProjId);
        if (!targetProject) return prev;

        const signalsToMerge = item.signals.filter((s) =>
          selectedSignalIds ? selectedSignalIds.includes(s.id) : s.accepted !== false
        );

        const newReqs: Requirement[] = signalsToMerge.map((sig, idx) => ({
          id: uid('req'),
          code: sig.code || `MRG-${String(targetProject.requirements.length + idx + 1).padStart(2, '0')}`,
          title: sig.title,
          detail: sig.detail,
          status: sig.status,
          source: `${item.channel} · ${item.sender}`,
          hoursMin: sig.hoursMin,
          hoursMax: sig.hoursMax,
          complexity: sig.complexity,
          updatedAt: new Date().toISOString().slice(0, 10),
        }));

        const updatedProjects = prev.projects.map((p) => {
          if (p.id !== targetProjId) return p;
          const nextProj = {
            ...p,
            requirements: [...newReqs, ...p.requirements],
          };
          nextProj.readiness = recalcProjectReadiness(nextProj, prev.clarifications);
          return nextProj;
        });

        const updatedInbox = prev.inbox.map((i) =>
          i.id === itemId
            ? {
                ...i,
                state: 'approved' as const,
                matchedProjectId: targetProjId,
                summary: `Approved & merged ${newReqs.length} requirement${newReqs.length === 1 ? '' : 's'} into ${targetProject.name}.`,
              }
            : i
        );

        const txn: TransactionLog = {
          id: uid('txn'),
          timestamp: formatNowTime(),
          actor: prev.userName,
          category: 'inbox',
          action: 'Approved & Merged',
          detail: `Merged "${item.subject}" (${newReqs.length} item${newReqs.length === 1 ? '' : 's'}) into ${targetProject.name}.`,
        };

        return {
          ...prev,
          projects: updatedProjects,
          inbox: updatedInbox,
          transactions: [txn, ...prev.transactions],
        };
      });
      showToast('Approved and merged into project requirements.', 'confirmed');
    },
    [showToast]
  );

  const rejectInboxItem = useCallback(
    (itemId: string) => {
      setState((prev) => {
        const item = prev.inbox.find((i) => i.id === itemId);
        if (!item) return prev;
        return {
          ...prev,
          inbox: prev.inbox.map((i) => (i.id === itemId ? { ...i, state: 'rejected' as const } : i)),
          transactions: [
            {
              id: uid('txn'),
              timestamp: formatNowTime(),
              actor: prev.userName,
              category: 'inbox',
              action: 'Rejected Intake',
              detail: `Dismissed "${item.subject}" from review queue.`,
            },
            ...prev.transactions,
          ],
        };
      });
      showToast('Item dismissed from the review queue.', 'unclear');
    },
    [showToast]
  );

  const assignInboxProject = useCallback(
    (itemId: string, projectId: string) => {
      setState((prev) => {
        const item = prev.inbox.find((i) => i.id === itemId);
        const proj = prev.projects.find((p) => p.id === projectId);
        if (!item || !proj) return prev;
        return {
          ...prev,
          inbox: prev.inbox.map((i) =>
            i.id === itemId
              ? {
                  ...i,
                  matchedProjectId: projectId,
                  confidence: 100,
                  state: 'ready' as const,
                  summary: `From: ${i.sender} · Assigned: ${proj.name} · Ready for review.`,
                }
              : i
          ),
          transactions: [
            {
              id: uid('txn'),
              timestamp: formatNowTime(),
              actor: prev.userName,
              category: 'inbox',
              action: 'Project Assigned',
              detail: `Assigned "${item.subject}" to ${proj.name}.`,
            },
            ...prev.transactions,
          ],
        };
      });
      showToast('Project assigned and moved to Ready for Review.', 'primary');
    },
    [showToast]
  );

  const extractInboxItemSignals = useCallback(
    (itemId: string, signals: ExtractedSignal[], summary?: string) => {
      setState((prev) => {
        const item = prev.inbox.find((i) => i.id === itemId);
        if (!item) return prev;
        return {
          ...prev,
          inbox: prev.inbox.map((i) =>
            i.id === itemId
              ? {
                  ...i,
                  state: 'ready' as const,
                  signals,
                  summary:
                    summary ||
                    `Extracted ${signals.length} requirement signal${signals.length === 1 ? '' : 's'} — ready for human review.`,
                }
              : i
          ),
          transactions: [
            {
              id: uid('txn'),
              timestamp: formatNowTime(),
              actor: prev.userName,
              category: 'inbox',
              action: 'Requirements Extracted',
              detail: `Extracted ${signals.length} signals from "${item.subject}".`,
            },
            ...prev.transactions,
          ],
        };
      });
      showToast(`Extracted ${signals.length} requirement signals.`, 'confirmed');
    },
    [showToast]
  );

  const resolveFailedInboxItem = useCallback(
    (itemId: string, rawText: string) => {
      const lines = rawText
        .split(/\r?\n/)
        .map((l) => l.replace(/^[-*•\d.\s]+/, '').trim())
        .filter((l) => l.length >= 6);
      const signals: ExtractedSignal[] = (lines.length ? lines : [rawText.trim()]).slice(0, 6).map((line, idx) => ({
        id: uid('sig'),
        code: `REC-${String(idx + 1).padStart(2, '0')}`,
        title: line.slice(0, 68),
        detail: line,
        status: /\?|unclear|tbd/i.test(line) ? 'unclear' : 'confirmed',
        hoursMin: 8,
        hoursMax: 14,
        complexity: 'Medium',
        accepted: true,
      }));
      setState((prev) => {
        const item = prev.inbox.find((i) => i.id === itemId);
        if (!item) return prev;
        return {
          ...prev,
          inbox: prev.inbox.map((i) =>
            i.id === itemId
              ? {
                  ...i,
                  state: 'ready' as const,
                  errorDetail: undefined,
                  rawBody: rawText,
                  signals,
                  summary: `Unlocked manually · Extracted ${signals.length} requirement${signals.length === 1 ? '' : 's'} ready for review.`,
                }
              : i
          ),
          transactions: [
            {
              id: uid('txn'),
              timestamp: formatNowTime(),
              actor: prev.userName,
              category: 'import',
              action: 'Recovered Failed File',
              detail: `Unlocked and parsed "${item.subject}" (${signals.length} signals).`,
            },
            ...prev.transactions,
          ],
        };
      });
      showToast('Content parsed and moved to Ready for Review.', 'confirmed');
    },
    [showToast]
  );

  const addInboxItem = useCallback(
    (item: Omit<InboxItem, 'id' | 'receivedAt'>) => {
      setState((prev) => ({
        ...prev,
        inbox: [
          {
            ...item,
            id: uid('inb'),
            receivedAt: 'Just now',
          },
          ...prev.inbox,
        ],
        transactions: [
          {
            id: uid('txn'),
            timestamp: formatNowTime(),
            actor: item.channel === 'Browser Extension' ? 'Browser Ext' : prev.userName,
            category: item.channel === 'Browser Extension' ? 'extension' : 'inbox',
            action: 'New Intake Captured',
            detail: `Captured "${item.subject}" via ${item.channel}.`,
          },
          ...prev.transactions,
        ],
      }));
    },
    []
  );

  const retryChannelSync = useCallback(
    (channelId: string) => {
      setState((prev) => {
        const ch = prev.channels.find((c) => c.id === channelId);
        if (!ch) return prev;
        return {
          ...prev,
          channels: prev.channels.map((c) =>
            c.id === channelId
              ? { ...c, connected: true, tone: 'confirmed', statusText: 'Synced just now', lastSync: 'Just now' }
              : c
          ),
          transactions: [
            {
              id: uid('txn'),
              timestamp: formatNowTime(),
              actor: prev.userName,
              category: 'channel',
              action: 'Channel Synced',
              detail: `Re-synced ${ch.name} connector successfully (0 failed events).`,
            },
            ...prev.transactions,
          ],
        };
      });
      showToast('Channel synced successfully.', 'confirmed');
    },
    [showToast]
  );

  const setProjectLifecycleStage = useCallback(
    (projectId: string, stage: number) => {
      setState((prev) => {
        const proj = prev.projects.find((p) => p.id === projectId);
        if (!proj) return prev;
        return {
          ...prev,
          projects: prev.projects.map((p) => (p.id === projectId ? { ...p, lifecycleStage: stage } : p)),
          transactions: [
            {
              id: uid('txn'),
              timestamp: formatNowTime(),
              actor: prev.userName,
              category: 'project',
              action: 'Lifecycle Updated',
              detail: `Set ${proj.name} to Stage ${stage} of 7.`,
            },
            ...prev.transactions,
          ],
        };
      });
      showToast(`Project moved to Stage ${stage} of 7.`, 'primary');
    },
    [showToast]
  );

  const importRequirementsToQueue = useCallback(
    (
      projectId: string,
      sourceName: string,
      rawSignals: Array<{
        code: string;
        title: string;
        detail: string;
        status: ExtractedSignal['status'];
        hoursMin: number;
        hoursMax: number;
        complexity: ComplexityLevel;
      }>
    ) => {
      setState((prev) => {
        const proj = prev.projects.find((p) => p.id === projectId);
        const signals: ExtractedSignal[] = rawSignals.map((s) => ({
          ...s,
          id: uid('sig'),
          accepted: true,
        }));
        const newItem: InboxItem = {
          id: uid('inb'),
          channel: 'Manual Import',
          subject: `Imported Brief: ${sourceName}`,
          sender: prev.userName,
          receivedAt: 'Just now',
          state: 'ready',
          matchedProjectId: projectId,
          confidence: 100,
          summary: `Validated ${signals.length} requirements from ${sourceName} · Matched: ${proj?.name ?? 'Active Project'}.`,
          rawBody: signals.map((s) => `- [${s.code}] ${s.title}: ${s.detail}`).join('\n'),
          signals,
        };
        return {
          ...prev,
          inbox: [newItem, ...prev.inbox],
          transactions: [
            {
              id: uid('txn'),
              timestamp: formatNowTime(),
              actor: prev.userName,
              category: 'import',
              action: 'Validated Import',
              detail: `Imported ${signals.length} requirements from ${sourceName} into Review Queue.`,
            },
            ...prev.transactions,
          ],
        };
      });
      showToast(`Validated ${rawSignals.length} requirements — added to Review Queue.`, 'confirmed');
    },
    [showToast]
  );

  const addCompatibilityCheck = useCallback(
    (projectId: string, technology: string, status: CompatibilityStatus, note: string) => {
      setState((prev) => ({
        ...prev,
        projects: prev.projects.map((p) =>
          p.id === projectId
            ? {
                ...p,
                compatibilityChecks: [
                  ...p.compatibilityChecks,
                  { id: uid('cmp'), technology, status, note },
                ],
              }
            : p
        ),
        transactions: [
          appendTxn('project', 'Compatibility Added', `Added check for ${technology} (${status}).`),
          ...prev.transactions,
        ],
      }));
      showToast(`Added compatibility check for ${technology}.`, 'confirmed');
    },
    [appendTxn, showToast]
  );

  const cycleCompatibilityStatus = useCallback((projectId: string, checkId: string) => {
    const order: CompatibilityStatus[] = ['compatible', 'adapter', 'risk'];
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => {
        if (p.id !== projectId) return p;
        return {
          ...p,
          compatibilityChecks: p.compatibilityChecks.map((c) => {
            if (c.id !== checkId) return c;
            const next = order[(order.indexOf(c.status) + 1) % order.length];
            return { ...c, status: next };
          }),
        };
      }),
    }));
  }, []);

  const recordExportTransaction = useCallback((projectId: string, format: string) => {
    setState((prev) => {
      const proj = prev.projects.find((p) => p.id === projectId);
      return {
        ...prev,
        transactions: [
          {
            id: uid('txn'),
            timestamp: formatNowTime(),
            actor: prev.userName,
            category: 'export',
            action: 'Export Generated',
            detail: `Prepared ${format} package for ${proj?.name ?? 'project'} (${proj?.baselineVersion ?? 'v1.0'}).`,
          },
          ...prev.transactions,
        ],
      };
    });
  }, []);

  const nudgeClarification = useCallback(
    (clarificationId: string) => {
      setState((prev) => {
        const clr = prev.clarifications.find((c) => c.id === clarificationId);
        if (!clr) return prev;
        return {
          ...prev,
          clarifications: prev.clarifications.map((c) =>
            c.id === clarificationId ? { ...c, status: 'sent', lastNudgedAt: 'Just now' } : c
          ),
          transactions: [
            {
              id: uid('txn'),
              timestamp: formatNowTime(),
              actor: prev.userName,
              category: 'clarification',
              action: 'Reminder Sent',
              detail: `Sent clarification reminder ${clr.code} to ${clr.recipient}.`,
            },
            ...prev.transactions,
          ],
        };
      });
      showToast('Reminder sent to client stakeholder.', 'confirmed');
    },
    [showToast]
  );

  const resolveClarification = useCallback(
    (clarificationId: string, note: string) => {
      setState((prev) => {
        const clr = prev.clarifications.find((c) => c.id === clarificationId);
        if (!clr) return prev;
        const nextClarifications = prev.clarifications.map((c) =>
          c.id === clarificationId ? { ...c, status: 'resolved' as const, resolutionNote: note } : c
        );
        const nextProjects = prev.projects.map((p) => {
          if (p.id !== clr.projectId) return p;
          const nextReqs = p.requirements.map((r) =>
            r.code === clr.reqCode ? { ...r, status: 'confirmed' as const, updatedAt: new Date().toISOString().slice(0, 10) } : r
          );
          const nextProj = { ...p, requirements: nextReqs };
          nextProj.readiness = recalcProjectReadiness(nextProj, nextClarifications);
          return nextProj;
        });
        return {
          ...prev,
          clarifications: nextClarifications,
          projects: nextProjects,
          transactions: [
            {
              id: uid('txn'),
              timestamp: formatNowTime(),
              actor: prev.userName,
              category: 'clarification',
              action: 'Clarification Resolved',
              detail: `Resolved ${clr.code} (${clr.reqCode})${note ? `: ${note}` : '.'}`,
            },
            ...prev.transactions,
          ],
        };
      });
      showToast('Clarification marked resolved and readiness updated.', 'confirmed');
    },
    [showToast]
  );

  const addClarification = useCallback(
    (projectId: string, reqCode: string, question: string, recipient: string) => {
      setState((prev) => {
        const nextNum = 101 + prev.clarifications.length;
        const clr: Clarification = {
          id: uid('clr'),
          code: `CLR-${nextNum}`,
          reqCode: reqCode || 'GEN',
          projectId,
          question,
          status: 'blocking',
          recipient: recipient || 'Client Contact',
          createdAt: new Date().toISOString().slice(0, 10),
        };
        const nextClarifications = [clr, ...prev.clarifications];
        const nextProjects = prev.projects.map((p) =>
          p.id === projectId ? { ...p, readiness: recalcProjectReadiness(p, nextClarifications) } : p
        );
        return {
          ...prev,
          clarifications: nextClarifications,
          projects: nextProjects,
          transactions: [
            {
              id: uid('txn'),
              timestamp: formatNowTime(),
              actor: prev.userName,
              category: 'clarification',
              action: 'Clarification Opened',
              detail: `Created ${clr.code} for ${clr.reqCode}: "${question.slice(0, 60)}"`,
            },
            ...prev.transactions,
          ],
        };
      });
      showToast('Clarification question added.', 'primary');
    },
    [showToast]
  );

  const toggleClientApproval = useCallback(
    (projectId: string) => {
      setState((prev) => {
        const target = prev.projects.find((p) => p.id === projectId);
        if (!target) return prev;
        const nextApproved = !target.clientApproved;
        const nextProjects = prev.projects.map((p) => {
          if (p.id !== projectId) return p;
          const nextProj = { ...p, clientApproved: nextApproved };
          nextProj.readiness = recalcProjectReadiness(nextProj, prev.clarifications);
          return nextProj;
        });
        return {
          ...prev,
          projects: nextProjects,
          transactions: [
            {
              id: uid('txn'),
              timestamp: formatNowTime(),
              actor: nextApproved ? target.client : prev.userName,
              category: 'project',
              action: nextApproved ? 'Client Brief Approved' : 'Approval Reopened',
              detail: `${target.name} (${target.baselineVersion}) ${nextApproved ? 'signed off in Client Portal' : 'reopened for revision'}.`,
            },
            ...prev.transactions,
          ],
        };
      });
      showToast('Client approval status updated.', 'confirmed');
    },
    [showToast]
  );

  const updateRequirementStatus = useCallback((projectId: string, reqId: string, status: Requirement['status']) => {
    setState((prev) => ({
      ...prev,
      projects: prev.projects.map((p) => {
        if (p.id !== projectId) return p;
        const nextProj = {
          ...p,
          requirements: p.requirements.map((r) =>
            r.id === reqId ? { ...r, status, updatedAt: new Date().toISOString().slice(0, 10) } : r
          ),
        };
        nextProj.readiness = recalcProjectReadiness(nextProj, prev.clarifications);
        return nextProj;
      }),
    }));
  }, []);

  const addProject = useCallback(
    (name: string, client: string, owner: string, dueDate: string) => {
      const id = uid('proj');
      setState((prev) => ({
        ...prev,
        activeProjectId: id,
        projects: [
          {
            id,
            name,
            client,
            owner: owner || prev.userName,
            baselineVersion: 'v0.1',
            lifecycleStage: 1,
            readiness: 50,
            dueDate: dueDate || '2027-03-30',
            clientApproved: false,
            requirements: [],
            effortItems: [{ id: uid('eff'), workstream: 'Discovery & Architecture', hoursMin: 24, hoursMax: 40, complexity: 'Medium' }],
            compatibilityChecks: [],
          },
          ...prev.projects,
        ],
        transactions: [
          {
            id: uid('txn'),
            timestamp: formatNowTime(),
            actor: prev.userName,
            category: 'project',
            action: 'Project Created',
            detail: `Created workspace project "${name}" for ${client}.`,
          },
          ...prev.transactions,
        ],
      }));
      showToast(`Created project "${name}".`, 'confirmed');
    },
    [showToast]
  );

  const pushBriefToWorkspace = useCallback(
    (payload: {
      projectName: string;
      confirmedRequirements: Array<{ code: string; title: string; statement: string; evidenceQuote?: string }>;
      unclearWording: Array<{ code: string; title: string; statement: string; evidenceQuote?: string }>;
      missingDecisions: Array<{ code: string; title: string; reason: string }>;
      clarificationQuestions: Array<{ code: string; question: string; priority: string; whyItMatters: string }>;
    }): string => {
      const id = uid('proj');
      const nowLabel = formatNowTime();
      const projectName = payload.projectName.trim() || 'Analyzed Client Brief';

      const reqs: Requirement[] = [
        ...payload.confirmedRequirements.map((r) => ({
          id: uid('req'),
          code: r.code,
          title: r.title,
          detail: r.statement,
          status: 'confirmed' as const,
          source: r.evidenceQuote ? `Quote: "${r.evidenceQuote}"` : 'Brief Analyzer',
          hoursMin: 4,
          hoursMax: 12,
          complexity: 'Medium' as const,
          updatedAt: nowLabel,
        })),
        ...payload.unclearWording.map((u) => ({
          id: uid('req'),
          code: u.code,
          title: u.title,
          detail: u.statement,
          status: 'unclear' as const,
          source: u.evidenceQuote ? `Quote: "${u.evidenceQuote}"` : 'Brief Analyzer',
          hoursMin: 2,
          hoursMax: 8,
          complexity: 'Medium' as const,
          updatedAt: nowLabel,
        })),
        ...payload.missingDecisions.map((m) => ({
          id: uid('req'),
          code: m.code,
          title: m.title,
          detail: m.reason,
          status: 'missing' as const,
          source: 'Brief Analyzer (Missing Decision)',
          hoursMin: 0,
          hoursMax: 0,
          complexity: 'Low' as const,
          updatedAt: nowLabel,
        })),
      ];

      const newClarifications: Clarification[] = payload.clarificationQuestions.map((q) => ({
        id: uid('clr'),
        code: q.code,
        reqCode: 'BRIEF',
        projectId: id,
        question: q.question,
        status: q.priority === 'blocking' ? ('blocking' as const) : ('sent' as const),
        recipient: 'Client Contact (to assign)',
        createdAt: nowLabel,
      }));

      setState((prev) => {
        const nextClarifications = [...newClarifications, ...prev.clarifications];
        const newProj: AppState['projects'][number] = {
          id,
          name: projectName,
          client: 'Draft Client Brief',
          owner: prev.userName,
          baselineVersion: 'v0.1',
          lifecycleStage: 2,
          readiness: 50,
          dueDate: 'TBD',
          clientApproved: false,
          requirements: reqs,
          effortItems: [
            { id: uid('eff'), workstream: 'Brief Scoping & Clarifications', hoursMin: 8, hoursMax: 16, complexity: 'Medium' },
          ],
          compatibilityChecks: [],
        };
        newProj.readiness = recalcProjectReadiness(newProj, nextClarifications);

        return {
          ...prev,
          activeProjectId: id,
          projects: [newProj, ...prev.projects],
          clarifications: nextClarifications,
          transactions: [
            {
              id: uid('txn'),
              timestamp: nowLabel,
              actor: prev.userName,
              category: 'project',
              action: 'Brief Pushed to Workspace',
              detail: `Created "${projectName}" with ${reqs.length} item(s) and ${newClarifications.length} question(s) from Brief Analyzer.`,
            },
            ...prev.transactions,
          ],
        };
      });

      showToast(`Sent "${projectName}" to Sample Workspace (${reqs.length} items, ${newClarifications.length} questions).`, 'confirmed');
      return id;
    },
    [showToast]
  );

  const updateProject = useCallback(
    (projectId: string, patch: { name: string; client: string; owner: string; dueDate: string }) => {
      const nextName = patch.name.trim();
      const nextClient = patch.client.trim();
      if (!nextName || !nextClient) return;
      setState((prev) => ({
        ...prev,
        projects: prev.projects.map((p) =>
          p.id === projectId
            ? {
                ...p,
                name: nextName,
                client: nextClient,
                owner: patch.owner.trim() || p.owner,
                dueDate: patch.dueDate.trim() || p.dueDate,
              }
            : p
        ),
        transactions: [
          {
            id: uid('txn'),
            timestamp: formatNowTime(),
            actor: prev.userName,
            category: 'project',
            action: 'Project Updated',
            detail: `Updated project details for "${nextName}" (${nextClient}).`,
          },
          ...prev.transactions,
        ],
      }));
      showToast(`Updated project "${nextName}".`, 'confirmed');
    },
    [showToast]
  );

  const duplicateProject = useCallback(
    (projectId: string) => {
      const source = state.projects.find((p) => p.id === projectId);
      if (!source) return;
      const newId = uid('proj');
      const copyName = `${source.name} (Copy)`;
      setState((prev) => ({
        ...prev,
        activeProjectId: newId,
        projects: [
          {
            ...source,
            id: newId,
            name: copyName,
            clientApproved: false,
            baselineVersion: 'v0.1',
            requirements: source.requirements.map((r) => ({ ...r, id: uid('req') })),
            effortItems: source.effortItems.map((e) => ({ ...e, id: uid('eff') })),
            compatibilityChecks: source.compatibilityChecks.map((c) => ({ ...c, id: uid('cmp') })),
          },
          ...prev.projects,
        ],
        transactions: [
          {
            id: uid('txn'),
            timestamp: formatNowTime(),
            actor: prev.userName,
            category: 'project',
            action: 'Project Duplicated',
            detail: `Duplicated "${source.name}" as "${copyName}".`,
          },
          ...prev.transactions,
        ],
      }));
      showToast(`Duplicated "${source.name}" as "${copyName}".`, 'confirmed');
    },
    [state.projects, showToast]
  );

  const deleteProject = useCallback(
    (projectId: string): boolean => {
      if (state.projects.length <= 1) {
        showToast('Keep at least one project in the workspace. You can edit or rename it instead.', 'unclear');
        return false;
      }
      const target = state.projects.find((p) => p.id === projectId);
      if (!target) return false;
      const remaining = state.projects.filter((p) => p.id !== projectId);
      setState((prev) => ({
        ...prev,
        activeProjectId: prev.activeProjectId === projectId ? remaining[0].id : prev.activeProjectId,
        projects: prev.projects.filter((p) => p.id !== projectId),
        clarifications: prev.clarifications.filter((c) => c.projectId !== projectId),
        inbox: prev.inbox.map((i) =>
          i.matchedProjectId === projectId ? { ...i, matchedProjectId: null } : i
        ),
        transactions: [
          {
            id: uid('txn'),
            timestamp: formatNowTime(),
            actor: prev.userName,
            category: 'project',
            action: 'Project Deleted',
            detail: `Deleted workspace project "${target.name}" (${target.requirements.length} requirement(s)).`,
          },
          ...prev.transactions,
        ],
      }));
      showToast(`Deleted project "${target.name}".`, 'unclear');
      return true;
    },
    [state.projects, showToast]
  );

  const addRequirement = useCallback(
    (projectId: string, title: string, detail: string, status: Requirement['status']) => {
      const cleanTitle = title.trim();
      if (!cleanTitle) return;
      const nowLabel = formatNowTime();
      setState((prev) => {
        const projects = prev.projects.map((p) => {
          if (p.id !== projectId) return p;
          const nextNum = p.requirements.length + 1;
          const newReq: Requirement = {
            id: uid('req'),
            code: `REQ-${String(nextNum).padStart(2, '0')}`,
            title: cleanTitle,
            detail: detail.trim() || 'Added manually in All Projects.',
            status,
            source: 'Manual Entry',
            hoursMin: 4,
            hoursMax: 10,
            complexity: 'Medium',
            updatedAt: nowLabel,
          };
          const nextProj = { ...p, requirements: [...p.requirements, newReq] };
          nextProj.readiness = recalcProjectReadiness(nextProj, prev.clarifications);
          return nextProj;
        });
        return {
          ...prev,
          projects,
          transactions: [
            {
              id: uid('txn'),
              timestamp: nowLabel,
              actor: prev.userName,
              category: 'project',
              action: 'Requirement Added',
              detail: `Added "${cleanTitle}" (${status}).`,
            },
            ...prev.transactions,
          ],
        };
      });
      showToast(`Added requirement "${cleanTitle}".`, 'confirmed');
    },
    [showToast]
  );

  const deleteRequirement = useCallback(
    (projectId: string, reqId: string) => {
      setState((prev) => {
        let removedTitle = 'requirement';
        const projects = prev.projects.map((p) => {
          if (p.id !== projectId) return p;
          const target = p.requirements.find((r) => r.id === reqId);
          if (target) removedTitle = `${target.code} (${target.title})`;
          const nextProj = { ...p, requirements: p.requirements.filter((r) => r.id !== reqId) };
          nextProj.readiness = recalcProjectReadiness(nextProj, prev.clarifications);
          return nextProj;
        });
        return {
          ...prev,
          projects,
          transactions: [
            {
              id: uid('txn'),
              timestamp: formatNowTime(),
              actor: prev.userName,
              category: 'project',
              action: 'Requirement Deleted',
              detail: `Removed ${removedTitle}.`,
            },
            ...prev.transactions,
          ],
        };
      });
      showToast('Requirement removed.', 'unclear');
    },
    [showToast]
  );

  const updateAccountProfile = useCallback(
    (name: string, email: string, workspaceName: string) => {
      const initials = name
        .split(/\s+/)
        .filter(Boolean)
        .slice(0, 2)
        .map((p) => p[0]?.toUpperCase() ?? '')
        .join('') || 'AM';
      setState((prev) => ({
        ...prev,
        userName: name,
        userInitials: initials,
        userEmail: email,
        workspaceName,
      }));
      showToast('Account & workspace profile updated.', 'confirmed');
    },
    [showToast]
  );

  const toggleReviewMode = useCallback(() => {
    setState((prev) => ({ ...prev, reviewModeEnabled: !prev.reviewModeEnabled }));
  }, []);

  const resetWorkspaceData = useCallback(() => {
    const fresh = createSeedState();
    setState(fresh);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // ignore
    }
    showToast('Workspace reset to initial BriefReady sample dataset.', 'primary');
  }, [showToast]);

  const runAiAnalysis = useCallback(
    async (prompt: string, projectName?: string): Promise<AIAnalysisResult> => {
      const res = await fetch('/api/ai/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt,
          projectName: projectName || activeProject.name,
          projects: state.projects.map((p) => p.name),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data?.error || 'AI analysis request failed.');
      }
      return data as AIAnalysisResult;
    },
    [activeProject.name, state.projects]
  );

  const addLedgerTransaction = useCallback(
    (tx: Omit<LedgerTransaction, 'id' | 'code'>) => {
      setState((prev) => {
        const existingNums = prev.ledgerTransactions
          .map((t) => Number.parseInt(t.code.replace(/\D/g, ''), 10))
          .filter((n) => Number.isFinite(n));
        const nextCodeNum = existingNums.length ? Math.max(...existingNums) + 1 : 201;
        const created: LedgerTransaction = {
          ...tx,
          id: uid('ltx'),
          code: `TXN-${nextCodeNum}`,
        };
        const formattedAmt = `${tx.amount < 0 ? '-' : '+'}$${Math.abs(tx.amount).toLocaleString()}`;
        const txn: TransactionLog = {
          id: uid('txn'),
          timestamp: formatNowTime(),
          actor: prev.userName,
          category: 'billing',
          action: `${tx.type} Logged`,
          detail: `Created ${created.code} (${tx.title}) for ${formattedAmt} · ${tx.hoursDelta >= 0 ? '+' : ''}${tx.hoursDelta}h.`,
        };
        return {
          ...prev,
          ledgerTransactions: [created, ...prev.ledgerTransactions],
          transactions: [txn, ...prev.transactions],
        };
      });
      showToast('Transaction added to the scope & billing ledger.', 'confirmed');
    },
    [showToast]
  );

  const updateLedgerTransactionStatus = useCallback(
    (txId: string, status: LedgerTransactionStatus) => {
      setState((prev) => {
        const target = prev.ledgerTransactions.find((t) => t.id === txId);
        if (!target) return prev;
        const label =
          status === 'approved'
            ? 'Approved'
            : status === 'invoiced'
              ? 'Marked Invoiced'
              : status === 'void'
                ? 'Voided'
                : 'Reopened';
        return {
          ...prev,
          ledgerTransactions: prev.ledgerTransactions.map((t) =>
            t.id === txId ? { ...t, status } : t
          ),
          transactions: [
            {
              id: uid('txn'),
              timestamp: formatNowTime(),
              actor: prev.userName,
              category: 'billing',
              action: `Transaction ${label}`,
              detail: `${target.code} · ${target.title} moved to ${status}.`,
            },
            ...prev.transactions,
          ],
        };
      });
      showToast(
        `Transaction marked as ${status}.`,
        status === 'void' ? 'unclear' : status === 'pending' ? 'primary' : 'confirmed'
      );
    },
    [showToast]
  );

  const deleteLedgerTransaction = useCallback(
    (txId: string) => {
      setState((prev) => {
        const target = prev.ledgerTransactions.find((t) => t.id === txId);
        if (!target) return prev;
        return {
          ...prev,
          ledgerTransactions: prev.ledgerTransactions.filter((t) => t.id !== txId),
          transactions: [
            {
              id: uid('txn'),
              timestamp: formatNowTime(),
              actor: prev.userName,
              category: 'billing',
              action: 'Transaction Deleted',
              detail: `Removed ${target.code} (${target.title}) from ledger.`,
            },
            ...prev.transactions,
          ],
        };
      });
      showToast('Transaction removed from ledger.', 'unclear');
    },
    [showToast]
  );

  const value: AppContextValue = {
    state,
    activeView,
    setActiveView,
    themeMode,
    isDark,
    setThemeMode,
    toggleTheme,
    sidebarCollapsed,
    toggleSidebar,
    activeProject,
    setActiveProjectId,
    toast,
    dismissToast,
    showToast,
    approveAndMergeInboxItem,
    rejectInboxItem,
    assignInboxProject,
    extractInboxItemSignals,
    resolveFailedInboxItem,
    addInboxItem,
    retryChannelSync,
    setProjectLifecycleStage,
    importRequirementsToQueue,
    addCompatibilityCheck,
    cycleCompatibilityStatus,
    recordExportTransaction,
    nudgeClarification,
    resolveClarification,
    addClarification,
    toggleClientApproval,
    updateRequirementStatus,
    addRequirement,
    deleteRequirement,
    addProject,
    updateProject,
    duplicateProject,
    deleteProject,
    pushBriefToWorkspace,
    updateAccountProfile,
    toggleReviewMode,
    resetWorkspaceData,
    runAiAnalysis,
    addLedgerTransaction,
    updateLedgerTransactionStatus,
    deleteLedgerTransaction,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
