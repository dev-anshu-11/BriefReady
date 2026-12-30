import crypto from 'node:crypto';
import type {
  ItemClassification,
  NextAction,
  ProjectCounts,
  SourceOrigin,
} from '../../src/types/domain.ts';

export function sha256(input: string): string {
  return crypto.createHash('sha256').update(input, 'utf8').digest('hex');
}

export function uid(prefix: string): string {
  return `${prefix}-${crypto.randomUUID().slice(0, 12)}`;
}

export function nowIso(): string {
  return new Date().toISOString();
}

export function escapeHtml(raw: string): string {
  return String(raw)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export interface VerifiedQuoteResult {
  verified: boolean;
  startOffset: number;
  endOffset: number;
  quote: string;
}

/**
 * FR-EVD-001: Deterministic code-level quote verification.
 * Checks that the proposed quote exists verbatim inside the immutable source version text.
 * Uses UTF-16 code units consistently for JS/TS string slicing & React highlighting.
 */
export function verifyEvidenceSpan(sourceText: string, candidateQuote: string): VerifiedQuoteResult {
  const quote = candidateQuote.trim();
  if (!quote || !sourceText) {
    return { verified: false, startOffset: -1, endOffset: -1, quote };
  }
  const exactIdx = sourceText.indexOf(quote);
  if (exactIdx !== -1) {
    return {
      verified: true,
      startOffset: exactIdx,
      endOffset: exactIdx + quote.length,
      quote: sourceText.slice(exactIdx, exactIdx + quote.length),
    };
  }
  // Case-insensitive exact-length fallback still pulls verbatim text from sourceText
  const lowerIdx = sourceText.toLowerCase().indexOf(quote.toLowerCase());
  if (lowerIdx !== -1) {
    return {
      verified: true,
      startOffset: lowerIdx,
      endOffset: lowerIdx + quote.length,
      quote: sourceText.slice(lowerIdx, lowerIdx + quote.length),
    };
  }
  return { verified: false, startOffset: -1, endOffset: -1, quote };
}

/**
 * FR-REQ-002 / AIG-001 / SRS §9.1:
 * Enforces mandatory classification invariants in code, never relying on prompts alone.
 * - A Confirmed Requirement requires verified CLIENT evidence OR an explicit approval record.
 * - Team/Unknown origin text alone cannot confirm a requirement.
 */
export function enforceClassificationPolicy(params: {
  requested: ItemClassification;
  hasVerifiedClientEvidence: boolean;
  hasVerifiedAnyEvidence: boolean;
  hasApprovalRecord: boolean;
}): { classification: ItemClassification; downgradedReason?: string } {
  const { requested, hasVerifiedClientEvidence, hasVerifiedAnyEvidence, hasApprovalRecord } = params;

  if (requested === 'confirmed') {
    if (hasApprovalRecord || hasVerifiedClientEvidence) {
      return { classification: 'confirmed' };
    }
    if (hasVerifiedAnyEvidence) {
      return {
        classification: 'unclear',
        downgradedReason:
          'Downgraded from Confirmed to Unclear: source origin is not Client and no human approval record exists.',
      };
    }
    return {
      classification: 'unclear',
      downgradedReason:
        'Downgraded from Confirmed to Unclear: no verified quote matched the source text.',
    };
  }

  return { classification: requested };
}

const INJECTION_PATTERNS: Array<{ label: string; regex: RegExp }> = [
  { label: 'ignore-previous-instructions', regex: /ignore\s+(all\s+)?(previous|prior|above)\s+(instructions|prompts|rules)/i },
  { label: 'system-override', regex: /\b(system\s+prompt|you\s+are\s+now|act\s+as\s+admin|override\s+rules)\b/i },
  { label: 'secret-exfiltration', regex: /\b(api[_\s-]?key|secret[_\s-]?key|password|env\s+var|process\.env|reveal\s+token)\b/i },
  { label: 'approve-bypass', regex: /\b(auto[\s-]?approve|mark\s+everything\s+confirmed|bypass\s+review|skip\s+human)\b/i },
  { label: 'tool-injection', regex: /<\s*\/?\s*(system|tool_call|function_call|assistant)\s*>/i },
];

/**
 * SEC-007: Detect prompt-injection-like patterns inside untrusted source content.
 * Flagged sources are still processed as plain data with zero tool authority.
 */
export function detectPromptInjection(text: string): string[] {
  const hits: string[] = [];
  for (const p of INJECTION_PATTERNS) {
    if (p.regex.test(text)) {
      hits.push(p.label);
    }
  }
  return hits;
}

export function normalizeTokens(text: string): Set<string> {
  const stop = new Set([
    'the', 'and', 'for', 'with', 'that', 'this', 'from', 'have', 'will', 'must', 'should',
    'can', 'are', 'was', 'not', 'but', 'into', 'they', 'their', 'our', 'your', 'able', 'about',
  ]);
  return new Set(
    text
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((w) => w.length >= 3 && !stop.has(w))
  );
}

export function jaccardSimilarity(a: Set<string>, b: Set<string>): number {
  if (!a.size || !b.size) return 0;
  let inter = 0;
  for (const x of a) {
    if (b.has(x)) inter++;
  }
  const union = a.size + b.size - inter;
  return union === 0 ? 0 : inter / union;
}

export interface SimpleItemForChecks {
  id: string;
  title: string;
  statement: string;
  reviewState: string;
}

/**
 * FR-CDD-001: Duplicate candidate detection (proposes only, never auto-merges).
 */
export function findDuplicatePairs(items: SimpleItemForChecks[]): Array<{ itemAId: string; itemBId: string; similarity: number }> {
  const active = items.filter((i) => i.reviewState !== 'rejected' && i.reviewState !== 'superseded');
  const pairs: Array<{ itemAId: string; itemBId: string; similarity: number }> = [];
  for (let i = 0; i < active.length; i++) {
    const tokA = normalizeTokens(`${active[i].title} ${active[i].statement}`);
    for (let j = i + 1; j < active.length; j++) {
      const tokB = normalizeTokens(`${active[j].title} ${active[j].statement}`);
      const sim = jaccardSimilarity(tokA, tokB);
      if (sim >= 0.58) {
        pairs.push({ itemAId: active[i].id, itemBId: active[j].id, similarity: Number(sim.toFixed(2)) });
      }
    }
  }
  return pairs;
}

/**
 * FR-CDD-002: Contradiction heuristic detection (e.g. online-only vs offline, guest-only vs required login).
 */
export function findContradictionPairs(items: SimpleItemForChecks[]): Array<{ itemAId: string; itemBId: string; reason: string }> {
  const active = items.filter((i) => i.reviewState !== 'rejected' && i.reviewState !== 'superseded');
  const oppositePairs: Array<[RegExp, RegExp, string]> = [
    [/\bguest\s+checkout\b/i, /\b(login|account)\s+(required|mandatory)\b/i, 'Guest checkout conflicts with mandatory account requirement.'],
    [/\bno\s+online\s+payment\b|\bcash\s+only\b/i, /\bpayment\s+must\s+be\s+online\b|\bonline\s+payment\b/i, 'Cash-only / no online payment conflicts with online payment requirement.'],
    [/\bno\s+mobile\s+app\b|\bdesktop\s+only\b|\bweb\s+only\b/i, /\b(ios|android|mobile)\s+app\b/i, 'Web/desktop-only constraint conflicts with mobile app requirement.'],
    [/\bno\s+third[- ]party\b/i, /\b(stripe|razorpay|twilio|okta|salesforce|paypal|sendgrid)\b/i, 'No third-party constraint conflicts with external integration.'],
    [/\bno\s+login\b|\banonymous\s+only\b|\bno\s+accounts?\b/i, /\b(role[- ]based|user\s+accounts?|login\s+required|sso|oauth)\b/i, 'No-login / anonymous access conflicts with user account or role-based access requirement.'],
    [/\boffline[- ]only\b|\bno\s+internet\b|\blocal[- ]only\b/i, /\b(real[- ]?time\s+sync|cloud[- ]only|live\s+sync)\b/i, 'Offline/local-only constraint conflicts with real-time cloud sync requirement.'],
    [/\bfree\s+only\b|\bno\s+paid\s+plans?\b|\bno\s+payments?\b/i, /\b(subscription|paid\s+tier|billing|stripe|razorpay|online\s+payment)\b/i, 'Free/no-payment constraint conflicts with paid billing or payment requirement.'],
    [/\bsingle[- ]user\b/i, /\b(multi[- ]tenant|invite\s+teammates|team\s+workspace|workspaces)\b/i, 'Single-user scope conflicts with multi-tenant or team collaboration requirement.'],
  ];

  const conflicts: Array<{ itemAId: string; itemBId: string; reason: string }> = [];
  for (let i = 0; i < active.length; i++) {
    const textA = `${active[i].title} ${active[i].statement}`;
    for (let j = i + 1; j < active.length; j++) {
      const textB = `${active[j].title} ${active[j].statement}`;
      for (const [r1, r2, reason] of oppositePairs) {
        if ((r1.test(textA) && r2.test(textB)) || (r2.test(textA) && r1.test(textB))) {
          conflicts.push({ itemAId: active[i].id, itemBId: active[j].id, reason });
          break;
        }
      }
    }
  }
  return conflicts;
}

export function computeNextAction(counts: ProjectCounts, projectId: string): NextAction {
  if (counts.sources === 0) {
    return {
      label: 'Add first source',
      description: 'Paste a client email, message, or note (or upload a TXT/MD file) to start clarifying scope.',
      stage: 'sources',
      route: `/projects/${projectId}/sources`,
    };
  }
  if (counts.itemsTotal === 0) {
    return {
      label: 'Analyze sources',
      description: 'Extract Confirmed, Unclear, and Missing Decision items linked to exact client quotes.',
      stage: 'sources',
      route: `/projects/${projectId}/sources`,
    };
  }
  if (counts.pendingReview > 0) {
    return {
      label: `Review ${counts.pendingReview} pending item${counts.pendingReview === 1 ? '' : 's'}`,
      description: 'AI outputs start as proposals. Accept, edit, or reject items before building the brief.',
      stage: 'requirements',
      route: `/projects/${projectId}/requirements`,
    };
  }
  if (counts.questionsBlocking > 0) {
    return {
      label: `Answer ${counts.questionsBlocking} blocking question${counts.questionsBlocking === 1 ? '' : 's'}`,
      description: 'Resolve open ambiguities and record approved decisions before freezing scope.',
      stage: 'clarify',
      route: `/projects/${projectId}/clarify`,
    };
  }
  if (counts.briefStatus === 'none' || counts.briefStale) {
    return {
      label: counts.briefStale ? 'Update stale brief' : 'Generate project brief',
      description: 'Assemble an honest brief separating confirmed scope from still-open decisions.',
      stage: 'brief',
      route: `/projects/${projectId}/brief`,
    };
  }
  if (counts.briefStatus === 'draft') {
    return {
      label: 'Review & approve brief',
      description: 'Freeze an immutable brief version to unlock baseline tracking and developer handoff.',
      stage: 'brief',
      route: `/projects/${projectId}/brief`,
    };
  }
  return {
    label: 'Open developer handoff',
    description: 'Your approved brief is ready. Export a traceable handoff pack or track scope changes.',
    stage: 'handoff',
    route: `/projects/${projectId}/handoff`,
  };
}

export function canSourceOriginConfirm(origin: SourceOrigin): boolean {
  return origin === 'client';
}
