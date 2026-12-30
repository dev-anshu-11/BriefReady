import { useState } from 'react';
import { Play, RotateCcw } from 'lucide-react';
import { triggerReplayOnboarding } from './OnboardingTour';
import { useApp } from '../context/AppContext';
import { THUMB_MERIDIAN } from '../data/seedData';
import type { ThemeMode } from '../types';
import { IllustrativeBanner, UserAvatar } from './StudioArt';
import { WorkspaceShell } from './WorkspaceShell';

export function SettingsView() {
  const {
    state,
    themeMode,
    setThemeMode,
    updateAccountProfile,
    toggleReviewMode,
    resetWorkspaceData,
  } = useApp();

  const [name, setName] = useState(state.userName);
  const [email, setEmail] = useState(state.userEmail);
  const [workspaceName, setWorkspaceName] = useState(state.workspaceName);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateAccountProfile(name.trim() || state.userName, email.trim() || state.userEmail, workspaceName.trim() || state.workspaceName);
  };

  return (
    <WorkspaceShell headerTitle="Settings & Audit Log">
      <IllustrativeBanner
        compact
        kicker="Workspace Preferences & Security"
        title="Settings & Audit Log"
        description="Configure your studio profile, light or obsidian drafting theme, intake review mode, and workspace reset controls."
        imageSrc={THUMB_MERIDIAN}
        imageAlt="Architectural security vault representing workspace governance"
        metaItems={[state.workspaceName, state.userEmail, state.reviewModeEnabled ? 'Review mode on' : 'Direct merge']}
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
        <div className="flex flex-col gap-5">
          {/* Account Profile */}
          <form onSubmit={handleSave} className="rounded-xl studio-card p-5 flex flex-col gap-3">
            <div className="flex items-center gap-3 pb-2 border-b border-outline">
              <UserAvatar name={state.userName} initials={state.userInitials} size="lg" />
              <div>
                <h2 className="font-headline text-[16px] font-bold text-on-surface">{state.userName}</h2>
                <p className="text-[12px] text-on-surface-secondary">Workspace Lead · {state.workspaceName}</p>
              </div>
            </div>
            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-medium text-on-surface">Workspace name</span>
              <input
                type="text"
                value={workspaceName}
                onChange={(e) => setWorkspaceName(e.target.value)}
                className="rounded border border-outline bg-background px-3 py-2 text-[13px] text-on-surface"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-medium text-on-surface">Display name</span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="rounded border border-outline bg-background px-3 py-2 text-[13px] text-on-surface"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-[12px] font-medium text-on-surface">Work email</span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="rounded border border-outline bg-background px-3 py-2 text-[13px] text-on-surface"
              />
            </label>
            <button
              type="submit"
              className="self-start rounded bg-primary px-4 py-2 text-[13px] font-medium text-on-primary hover:bg-primary-hover"
            >
              Save Profile
            </button>
          </form>

          {/* Preferences */}
          <section className="rounded-xl studio-card p-5 flex flex-col gap-4">
            <h2 className="text-[16px] font-semibold text-on-surface">Appearance &amp; Review Mode</h2>
            <div>
              <div className="text-[12px] font-medium text-on-surface-secondary mb-2">Theme</div>
              <div className="inline-flex rounded-md border border-outline bg-surface-subtle p-1 gap-1">
                {(['light', 'dark', 'system'] as ThemeMode[]).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    aria-pressed={themeMode === mode}
                    onClick={() => setThemeMode(mode)}
                    className={`rounded px-3 py-1.5 text-[12px] font-medium capitalize transition-colors ${
                      themeMode === mode
                        ? 'bg-surface text-on-surface shadow-card'
                        : 'text-on-surface-secondary hover:text-on-surface'
                    }`}
                  >
                    {mode}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between gap-4 pt-2 border-t border-outline">
              <div>
                <div className="text-[13px] font-medium text-on-surface">Strict Review Mode</div>
                <div className="text-[12px] text-on-surface-secondary">
                  Require explicit approval before merging extracted signals into projects.
                </div>
              </div>
              <button
                type="button"
                onClick={toggleReviewMode}
                className={`rounded px-3 py-1.5 text-[12px] font-medium shrink-0 ${
                  state.reviewModeEnabled
                    ? 'bg-confirmed-container text-on-confirmed-container'
                    : 'bg-surface-subtle border border-outline text-on-surface-secondary'
                }`}
              >
                {state.reviewModeEnabled ? 'Enabled' : 'Disabled'}
              </button>
            </div>

            <div className="flex items-center justify-between gap-4 pt-2 border-t border-outline">
              <div>
                <div className="text-[13px] font-medium text-on-surface">Product Onboarding Tour</div>
                <div className="text-[12px] text-on-surface-secondary">
                  Walk through the BriefReady workflow again with interactive highlights.
                </div>
              </div>
              <button
                type="button"
                onClick={triggerReplayOnboarding}
                className="inline-flex items-center gap-1.5 rounded border border-primary/30 bg-primary-container px-3 py-1.5 text-[12px] font-medium text-on-primary-container hover:opacity-90 shrink-0"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Replay Product Tour</span>
              </button>
            </div>

            <div className="flex items-center justify-between gap-4 pt-2 border-t border-outline">
              <div>
                <div className="text-[13px] font-medium text-on-surface">Reset Workspace Sample Data</div>
                <div className="text-[12px] text-on-surface-secondary">
                  Restore the original BriefReady projects, inbox threads, and clarifications.
                </div>
              </div>
              <button
                type="button"
                onClick={() => setConfirmResetOpen(true)}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-destructive/30 bg-surface px-3 text-[12px] font-medium text-destructive hover:bg-destructive-container transition-colors shrink-0"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            </div>
          </section>
        </div>

        {/* Full Transaction Audit Log */}
        <section className="rounded-xl studio-card overflow-hidden">
          <div className="px-4 py-3 border-b border-outline flex items-center justify-between">
            <h2 className="text-[16px] font-semibold text-on-surface">Transaction History</h2>
            <span className="font-mono text-[12px] text-on-surface-secondary tabular-nums">
              {state.transactions.length} events
            </span>
          </div>
          <div className="divide-y divide-outline max-h-[540px] overflow-y-auto">
            {state.transactions.map((txn) => (
              <div key={txn.id} className="px-4 py-3 flex flex-col gap-0.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13px] font-medium text-on-surface">{txn.action}</span>
                  <span className="font-mono text-[11px] text-on-surface-muted tabular-nums shrink-0">
                    {txn.timestamp}
                  </span>
                </div>
                <p className="text-[12px] text-on-surface-secondary">{txn.detail}</p>
                <span className="text-[11px] text-on-surface-muted">
                  Actor: {txn.actor} · {txn.category}
                </span>
              </div>
            ))}
          </div>
        </section>
      </div>

      {/* Confirmation Dialog for Destructive Reset */}
      {confirmResetOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-on-background/50"
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="reset-confirm-title"
        >
          <div className="w-full max-w-sm rounded-xl border border-outline bg-surface p-5 shadow-raised space-y-4">
            <div className="space-y-1.5">
              <h3 id="reset-confirm-title" className="font-headline text-[16px] font-bold text-on-surface">
                Reset workspace sample data?
              </h3>
              <p className="text-[13px] text-on-surface-secondary leading-relaxed">
                This restores the original sample projects, inbox threads, and clarifications. Your local edits will be replaced.
              </p>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmResetOpen(false)}
                className="h-9 rounded-lg border border-outline bg-surface px-3.5 text-[13px] font-medium text-on-surface hover:bg-surface-subtle transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  resetWorkspaceData();
                  setConfirmResetOpen(false);
                }}
                className="h-9 rounded-lg bg-destructive px-3.5 text-[13px] font-semibold text-on-destructive hover:opacity-90 transition-opacity"
              >
                Reset Workspace
              </button>
            </div>
          </div>
        </div>
      )}
    </WorkspaceShell>
  );
}
