import { useRef, useState } from 'react';
import {
  AlertTriangle,
  FileText,
  Loader2,
  ShieldAlert,
  Sparkles,
  Upload,
} from 'lucide-react';
import type { ProjectDetailBundle, SourceOrigin } from '../../types/domain';
import { briefApi } from '../../services/briefApi';
import { EmptyStateCard, ModuleGuidance, type ProjectTab } from './ui';

export function SourcesView({
  bundle,
  aiMode,
  onRefresh,
  onNavigate,
  onToast,
}: {
  bundle: ProjectDetailBundle;
  aiMode: string;
  onRefresh: () => Promise<void>;
  onNavigate: (tab: ProjectTab) => void;
  onToast: (msg: string, tone?: 'confirmed' | 'unclear' | 'destructive' | 'primary') => void;
}) {
  const [title, setTitle] = useState('');
  const [origin, setOrigin] = useState<SourceOrigin>('client');
  const [author, setAuthor] = useState('');
  const [content, setContent] = useState('');
  const [saving, setSaving] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [analysisBanner, setAnalysisBanner] = useState<{
    notice: string;
    itemsCreated: number;
    questionsCreated: number;
    injectionWarnings: string[];
  } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);
    if (!/\.(txt|md)$/i.test(file.name)) {
      setError('Only .txt and .md files are supported in this release. Paste other text directly.');
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      setError('File exceeds the 10 MB upload limit.');
      return;
    }
    const text = await file.text();
    setTitle(file.name.replace(/\.(txt|md)$/i, ''));
    setContent(text.slice(0, 50000));
    if (fileRef.current) fileRef.current.value = '';
    onToast(`Loaded ${file.name} into preview. Confirm the origin and click Save Source.`, 'primary');
  };

  const handleSaveSource = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!content.trim()) {
      setError('Paste client text or upload a .txt/.md file before saving.');
      return;
    }
    setSaving(true);
    try {
      const res = await briefApi.addSource(bundle.project.id, {
        title: title.trim() || 'Client Message',
        content,
        origin,
        author: author.trim(),
        type: 'paste',
      });
      setTitle('');
      setContent('');
      setAuthor('');
      await onRefresh();
      if (res.duplicateWarning) {
        onToast('Source saved (duplicate content warning: identical text already exists in this project).', 'unclear');
      } else if (res.injectionWarnings?.length) {
        onToast('Source saved safely. Untrusted instruction-like phrases were flagged and will be ignored by AI.', 'unclear');
      } else {
        onToast('Immutable source version saved.', 'confirmed');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save source.');
    } finally {
      setSaving(false);
    }
  };

  const handleAnalyze = async () => {
    setError(null);
    setAnalysisBanner(null);
    setAnalyzing(true);
    try {
      const res = await briefApi.analyze(bundle.project.id);
      setAnalysisBanner({
        notice: res.honestNotice,
        itemsCreated: res.itemsCreated,
        questionsCreated: res.questionsCreated,
        injectionWarnings: res.injectionWarnings ?? [],
      });
      await onRefresh();
      onToast(
        `Analysis complete: ${res.itemsCreated} new pending item(s), ${res.questionsCreated} new question(s).`,
        'confirmed'
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Analysis did not finish. Your sources are safely saved.');
    } finally {
      setAnalyzing(false);
    }
  };

  return (
    <div className="space-y-5">
      <ModuleGuidance
        title="1. Sources (Client Intake)"
        what="Captures emails, messages, meeting notes, and .txt/.md files exactly as written."
        why="Every confirmed requirement must link back to a verified quote from an immutable source version."
        next={
          bundle.sources.length === 0
            ? 'Paste a client message below and save it.'
            : 'Click "Analyze sources" to extract pending requirements, or continue to Requirements.'
        }
        primaryAction={
          bundle.sources.length > 0 ? (
            <>
              <button
                type="button"
                onClick={handleAnalyze}
                disabled={analyzing}
                className="min-h-[42px] inline-flex items-center gap-2 rounded-lg bg-primary px-4 py-2 text-[14px] font-medium text-on-primary hover:bg-primary-hover disabled:opacity-60"
              >
                {analyzing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                <span>{analyzing ? 'Analyzing...' : 'Analyze sources'}</span>
              </button>
              {bundle.items.length > 0 && (
                <button
                  type="button"
                  onClick={() => onNavigate('requirements')}
                  className="min-h-[42px] inline-flex items-center gap-2 rounded-lg border border-outline-strong bg-surface px-4 py-2 text-[14px] font-medium text-on-surface hover:bg-surface-subtle"
                >
                  Review Requirements →
                </button>
              )}
            </>
          ) : undefined
        }
      />

      {analysisBanner && (
        <div
          role="status"
          className="rounded-xl border border-primary/30 bg-primary-container/60 p-4 text-[13px] text-on-surface space-y-1.5"
        >
          <div className="font-semibold flex flex-wrap items-center gap-2">
            <span>{analysisBanner.notice}</span>
          </div>
          <p className="text-on-surface-secondary">
            Added <strong>{analysisBanner.itemsCreated}</strong> new pending item(s) and{' '}
            <strong>{analysisBanner.questionsCreated}</strong> new question(s). Existing accepted, edited, or rejected work was untouched.
          </p>
          {analysisBanner.injectionWarnings.length > 0 && (
            <p className="text-on-unclear-container flex items-center gap-1.5 font-medium">
              <ShieldAlert className="w-4 h-4 shrink-0" />
              Flagged untrusted instruction-like content (treated strictly as data): {analysisBanner.injectionWarnings.join(', ')}
            </p>
          )}
          <div className="pt-1">
            <button
              type="button"
              onClick={() => onNavigate('requirements')}
              className="text-[13px] font-semibold text-primary hover:underline"
            >
              Open Requirements Review →
            </button>
          </div>
        </div>
      )}

      {error && (
        <div role="alert" className="rounded-lg border border-destructive/30 bg-destructive-container px-4 py-3 text-[13px] text-on-destructive-container">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-start">
        {/* Add Source Form */}
        <form onSubmit={handleSaveSource} className="rounded-xl border border-outline bg-surface p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-headline text-[16px] font-semibold text-on-surface">
              Add a new source
            </h2>
            <div>
              <input
                ref={fileRef}
                type="file"
                accept=".txt,.md"
                onChange={handleFileUpload}
                className="hidden"
                id="source-file-upload"
              />
              <label
                htmlFor="source-file-upload"
                className="cursor-pointer inline-flex items-center gap-1.5 rounded-lg border border-outline-strong bg-surface-subtle px-3 py-1.5 text-[12px] font-medium text-on-surface hover:bg-surface"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>Upload .txt / .md</span>
              </label>
            </div>
          </div>

          <label className="block space-y-1">
            <span className="text-[13px] font-medium text-on-surface">Source title</span>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g., Follow-up email about payments"
              className="w-full h-10 rounded-lg border border-outline bg-background px-3 text-[14px] text-on-surface"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-[13px] font-medium text-on-surface">Origin (Who wrote this?)</span>
              <select
                value={origin}
                onChange={(e) => setOrigin(e.target.value as SourceOrigin)}
                className="w-full h-10 rounded-lg border border-outline bg-background px-3 text-[14px] text-on-surface"
              >
                <option value="client">Client (Can confirm requirements)</option>
                <option value="team">Team (Cannot confirm alone)</option>
                <option value="unknown">Unknown (Cannot confirm alone)</option>
              </select>
            </label>
            <label className="block space-y-1">
              <span className="text-[13px] font-medium text-on-surface">Author (optional)</span>
              <input
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                placeholder="e.g., Sarah (Client)"
                className="w-full h-10 rounded-lg border border-outline bg-background px-3 text-[14px] text-on-surface"
              />
            </label>
          </div>

          <label className="block space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-medium text-on-surface">Original text (preserved verbatim)</span>
              <span className="text-[11px] text-on-surface-muted tabular-nums">{content.length} / 50,000</span>
            </div>
            <textarea
              rows={7}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Paste the client's exact email, WhatsApp message, or meeting notes here..."
              className="w-full rounded-lg border border-outline bg-background p-3 text-[14px] text-on-surface leading-relaxed"
            />
          </label>

          <p className="text-[12px] text-on-surface-secondary">
            Security note: source text is treated strictly as untrusted data and can never override AI rules or approve scope.
            Current analysis engine: <strong>{aiMode === 'live_gemini' ? 'Live Gemini' : 'Deterministic Local Rule-Based (no API key required)'}</strong>.
          </p>

          <button
            type="submit"
            disabled={saving}
            className="w-full sm:w-auto min-h-[42px] rounded-lg bg-primary px-5 py-2 text-[14px] font-semibold text-on-primary hover:bg-primary-hover disabled:opacity-60"
          >
            {saving ? 'Saving...' : 'Save source version'}
          </button>
        </form>

        {/* Saved Sources List */}
        <div className="space-y-3">
          <h2 className="font-headline text-[16px] font-semibold text-on-surface">
            Saved Sources ({bundle.sources.length})
          </h2>
          {bundle.sources.length === 0 ? (
            <EmptyStateCard
              title="No sources yet"
              description="Paste a client email or note on the left. BriefReady keeps every version intact so quotes remain verifiable."
            />
          ) : (
            bundle.sources.map((src) => (
              <article key={src.id} className="rounded-xl border border-outline bg-surface p-4 space-y-2">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <FileText className="w-4 h-4 text-primary shrink-0" />
                    <h3 className="text-[14px] font-semibold text-on-surface truncate">{src.title}</h3>
                  </div>
                  <div className="flex items-center gap-1.5 text-[11px]">
                    <span
                      className={`rounded-md px-2 py-0.5 font-medium border ${
                        src.origin === 'client'
                          ? 'bg-confirmed-container text-on-confirmed-container border-confirmed/20'
                          : 'bg-missing-container text-on-missing-container border-outline-strong'
                      }`}
                    >
                      Origin: {src.origin}
                    </span>
                    <span className="rounded-md bg-surface-subtle border border-outline px-2 py-0.5 font-mono text-on-surface-secondary">
                      v{src.versionNumber}
                    </span>
                  </div>
                </div>
                <p className="text-[13px] text-on-surface-secondary whitespace-pre-wrap bg-surface-subtle rounded-lg p-3 border border-outline leading-relaxed">
                  {src.content}
                </p>
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-on-surface-muted font-mono">
                  <span>Hash: {src.contentHash.slice(0, 12)} · {src.author || 'No author'}</span>
                  {src.duplicateWarning && (
                    <span className="inline-flex items-center gap-1 text-on-unclear-container font-sans font-medium">
                      <AlertTriangle className="w-3.5 h-3.5" /> Duplicate content
                    </span>
                  )}
                </div>
              </article>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
