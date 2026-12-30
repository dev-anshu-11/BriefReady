import { getDb } from './db.ts';
import { DEMO_ORG_ID, DEMO_USER_ID, hashPassword, writeAuditEvent } from './auth.ts';
import { nowIso, sha256, verifyEvidenceSpan } from './domain/policy.ts';

export const DEMO_PROJECT_ID = 'proj-demo-crumb-co';
export const DEMO_SOURCE_ID = 'src-demo-crumb-email';
export const DEMO_SOURCE_VER_ID = 'srcv-demo-crumb-email-v1';

/**
 * Exact fictional demo scenario from Instructions/SRS.md §14.5
 */
export const CRUMB_CO_SOURCE_TEXT =
  'Hi, we run Crumb & Co bakery. Customers should be able to order cakes online and pick them up from our shop. ' +
  'Payment must be online. The site should be fast and look modern. Customers should get a confirmation. ' +
  'We want it live before the festive season.';

export function ensureDemoWorkspace(): void {
  const db = getDb();
  const existingOrg = db.prepare('SELECT id FROM organizations WHERE id = ?').get(DEMO_ORG_ID);
  if (!existingOrg) {
    db.prepare(`
      INSERT INTO organizations (id, name, is_demo, created_at)
      VALUES (?, ?, 1, ?)
    `).run(DEMO_ORG_ID, 'Demo Sandbox Workspace (Fictional Data)', nowIso());
  }

  const existingUser = db.prepare('SELECT id FROM users WHERE id = ?').get(DEMO_USER_ID);
  if (!existingUser) {
    // Non-interactive demo account password (sessions are issued via /api/demo/session)
    db.prepare(`
      INSERT INTO users (id, email, name, password_hash, organization_id, role, is_demo, created_at)
      VALUES (?, ?, ?, ?, ?, ?, 1, ?)
    `).run(
      DEMO_USER_ID,
      'demo@briefready.local',
      'Demo Evaluator',
      hashPassword('demo-disabled-direct-login-' + Date.now()),
      DEMO_ORG_ID,
      'lead',
      nowIso()
    );
  }

  const existingProj = db.prepare('SELECT id FROM projects WHERE id = ?').get(DEMO_PROJECT_ID);
  if (!existingProj) {
    seedDemoProjectData();
  }
}

export function resetDemoWorkspace(): void {
  const db = getDb();
  // Delete only demo org projects & demo org memory (never touch real workspaces)
  db.prepare('DELETE FROM projects WHERE organization_id = ?').run(DEMO_ORG_ID);
  db.prepare('DELETE FROM memory_items WHERE organization_id = ?').run(DEMO_ORG_ID);
  db.prepare('DELETE FROM audit_events WHERE organization_id = ?').run(DEMO_ORG_ID);
  ensureDemoWorkspace();
  seedDemoProjectData();
}

function seedDemoProjectData(): void {
  const db = getDb();
  const exists = db.prepare('SELECT id FROM projects WHERE id = ?').get(DEMO_PROJECT_ID);
  if (exists) return;

  const ts = nowIso();
  const sourceHash = sha256(CRUMB_CO_SOURCE_TEXT);

  db.prepare(`
    INSERT INTO projects (
      id, organization_id, name, client_name, domain_profiles_json,
      custom_category_note, description, language, archived, is_demo,
      created_at, created_by, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, 'en', 0, 1, ?, ?, ?)
  `).run(
    DEMO_PROJECT_ID,
    DEMO_ORG_ID,
    'Crumb & Co Bakery Ordering',
    'Crumb & Co Bakery (Fictional)',
    JSON.stringify(['E-commerce Systems', 'Web Applications']),
    '',
    'Online cake ordering with in-store pickup and online payment. Fictional sample project for evaluating BriefReady.',
    ts,
    'Demo Evaluator',
    ts
  );

  db.prepare(`
    INSERT INTO sources (
      id, organization_id, project_id, title, origin, type, author,
      source_date, latest_version_id, processing_state, duplicate_warning,
      created_at, created_by
    ) VALUES (?, ?, ?, ?, 'client', 'paste', ?, ?, ?, 'ready', 0, ?, ?)
  `).run(
    DEMO_SOURCE_ID,
    DEMO_ORG_ID,
    DEMO_PROJECT_ID,
    'Initial Client Email — Cake Ordering Request',
    'Bakery Owner (Fictional)',
    '2026-12-28',
    DEMO_SOURCE_VER_ID,
    ts,
    'Demo Evaluator'
  );

  db.prepare(`
    INSERT INTO source_versions (
      id, organization_id, project_id, source_id, version_number,
      content, content_hash, origin, author, created_at, created_by
    ) VALUES (?, ?, ?, ?, 1, ?, ?, 'client', ?, ?, ?)
  `).run(
    DEMO_SOURCE_VER_ID,
    DEMO_ORG_ID,
    DEMO_PROJECT_ID,
    DEMO_SOURCE_ID,
    CRUMB_CO_SOURCE_TEXT,
    sourceHash,
    'Bakery Owner (Fictional)',
    ts,
    'Demo Evaluator'
  );

  const seedItems: Array<{
    id: string;
    code: string;
    title: string;
    statement: string;
    type: string;
    classification: 'confirmed' | 'unclear' | 'missing_decision' | 'ai_insight';
    reviewState: 'pending' | 'accepted';
    reason: string;
    quote?: string;
  }> = [
    {
      id: 'item-demo-1',
      code: 'REQ-01',
      title: 'Online cake ordering for shop pickup',
      statement: 'Customers can browse and order cakes online and pick them up from the Crumb & Co shop.',
      type: 'functional',
      classification: 'confirmed',
      reviewState: 'accepted',
      reason: 'Explicitly requested by the client in the initial email.',
      quote: 'Customers should be able to order cakes online and pick them up from our shop.',
    },
    {
      id: 'item-demo-2',
      code: 'REQ-02',
      title: 'Online payment required for orders',
      statement: 'Orders must be paid online during checkout.',
      type: 'functional',
      classification: 'confirmed',
      reviewState: 'accepted',
      reason: 'Explicitly mandated by the client in the initial email.',
      quote: 'Payment must be online.',
    },
    {
      id: 'item-demo-3',
      code: 'REQ-03',
      title: '"Fast and modern" site quality',
      statement: 'Performance targets and visual design style are described only subjectively as "fast and modern".',
      type: 'non_functional',
      classification: 'unclear',
      reviewState: 'pending',
      reason: 'Needs measurable load-time targets, mobile priorities, and brand/design references.',
      quote: 'The site should be fast and look modern.',
    },
    {
      id: 'item-demo-4',
      code: 'REQ-04',
      title: 'Order confirmation channel and content',
      statement: 'Customers receive a confirmation, but email/SMS/WhatsApp channel and pickup details are unspecified.',
      type: 'integration',
      classification: 'unclear',
      reviewState: 'pending',
      reason: 'Channel affects third-party integration costs and message template approval.',
      quote: 'Customers should get a confirmation.',
    },
    {
      id: 'item-demo-5',
      code: 'REQ-05',
      title: 'Launch date ("before the festive season")',
      statement: 'Target launch window is vague and lacks a concrete calendar date or holiday name.',
      type: 'constraint',
      classification: 'unclear',
      reviewState: 'pending',
      reason: 'Schedule feasibility depends on the exact target date and content readiness.',
      quote: 'We want it live before the festive season.',
    },
    {
      id: 'item-demo-6',
      code: 'DEC-01',
      title: 'Payment provider selection',
      statement: 'No payment gateway (e.g., Stripe, Razorpay, PayPal) has been selected yet.',
      type: 'integration',
      classification: 'missing_decision',
      reviewState: 'pending',
      reason: 'Domain checklist (E-commerce): online payment requires choosing a supported provider and merchant account.',
    },
    {
      id: 'item-demo-7',
      code: 'DEC-02',
      title: 'Cancellation and refund policy',
      statement: 'Rules for cancelling custom cake orders, cutoff times, and partial/full refunds are not specified.',
      type: 'business_rule',
      classification: 'missing_decision',
      reviewState: 'pending',
      reason: 'Domain checklist (E-commerce): perishable made-to-order goods require explicit refund rules.',
    },
    {
      id: 'item-demo-8',
      code: 'DEC-03',
      title: 'Guest checkout vs. customer accounts',
      statement: 'Whether buyers must create an account or can check out as guests has not been decided.',
      type: 'functional',
      classification: 'missing_decision',
      reviewState: 'pending',
      reason: 'Domain checklist (E-commerce): affects authentication scope, repeat-order UX, and privacy compliance.',
    },
    {
      id: 'item-demo-9',
      code: 'INS-01',
      title: 'Daily order capacity limit',
      statement: 'Consider adding a configurable daily cake cap or lead-time cutoff so the bakery is not overbooked during peak dates.',
      type: 'business_rule',
      classification: 'ai_insight',
      reviewState: 'pending',
      reason: 'Practical operational safeguard for local bakeries accepting festive pre-orders.',
    },
  ];

  const insertItem = db.prepare(`
    INSERT INTO items (
      id, organization_id, project_id, code, title, statement, type,
      classification, review_state, reason, origin, analysis_mode,
      conflict_with_json, created_at, created_by, updated_at, updated_by
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'demo_seed', 'precomputed_demo', '[]', ?, 'AI Service (Precomputed Demo)', ?, ?)
  `);

  const insertSpan = db.prepare(`
    INSERT INTO evidence_spans (
      id, organization_id, project_id, item_id, source_version_id,
      source_title, source_origin, start_offset, end_offset, quote, verified
    ) VALUES (?, ?, ?, ?, ?, ?, 'client', ?, ?, ?, ?)
  `);

  for (const item of seedItems) {
    insertItem.run(
      item.id,
      DEMO_ORG_ID,
      DEMO_PROJECT_ID,
      item.code,
      item.title,
      item.statement,
      item.type,
      item.classification,
      item.reviewState,
      item.reason,
      ts,
      ts,
      'Demo Evaluator'
    );
    if (item.quote) {
      const check = verifyEvidenceSpan(CRUMB_CO_SOURCE_TEXT, item.quote);
      if (check.verified) {
        insertSpan.run(
          `evd-${item.id}`,
          DEMO_ORG_ID,
          DEMO_PROJECT_ID,
          item.id,
          DEMO_SOURCE_VER_ID,
          'Initial Client Email — Cake Ordering Request',
          check.startOffset,
          check.endOffset,
          check.quote,
          1
        );
      }
    }
  }

  const seedQuestions = [
    {
      id: 'q-demo-1',
      code: 'CLQ-01',
      itemId: 'item-demo-6',
      itemCode: 'DEC-01',
      question: 'Which payment provider should we integrate for online cake payments?',
      whyItMatters: 'Determines gateway setup, transaction fees, supported payment methods, and merchant KYC timing.',
      options: ['Stripe', 'Razorpay', 'PayPal', 'Client has another preference'],
      priority: 'blocking',
    },
    {
      id: 'q-demo-2',
      code: 'CLQ-02',
      itemId: 'item-demo-5',
      itemCode: 'REQ-05',
      question: 'What exact calendar date do you need the site live before?',
      whyItMatters: '"Before the festive season" could mean Diwali, Christmas, or New Year — changing the delivery schedule significantly.',
      options: ['Specific date (please share)', 'Soft launch 2 weeks prior', 'Flexible window'],
      priority: 'blocking',
    },
    {
      id: 'q-demo-3',
      code: 'CLQ-03',
      itemId: 'item-demo-7',
      itemCode: 'DEC-02',
      question: 'What is your cancellation and refund policy for online cake orders?',
      whyItMatters: 'Fresh baked goods need a clear cutoff time (e.g., 48 hours before pickup) to prevent disputes.',
      options: ['Full refund up to 48 hrs prior', 'Store credit only', 'No cancellations after baking starts'],
      priority: 'blocking',
    },
    {
      id: 'q-demo-4',
      code: 'CLQ-04',
      itemId: 'item-demo-4',
      itemCode: 'REQ-04',
      question: 'How should customers receive order confirmations, and what details must be included?',
      whyItMatters: 'SMS/WhatsApp require paid messaging templates, whereas email confirmation is included with basic SMTP.',
      options: ['Email only', 'Email + SMS', 'Email + WhatsApp'],
      priority: 'important',
    },
    {
      id: 'q-demo-5',
      code: 'CLQ-05',
      itemId: 'item-demo-8',
      itemCode: 'DEC-03',
      question: 'Can customers check out as guests, or must they create an account?',
      whyItMatters: 'Guest checkout reduces friction and build effort; accounts enable order history and faster re-ordering.',
      options: ['Guest checkout only (MVP)', 'Optional account creation', 'Accounts required'],
      priority: 'important',
    },
    {
      id: 'q-demo-6',
      code: 'CLQ-06',
      itemId: 'item-demo-3',
      itemCode: 'REQ-03',
      question: 'Could you share 2–3 websites whose look and speed feel right for Crumb & Co?',
      whyItMatters: 'Translates "fast and modern" into shared visual expectations and measurable mobile performance goals.',
      options: ['Minimal editorial bakery', 'Vibrant photo-forward menu', 'Will send reference links'],
      priority: 'optional',
    },
  ];

  const insertQ = db.prepare(`
    INSERT INTO questions (
      id, organization_id, project_id, code, item_id, item_code,
      question, why_it_matters, suggested_options_json, priority, status,
      created_at, created_by
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'ready', ?, 'AI Service (Precomputed Demo)')
  `);

  for (const q of seedQuestions) {
    insertQ.run(
      q.id,
      DEMO_ORG_ID,
      DEMO_PROJECT_ID,
      q.code,
      q.itemId,
      q.itemCode,
      q.question,
      q.whyItMatters,
      JSON.stringify(q.options),
      q.priority,
      ts
    );
  }

  db.prepare(`
    INSERT INTO assumptions (
      id, organization_id, project_id, code, statement, owner, impact, status, linked_item_ids_json, created_at, created_by
    ) VALUES (?, ?, ?, 'ASM-01', ?, 'Crumb & Co Owner', 'If delivery is needed later, checkout and zone pricing scope will expand.', 'unvalidated', '["item-demo-1"]', ?, 'Demo Evaluator')
  `).run(
    'asm-demo-1',
    DEMO_ORG_ID,
    DEMO_PROJECT_ID,
    'MVP orders are strictly for in-store pickup; local courier delivery is not part of Phase 1.',
    ts
  );

  db.prepare(`
    INSERT INTO exclusions (
      id, organization_id, project_id, code, statement, rationale, status, approved_by, created_at, created_by
    ) VALUES (?, ?, ?, 'EXC-01', ?, 'Client email explicitly specifies shop pickup only.', 'approved', 'Demo Evaluator', ?, 'Demo Evaluator')
  `).run(
    'exc-demo-1',
    DEMO_ORG_ID,
    DEMO_PROJECT_ID,
    'Home delivery dispatch & live courier tracking.',
    ts
  );

  db.prepare(`
    INSERT INTO analysis_runs (
      id, organization_id, project_id, mode, model, prompt_version,
      source_version_ids_json, items_created, questions_created,
      injection_warnings_json, outcome, created_at
    ) VALUES (?, ?, ?, 'precomputed_demo', 'srs-14.5-fixture', 'v1.0', ?, 9, 6, '[]', 'success', ?)
  `).run(
    'run-demo-1',
    DEMO_ORG_ID,
    DEMO_PROJECT_ID,
    JSON.stringify([DEMO_SOURCE_VER_ID]),
    ts
  );

  db.prepare(`
    INSERT INTO memory_items (
      id, organization_id, project_id, scope, title, content, category, status,
      origin_label, approved_by, redaction_checked, created_at, created_by
    ) VALUES (?, ?, NULL, 'organization', ?, ?, 'standard', 'approved', 'Demo Sandbox Template', 'Demo Evaluator', 1, ?, 'Demo Evaluator')
  `).run(
    'mem-demo-org-1',
    DEMO_ORG_ID,
    'E-commerce Scoping Checklist',
    'Always clarify payment gateway, refund cutoff, guest checkout vs. accounts, and confirmation channel before estimating.',
    ts
  );

  db.prepare(`
    INSERT INTO memory_items (
      id, organization_id, project_id, scope, title, content, category, status,
      origin_label, redaction_checked, created_at, created_by
    ) VALUES (?, ?, ?, 'project', ?, ?, 'project_fact', 'approved', 'Initial Client Email', 0, ?, 'Demo Evaluator')
  `).run(
    'mem-demo-proj-1',
    DEMO_ORG_ID,
    DEMO_PROJECT_ID,
    'Pickup-only fulfillment',
    'Crumb & Co Bakery confirmed online ordering is for shop pickup with online payment.',
    ts
  );

  writeAuditEvent({
    organizationId: DEMO_ORG_ID,
    projectId: DEMO_PROJECT_ID,
    actorType: 'system',
    actorName: 'BriefReady Demo Loader',
    action: 'demo_seeded',
    entityType: 'project',
    entityId: DEMO_PROJECT_ID,
    summary: 'Loaded fictional Crumb & Co Bakery scenario (SRS §14.5) with 9 precomputed items and 6 clarification questions.',
  });
}
