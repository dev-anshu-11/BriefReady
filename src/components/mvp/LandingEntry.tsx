import { useState } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  CheckSquare,
  FileText,
  FlaskConical,
  HelpCircle,
  Moon,
  ShieldCheck,
  Sun,
} from 'lucide-react';
import type { AuthUser } from '../../types/domain';
import { briefApi, setStoredToken } from '../../services/briefApi';

export function LandingEntry({
  onAuthenticated,
  aiMode,
  isDark,
  onToggleTheme,
}: {
  onAuthenticated: (user: AuthUser, enterDemo?: boolean) => void;
  aiMode: string;
  isDark: boolean;
  onToggleTheme: () => void;
}) {
  const [authTab, setAuthTab] = useState<'none' | 'login' | 'register'>('none');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [workspaceName, setWorkspaceName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleTryDemo = async () => {
    setError(null);
    setLoading(true);
    try {
      const res = await briefApi.startDemoSession();
      setStoredToken(res.token);
      onAuthenticated(res.user, true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to start demo workspace.');
    } finally {
      setLoading(false);
    }
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res =
        authTab === 'login'
          ? await briefApi.login({ email, password })
          : await briefApi.register({ email, password, name, workspaceName });
      setStoredToken(res.token);
      onAuthenticated(res.user, false);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background text-on-surface flex flex-col">
      {/* Top Bar */}
      <header className="h-16 border-b border-outline bg-surface px-4 sm:px-8 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-lg bg-primary text-on-primary flex items-center justify-center">
            <CheckSquare className="w-5 h-5" />
          </div>
          <div>
            <div className="font-headline text-[16px] font-bold leading-none text-on-surface">
              BriefReady
            </div>
            <div className="text-[11px] text-on-surface-secondary leading-tight mt-0.5">
              Clarity Before Commitment
            </div>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span className="hidden sm:inline-flex items-center gap-1.5 rounded-md border border-outline bg-surface-subtle px-2.5 py-1 text-[12px] text-on-surface-secondary">
            {aiMode === 'live_gemini' ? 'Live AI: Gemini connected' : 'Mode: Deterministic local analysis + Demo'}
          </span>
          <button
            type="button"
            onClick={onToggleTheme}
            aria-label="Toggle light or dark theme"
            className="h-9 w-9 rounded-lg border border-outline bg-surface flex items-center justify-center text-on-surface-secondary hover:bg-surface-subtle"
          >
            {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-5xl mx-auto w-full px-4 sm:px-8 py-10 sm:py-16 flex flex-col gap-10">
        <section className="space-y-5 max-w-3xl">
          <div className="inline-flex items-center gap-2 rounded-md border border-primary/25 bg-primary-container px-3 py-1 text-[12px] font-medium text-on-primary-container">
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Evidence-first requirement clarification for software teams</span>
          </div>
          <h1 className="font-headline text-[32px] sm:text-[44px] font-bold tracking-tight text-on-surface leading-[1.12]">
            Turn messy client messages into a clear, proven project brief.
          </h1>
          <p className="text-[16px] sm:text-[18px] text-on-surface-secondary leading-relaxed">
            BriefReady separates what a client <strong className="text-on-surface">actually confirmed</strong> from what is{' '}
            <strong className="text-on-surface">unclear</strong> or still a{' '}
            <strong className="text-on-surface">missing decision</strong>—so teams never commit to guesswork.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={handleTryDemo}
              disabled={loading}
              className="min-h-[46px] inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-[15px] font-semibold text-on-primary hover:bg-primary-hover disabled:opacity-60 transition-colors"
            >
              <FlaskConical className="w-4 h-4" />
              <span>{loading ? 'Opening demo...' : 'Try the demo (No sign-up)'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => {
                setError(null);
                setAuthTab(authTab === 'register' ? 'none' : 'register');
              }}
              className="min-h-[46px] inline-flex items-center gap-2 rounded-lg border border-outline-strong bg-surface px-5 py-2.5 text-[15px] font-medium text-on-surface hover:bg-surface-subtle transition-colors"
            >
              Create workspace
            </button>
            <button
              type="button"
              onClick={() => {
                setError(null);
                setAuthTab(authTab === 'login' ? 'none' : 'login');
              }}
              className="min-h-[46px] inline-flex items-center px-3 py-2.5 text-[14px] font-medium text-on-surface-secondary hover:text-on-surface"
            >
              Sign in
            </button>
          </div>

          {error && (
            <div role="alert" className="rounded-lg border border-destructive/30 bg-destructive-container px-4 py-3 text-[13px] text-on-destructive-container">
              {error}
            </div>
          )}
        </section>

        {/* Auth Panel when toggled */}
        {authTab !== 'none' && (
          <section className="max-w-md rounded-xl border border-outline bg-surface p-6 space-y-4">
            <div className="flex items-center gap-4 border-b border-outline pb-3">
              <button
                type="button"
                onClick={() => { setAuthTab('register'); setError(null); }}
                className={`text-[14px] font-semibold pb-1 border-b-2 ${
                  authTab === 'register' ? 'border-primary text-on-surface' : 'border-transparent text-on-surface-secondary'
                }`}
              >
                Create workspace
              </button>
              <button
                type="button"
                onClick={() => { setAuthTab('login'); setError(null); }}
                className={`text-[14px] font-semibold pb-1 border-b-2 ${
                  authTab === 'login' ? 'border-primary text-on-surface' : 'border-transparent text-on-surface-secondary'
                }`}
              >
                Sign in
              </button>
            </div>
            <form onSubmit={handleAuthSubmit} className="space-y-3">
              {authTab === 'register' && (
                <>
                  <label className="block space-y-1">
                    <span className="text-[12px] font-medium text-on-surface">Your name</span>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Aarav Mehta"
                      className="w-full h-10 rounded-lg border border-outline bg-background px-3 text-[14px] text-on-surface"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-[12px] font-medium text-on-surface">Workspace name (optional)</span>
                    <input
                      type="text"
                      value={workspaceName}
                      onChange={(e) => setWorkspaceName(e.target.value)}
                      placeholder="Northstar Studio"
                      className="w-full h-10 rounded-lg border border-outline bg-background px-3 text-[14px] text-on-surface"
                    />
                  </label>
                </>
              )}
              <label className="block space-y-1">
                <span className="text-[12px] font-medium text-on-surface">Work email</span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@studio.dev"
                  className="w-full h-10 rounded-lg border border-outline bg-background px-3 text-[14px] text-on-surface"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-[12px] font-medium text-on-surface">Password</span>
                <input
                  type="password"
                  required
                  minLength={authTab === 'register' ? 8 : 1}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 8 characters"
                  className="w-full h-10 rounded-lg border border-outline bg-background px-3 text-[14px] text-on-surface"
                />
              </label>
              <button
                type="submit"
                disabled={loading}
                className="w-full h-10 rounded-lg bg-primary text-[14px] font-semibold text-on-primary hover:bg-primary-hover disabled:opacity-60"
              >
                {loading ? 'Please wait...' : authTab === 'login' ? 'Sign in' : 'Create private workspace'}
              </button>
            </form>
            <p className="text-[12px] text-on-surface-muted">
              Private workspaces are isolated by tenant ID in SQLite and never see demo data.
            </p>
          </section>
        )}

        {/* 3-Step Visual Explanation */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-xl border border-outline bg-surface p-5 space-y-2">
            <div className="h-9 w-9 rounded-lg bg-primary-container text-on-primary-container flex items-center justify-center font-bold text-[14px]">
              1
            </div>
            <h2 className="font-headline text-[16px] font-semibold text-on-surface">
              Add raw client input
            </h2>
            <p className="text-[14px] text-on-surface-secondary leading-relaxed">
              Paste emails, messages, or notes (or upload `.txt`/`.md`). Every source is saved immutably with its author origin.
            </p>
          </div>
          <div className="rounded-xl border border-outline bg-surface p-5 space-y-2">
            <div className="h-9 w-9 rounded-lg bg-confirmed-container text-on-confirmed-container flex items-center justify-center font-bold text-[14px]">
              2
            </div>
            <h2 className="font-headline text-[16px] font-semibold text-on-surface">
              Verify quotes &amp; spot gaps
            </h2>
            <p className="text-[14px] text-on-surface-secondary leading-relaxed">
              Confirmed items must match a verbatim client quote. Ambiguities and missing choices trigger client-ready questions.
            </p>
          </div>
          <div className="rounded-xl border border-outline bg-surface p-5 space-y-2">
            <div className="h-9 w-9 rounded-lg bg-unclear-container text-on-unclear-container flex items-center justify-center font-bold text-[14px]">
              3
            </div>
            <h2 className="font-headline text-[16px] font-semibold text-on-surface">
              Approve brief &amp; hand off
            </h2>
            <p className="text-[14px] text-on-surface-secondary leading-relaxed">
              Humans approve decisions, briefs, and scope baselines. Export clean Markdown or a traceable developer handoff pack.
            </p>
          </div>
        </section>

        {/* Four-Class Preview Strip */}
        <section className="rounded-xl border border-outline bg-surface p-5 space-y-3">
          <div className="text-[13px] font-semibold text-on-surface">
            How BriefReady keeps requirements honest (Four Mandatory Classifications):
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-[13px]">
            <div className="rounded-lg border border-confirmed/25 bg-confirmed-container/50 p-3 space-y-1">
              <div className="flex items-center gap-1.5 font-semibold text-on-confirmed-container">
                <CheckCircle2 className="w-4 h-4" /> Confirmed
              </div>
              <p className="text-on-surface-secondary text-[12px]">
                Explicitly stated by the client with a verified quote, or approved via a recorded decision.
              </p>
            </div>
            <div className="rounded-lg border border-unclear/25 bg-unclear-container/50 p-3 space-y-1">
              <div className="flex items-center gap-1.5 font-semibold text-on-unclear-container">
                <AlertCircle className="w-4 h-4" /> Unclear
              </div>
              <p className="text-on-surface-secondary text-[12px]">
                Mentioned in the source, but subjective or incomplete (e.g., “fast and modern”).
              </p>
            </div>
            <div className="rounded-lg border border-outline-strong bg-missing-container/70 p-3 space-y-1">
              <div className="flex items-center gap-1.5 font-semibold text-on-missing-container">
                <HelpCircle className="w-4 h-4" /> Missing Decision
              </div>
              <p className="text-on-surface-secondary text-[12px]">
                Nobody has chosen this yet (e.g., payment gateway). <strong>Never treated as a requirement.</strong>
              </p>
            </div>
            <div className="rounded-lg border border-primary/25 bg-primary-container/50 p-3 space-y-1">
              <div className="flex items-center gap-1.5 font-semibold text-on-primary-container">
                <FileText className="w-4 h-4" /> AI Insight
              </div>
              <p className="text-on-surface-secondary text-[12px]">
                Helpful suggestion awaiting human review (e.g., daily order capacity cap).
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
