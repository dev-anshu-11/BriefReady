import { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Bell,
  BellOff,
  CheckCheck,
  ExternalLink,
  KeyRound,
  Mail,
  PlugZap,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import type { ActiveView } from '../types';
import { WorkspaceShell } from './WorkspaceShell';

interface ProviderStatus {
  id: 'gmail' | 'outlook';
  name: string;
  description: string;
  configured: boolean;
  requiredEnvVars: string[];
  requestedScopes: string[];
  connectedAccount: {
    id: string;
    email?: string;
    status: string;
    last_sync_at?: string;
  } | null;
}

interface NotificationItem {
  id: string;
  category: string;
  title: string;
  body: string;
  projectName: string | null;
  targetView: ActiveView;
  isRead: boolean;
  createdAt: string;
}

interface NotificationPrefs {
  allIncomingEmails: boolean;
  projectRelatedOnly: boolean;
  registeredClientsOnly: boolean;
  clarificationResponses: boolean;
  scopeChanges: boolean;
  aiDraftsReady: boolean;
  desktopPushEnabled: boolean;
  monitoredFolder: string;
}

type SectionTab = 'accounts' | 'preferences' | 'center';

const DEFAULT_PREFS: NotificationPrefs = {
  allIncomingEmails: false,
  projectRelatedOnly: true,
  registeredClientsOnly: true,
  clarificationResponses: true,
  scopeChanges: true,
  aiDraftsReady: true,
  desktopPushEnabled: false,
  monitoredFolder: 'INBOX',
};

export function IntegrationsNotificationsView() {
  const { setActiveView, showToast } = useApp();
  const [section, setSection] = useState<SectionTab>('accounts');
  const [providers, setProviders] = useState<ProviderStatus[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [prefs, setPrefs] = useState<NotificationPrefs>(DEFAULT_PREFS);
  const [configError, setConfigError] = useState<string | null>(null);
  const [browserPerm, setBrowserPerm] = useState<NotificationPermission | 'unsupported'>(() =>
    typeof window !== 'undefined' && 'Notification' in window ? Notification.permission : 'unsupported'
  );

  const loadAll = async () => {
    try {
      const [sRes, nRes, pRes] = await Promise.all([
        fetch('/api/integrations/status'),
        fetch('/api/notifications'),
        fetch('/api/notifications/preferences'),
      ]);
      if (sRes.ok) {
        const s = await sRes.json();
        setProviders(Array.isArray(s.providers) ? s.providers : []);
      }
      if (nRes.ok) {
        const n = await nRes.json();
        setNotifications(Array.isArray(n.notifications) ? n.notifications : []);
      }
      if (pRes.ok) {
        const p = await pRes.json();
        if (p.preferences) setPrefs({ ...DEFAULT_PREFS, ...p.preferences });
      }
    } catch {
      // ignore offline
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const unreadCount = useMemo(() => notifications.filter((n) => !n.isRead).length, [notifications]);
  const categories = useMemo(
    () => Array.from(new Set(notifications.map((n) => n.category))),
    [notifications]
  );
  const filteredNotifications = useMemo(
    () => notifications.filter((n) => categoryFilter === 'all' || n.category === categoryFilter),
    [notifications, categoryFilter]
  );

  const handleConnect = async (providerId: 'gmail' | 'outlook') => {
    setConfigError(null);
    try {
      const res = await fetch(`/api/integrations/oauth/${providerId}/start`);
      const data = await res.json();
      if (!res.ok) {
        setConfigError(data.message || 'OAuth credentials are not configured on the server.');
        showToast('Configuration required — see instructions below.', 'unclear');
        return;
      }
      if (data.authUrl) {
        window.location.href = data.authUrl;
      }
    } catch {
      setConfigError('Could not reach backend OAuth endpoint.');
    }
  };

  const handleDisconnect = async (accountId: string) => {
    await fetch(`/api/integrations/${accountId}/disconnect`, { method: 'POST' });
    await loadAll();
    showToast('Account disconnected. Monitoring stopped.', 'primary');
  };

  const savePrefs = async (next: NotificationPrefs) => {
    setPrefs(next);
    await fetch('/api/notifications/preferences', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ preferences: next }),
    });
    showToast('Notification preferences saved.', 'confirmed');
  };

  const handleEnableBrowserPush = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      showToast('Browser notifications are not supported in this browser.', 'unclear');
      return;
    }
    const perm = await Notification.requestPermission();
    setBrowserPerm(perm);
    if (perm === 'granted') {
      await savePrefs({ ...prefs, desktopPushEnabled: true });
    } else {
      await savePrefs({ ...prefs, desktopPushEnabled: false });
      showToast('Browser notification permission was denied. In-app notifications remain active.', 'unclear');
    }
  };

  const handleMarkRead = async (id: string) => {
    await fetch(`/api/notifications/${id}/read`, { method: 'POST' });
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
  };

  const handleMarkAllRead = async () => {
    await fetch('/api/notifications/read-all', { method: 'POST' });
    setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    showToast('All notifications marked as read.', 'confirmed');
  };

  const handleDeleteNotification = async (id: string) => {
    await fetch(`/api/notifications/${id}`, { method: 'DELETE' });
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  return (
    <WorkspaceShell
      headerTitle="Integrations & Notifications"
      headerBadge={unreadCount > 0 ? `${unreadCount} unread` : 'All caught up'}
    >
      <div className="space-y-5">
        <section className="rounded-xl studio-card p-5 space-y-2">
          <h1 className="font-headline text-[22px] font-bold text-on-surface">
            Integrations &amp; Notifications
          </h1>
          <p className="text-[14px] text-on-surface-secondary max-w-3xl">
            Connect email accounts via official read-only OAuth to detect incoming client messages, configure notification preferences, and review alerts in one place. Tokens and secrets stay strictly server-side.
          </p>
        </section>

        {/* Section Tabs */}
        <div className="inline-flex flex-wrap rounded-lg border border-outline bg-surface-subtle p-1 gap-1">
          {(
            [
              ['accounts', 'Connected Accounts', PlugZap],
              ['preferences', 'Notification Preferences', ShieldCheck],
              ['center', `Notification Center (${unreadCount})`, Bell],
            ] as const
          ).map(([key, label, Icon]) => (
            <button
              key={key}
              type="button"
              onClick={() => setSection(key)}
              className={`inline-flex items-center gap-1.5 rounded-md px-3.5 py-1.5 text-[13px] font-medium transition-colors ${
                section === key
                  ? 'bg-surface text-on-surface shadow-card'
                  : 'text-on-surface-secondary hover:text-on-surface'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{label}</span>
            </button>
          ))}
        </div>

        {/* Section A: Connected Accounts */}
        {section === 'accounts' && (
          <div className="space-y-4">
            {configError && (
              <div role="alert" className="rounded-xl border border-unclear/40 bg-unclear-container px-4 py-3 text-[13px] text-on-unclear-container flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <div>
                  <strong>OAuth Configuration Required:</strong> {configError}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {providers.map((p) => {
                const isConnected = p.connectedAccount?.status === 'connected';
                return (
                  <article key={p.id} className="rounded-xl studio-card p-5 space-y-4">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <div className="h-10 w-10 rounded-lg bg-primary-container text-on-primary-container flex items-center justify-center">
                          <Mail className="w-5 h-5" />
                        </div>
                        <div>
                          <h2 className="font-headline text-[16px] font-semibold text-on-surface">
                            {p.name}
                          </h2>
                          <span
                            className={`inline-flex items-center rounded px-2 py-0.5 text-[11px] font-medium mt-0.5 ${
                              isConnected
                                ? 'bg-confirmed-container text-on-confirmed-container'
                                : p.configured
                                ? 'bg-primary-container text-on-primary-container'
                                : 'bg-unclear-container text-on-unclear-container'
                            }`}
                          >
                            {isConnected
                              ? `Connected · ${p.connectedAccount?.email || ''}`
                              : p.configured
                              ? 'Ready to Connect'
                              : 'Configuration Required'}
                          </span>
                        </div>
                      </div>
                    </div>

                    <p className="text-[13px] text-on-surface-secondary leading-relaxed">{p.description}</p>

                    <div className="rounded-lg border border-outline bg-surface-subtle p-3 space-y-1.5 text-[12px]">
                      <div className="font-semibold text-on-surface flex items-center gap-1.5">
                        <KeyRound className="w-3.5 h-3.5 text-primary" />
                        Least-privilege read-only scopes:
                      </div>
                      <ul className="font-mono text-[11px] text-on-surface-secondary space-y-0.5">
                        {p.requestedScopes.map((s) => (
                          <li key={s}>• {s}</li>
                        ))}
                      </ul>
                      {!p.configured && (
                        <div className="pt-1.5 text-on-surface-muted font-sans">
                          Required server env vars: <code className="font-mono">{p.requiredEnvVars.join(', ')}</code>
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      {isConnected && p.connectedAccount ? (
                        <button
                          type="button"
                          onClick={() => handleDisconnect(p.connectedAccount!.id)}
                          className="h-9 rounded-lg border border-destructive/30 bg-surface px-3.5 text-[13px] font-medium text-destructive hover:bg-destructive-container"
                        >
                          Disconnect
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleConnect(p.id)}
                          className="h-9 inline-flex items-center gap-1.5 rounded-lg bg-primary px-4 text-[13px] font-semibold text-on-primary hover:bg-primary-hover"
                        >
                          <ExternalLink className="w-3.5 h-3.5" />
                          <span>Connect {p.id === 'gmail' ? 'Gmail' : 'Outlook'}</span>
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        )}

        {/* Section B: Notification Preferences */}
        {section === 'preferences' && (
          <div className="rounded-xl studio-card p-5 space-y-4 max-w-2xl">
            <h2 className="font-headline text-[16px] font-semibold text-on-surface">
              Alert Rules &amp; Channel Filters
            </h2>
            <div className="divide-y divide-outline">
              {(
                [
                  ['allIncomingEmails', 'Notify on all incoming emails'],
                  ['projectRelatedOnly', 'Notify only on project-related emails'],
                  ['registeredClientsOnly', 'Notify on emails from registered clients'],
                  ['clarificationResponses', 'Notify on new clarification responses'],
                  ['scopeChanges', 'Notify on possible scope changes'],
                  ['aiDraftsReady', 'Notify when AI response drafts are ready'],
                ] as Array<[keyof NotificationPrefs, string]>
              ).map(([key, label]) => (
                <label key={key} className="py-3 flex items-center justify-between gap-4 cursor-pointer text-[14px]">
                  <span className="text-on-surface">{label}</span>
                  <input
                    type="checkbox"
                    checked={Boolean(prefs[key])}
                    onChange={(e) => savePrefs({ ...prefs, [key]: e.target.checked })}
                    className="h-4 w-4 accent-primary"
                  />
                </label>
              ))}
            </div>

            <div className="pt-3 border-t border-outline space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-[14px] font-medium text-on-surface">Desktop / Browser Notifications</div>
                  <div className="text-[12px] text-on-surface-secondary">
                    Permission status: <strong className="capitalize">{browserPerm}</strong>. In-app alerts always remain active.
                  </div>
                </div>
                {browserPerm === 'granted' ? (
                  <button
                    type="button"
                    onClick={() => savePrefs({ ...prefs, desktopPushEnabled: !prefs.desktopPushEnabled })}
                    className="h-9 inline-flex items-center gap-1.5 rounded-lg border border-outline bg-surface px-3 text-[12px] font-medium text-on-surface hover:bg-surface-subtle"
                  >
                    {prefs.desktopPushEnabled ? <Bell className="w-3.5 h-3.5 text-confirmed" /> : <BellOff className="w-3.5 h-3.5" />}
                    <span>{prefs.desktopPushEnabled ? 'Enabled' : 'Disabled'}</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleEnableBrowserPush}
                    disabled={browserPerm === 'unsupported' || browserPerm === 'denied'}
                    className="h-9 rounded-lg bg-primary px-3.5 text-[12px] font-medium text-on-primary hover:bg-primary-hover disabled:opacity-50"
                  >
                    {browserPerm === 'denied' ? 'Blocked in browser settings' : 'Enable Browser Alerts'}
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Section C: Notification Center */}
        {section === 'center' && (
          <div className="rounded-xl studio-card overflow-hidden">
            <div className="px-4 py-3 border-b border-outline flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setCategoryFilter('all')}
                  className={`rounded-md px-2.5 py-1 text-[12px] font-medium ${
                    categoryFilter === 'all' ? 'bg-primary text-on-primary' : 'bg-surface-subtle text-on-surface-secondary'
                  }`}
                >
                  All ({notifications.length})
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategoryFilter(cat)}
                    className={`rounded-md px-2.5 py-1 text-[12px] font-medium ${
                      categoryFilter === cat ? 'bg-primary text-on-primary' : 'bg-surface-subtle text-on-surface-secondary'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={handleMarkAllRead}
                  className="inline-flex items-center gap-1 text-[12px] font-medium text-primary hover:underline"
                >
                  <CheckCheck className="w-3.5 h-3.5" /> Mark all as read
                </button>
              )}
            </div>

            {filteredNotifications.length === 0 ? (
              <div className="p-8 text-center text-[13px] text-on-surface-secondary">
                No notifications in this category.
              </div>
            ) : (
              <div className="divide-y divide-outline">
                {filteredNotifications.map((n) => (
                  <div
                    key={n.id}
                    className={`p-4 flex flex-wrap items-start justify-between gap-3 ${
                      n.isRead ? 'bg-surface' : 'bg-primary-container/20'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        handleMarkRead(n.id);
                        setActiveView(n.targetView || 'inbox');
                      }}
                      className="text-left space-y-1 flex-1 min-w-0"
                    >
                      <div className="flex flex-wrap items-center gap-2">
                        {!n.isRead && <span className="h-2 w-2 rounded-full bg-primary shrink-0" />}
                        <span className="font-semibold text-[14px] text-on-surface">{n.title}</span>
                        <span className="rounded bg-surface-subtle border border-outline px-2 py-0.5 text-[11px] text-on-surface-secondary">
                          {n.category}
                        </span>
                      </div>
                      <p className="text-[13px] text-on-surface-secondary">{n.body}</p>
                      <div className="text-[11px] text-on-surface-muted">
                        {n.projectName ? `${n.projectName} · ` : ''}
                        {new Date(n.createdAt).toLocaleString()}
                      </div>
                    </button>
                    <div className="flex items-center gap-2 shrink-0">
                      {!n.isRead && (
                        <button
                          type="button"
                          onClick={() => handleMarkRead(n.id)}
                          className="text-[12px] text-primary hover:underline"
                        >
                          Mark read
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => handleDeleteNotification(n.id)}
                        aria-label="Delete notification"
                        className="p-1.5 rounded text-on-surface-muted hover:text-destructive hover:bg-destructive-container"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </WorkspaceShell>
  );
}
