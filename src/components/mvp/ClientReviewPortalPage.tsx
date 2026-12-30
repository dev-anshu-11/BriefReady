import { useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  CheckSquare,
  HelpCircle,
  Lock,
  MessageSquare,
  Send,
} from 'lucide-react';
import { briefApi } from '../../services/briefApi';
import briefReadyLogo from '../../assets/images/Untitled design.svg';

type SharedPayload = Awaited<ReturnType<typeof briefApi.getSharedReview>>;

export function ClientReviewPortalPage({ token }: { token: string }) {
  const [data, setData] = useState<SharedPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [comment, setComment] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await briefApi.getSharedReview(token);
      setData(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'This review link is no longer available.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [token]);

  const handleComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !comment.trim()) {
      setError('Enter your email and feedback message.');
      return;
    }
    setSubmitting(true);
    setError(null);
    setNotice(null);
    try {
      const res = await briefApi.submitReviewComment(token, { name: name.trim() || email.trim(), email: email.trim(), comment: comment.trim() });
      setComment('');
      setNotice(res.message);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send feedback.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleApprove = async () => {
    if (!name.trim() || !email.trim()) {
      setError('Enter your full name and email address above to record your approval.');
      return;
    }
    setSubmitting(true);
    setError(null);
    setNotice(null);
    try {
      await briefApi.approveSharedReview(token, { name: name.trim(), email: email.trim() });
      await load();
      setNotice('Thank you! Your approval has been recorded against this exact brief version.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not record approval.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background text-on-surface flex items-center justify-center p-6">
        <p className="text-[14px] text-on-surface-secondary">Loading shared project brief...</p>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="min-h-screen bg-background text-on-surface flex items-center justify-center p-6">
        <div className="max-w-md w-full rounded-xl border border-outline bg-surface p-6 text-center space-y-3">
          <Lock className="w-8 h-8 text-on-surface-muted mx-auto" />
          <h1 className="font-headline text-[18px] font-bold text-on-surface">Review Link Unavailable</h1>
          <p className="text-[14px] text-on-surface-secondary">{error || 'This link is invalid, expired, or revoked.'}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-on-surface flex flex-col">
      {data.isDemo && (
        <div className="bg-unclear-container border-b border-unclear/30 px-4 py-2 text-center text-[12px] font-medium text-on-unclear-container">
          DEMO DATA — Fictional sample brief for evaluation.
        </div>
      )}
      <header className="h-14 border-b border-outline bg-surface px-4 sm:px-8 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <img src={briefReadyLogo} alt="BriefReady logo" className="h-8 w-8 rounded-lg object-contain bg-surface border border-outline" />
          <span className="font-headline text-[15px] font-bold">BriefReady</span>
          <span className="text-[12px] text-on-surface-muted">· Client Review</span>
        </div>
        <span className="text-[12px] text-on-surface-secondary">
          Version v{data.brief.versionNumber} · Expires {new Date(data.expiresAt).toLocaleDateString()}
        </span>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-8 py-8 space-y-6">
        <section className="rounded-xl border border-outline bg-surface p-6 space-y-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h1 className="font-headline text-[24px] font-bold text-on-surface">{data.projectName}</h1>
            {data.approvedAt && (
              <span className="inline-flex items-center gap-1.5 rounded-md bg-confirmed-container px-3 py-1 text-[12px] font-semibold text-on-confirmed-container">
                <CheckCircle2 className="w-4 h-4" /> Approved by {data.reviewerEmail}
              </span>
            )}
          </div>
          <p className="text-[14px] text-on-surface-secondary">{data.brief.sections.overview}</p>
          <p className="text-[12px] text-on-surface-muted font-mono">
            Read-only snapshot · Hash: {data.brief.contentHash?.slice(0, 12)} · Internal notes and raw files are never shared here.
          </p>
        </section>

        {/* Confirmed Scope */}
        <section className="rounded-xl border border-confirmed/30 bg-surface p-5 space-y-3">
          <h2 className="font-headline text-[16px] font-semibold text-on-confirmed-container flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            Agreed Scope ({data.brief.snapshot.confirmedItems.length})
          </h2>
          <ul className="space-y-2">
            {data.brief.snapshot.confirmedItems.map((i) => (
              <li key={i.code} className="rounded-lg border border-outline bg-surface-subtle p-3 text-[14px]">
                <div className="font-semibold text-on-surface">{i.title}</div>
                <p className="text-on-surface-secondary text-[13px] mt-0.5">{i.statement}</p>
              </li>
            ))}
          </ul>
        </section>

        {/* Still Open */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <section className="rounded-xl border border-outline bg-surface p-5 space-y-2">
            <h2 className="font-headline text-[15px] font-semibold text-on-unclear-container flex items-center gap-2">
              <AlertCircle className="w-4 h-4" />
              Needs Clarification ({data.brief.snapshot.unclearItems.length})
            </h2>
            {data.brief.snapshot.unclearItems.length === 0 ? (
              <p className="text-[13px] text-on-surface-muted">Nothing unclear.</p>
            ) : (
              <ul className="space-y-1.5 text-[13px] text-on-surface-secondary">
                {data.brief.snapshot.unclearItems.map((i) => (
                  <li key={i.code}>• <strong className="text-on-surface">{i.title}:</strong> {i.statement}</li>
                ))}
              </ul>
            )}
          </section>

          <section className="rounded-xl border border-outline bg-surface p-5 space-y-2">
            <h2 className="font-headline text-[15px] font-semibold text-on-missing-container flex items-center gap-2">
              <HelpCircle className="w-4 h-4" />
              Open Decisions ({data.brief.snapshot.missingDecisions.length})
            </h2>
            {data.brief.snapshot.missingDecisions.length === 0 ? (
              <p className="text-[13px] text-on-surface-muted">No open decisions.</p>
            ) : (
              <ul className="space-y-1.5 text-[13px] text-on-surface-secondary">
                {data.brief.snapshot.missingDecisions.map((i) => (
                  <li key={i.code}>• <strong className="text-on-surface">{i.title}</strong></li>
                ))}
              </ul>
            )}
          </section>
        </div>

        {/* Client Feedback & Approval */}
        <section className="rounded-xl border border-outline bg-surface p-6 space-y-4">
          <h2 className="font-headline text-[16px] font-semibold text-on-surface flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-primary" />
            Send Feedback or Approve This Version
          </h2>

          {error && (
            <div role="alert" className="rounded-lg border border-destructive/30 bg-destructive-container px-4 py-2.5 text-[13px] text-on-destructive-container">
              {error}
            </div>
          )}
          {notice && (
            <div role="status" className="rounded-lg border border-confirmed/30 bg-confirmed-container px-4 py-2.5 text-[13px] text-on-confirmed-container">
              {notice}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block space-y-1">
              <span className="text-[12px] font-medium text-on-surface">Your name</span>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Jane Doe"
                className="w-full h-10 rounded-lg border border-outline bg-background px-3 text-[14px] text-on-surface"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-[12px] font-medium text-on-surface">Your email</span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="jane@company.com"
                className="w-full h-10 rounded-lg border border-outline bg-background px-3 text-[14px] text-on-surface"
              />
            </label>
          </div>

          <form onSubmit={handleComment} className="space-y-3">
            <label className="block space-y-1">
              <span className="text-[12px] font-medium text-on-surface">Comments or requested changes (optional)</span>
              <textarea
                rows={3}
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Any detail that looks missing or needs adjusting?"
                className="w-full rounded-lg border border-outline bg-background p-3 text-[14px] text-on-surface"
              />
            </label>
            <div className="flex flex-wrap items-center gap-3">
              <button
                type="submit"
                disabled={submitting}
                className="min-h-[42px] inline-flex items-center gap-1.5 rounded-lg border border-outline-strong bg-surface px-4 py-2 text-[14px] font-medium text-on-surface hover:bg-surface-subtle disabled:opacity-60"
              >
                <Send className="w-4 h-4" /> Send Feedback
              </button>
              <button
                type="button"
                disabled={submitting || Boolean(data.approvedAt)}
                onClick={handleApprove}
                className="min-h-[42px] inline-flex items-center gap-1.5 rounded-lg bg-confirmed px-5 py-2 text-[14px] font-semibold text-white hover:opacity-95 disabled:opacity-50"
              >
                <CheckCircle2 className="w-4 h-4" />
                {data.approvedAt ? 'Already Approved' : `Approve Brief v${data.brief.versionNumber}`}
              </button>
            </div>
          </form>
        </section>
      </main>
    </div>
  );
}
