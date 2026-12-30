import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { DatabaseSync } from 'node:sqlite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DEFAULT_DB_PATH = process.env.BRIEFREADY_DB_PATH
  ? path.resolve(process.env.BRIEFREADY_DB_PATH)
  : process.env.VERCEL
  ? '/tmp/briefready.sqlite'
  : path.resolve(__dirname, '..', 'data', 'briefready.sqlite');

let dbInstance: DatabaseSync | null = null;

export function getDb(customPath?: string): DatabaseSync {
  if (dbInstance && !customPath) {
    return dbInstance;
  }
  const dbPath = customPath ?? DEFAULT_DB_PATH;
  if (dbPath !== ':memory:') {
    fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  }
  const db = new DatabaseSync(dbPath);
  db.exec('PRAGMA journal_mode = WAL;');
  db.exec('PRAGMA busy_timeout = 5000;');
  db.exec('PRAGMA foreign_keys = ON;');
  initSchema(db);
  if (!customPath) {
    dbInstance = db;
  }
  return db;
}

export function resetDbInstanceForTests(customPath = ':memory:'): DatabaseSync {
  if (dbInstance) {
    try {
      dbInstance.close();
    } catch {
      // ignore
    }
    dbInstance = null;
  }
  const db = getDb(customPath);
  dbInstance = db;
  return db;
}

function initSchema(db: DatabaseSync): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS organizations (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      is_demo INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      password_hash TEXT NOT NULL,
      organization_id TEXT NOT NULL,
      role TEXT NOT NULL,
      is_demo INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS sessions (
      token_hash TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      organization_id TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS projects (
      id TEXT PRIMARY KEY,
      organization_id TEXT NOT NULL,
      name TEXT NOT NULL,
      client_name TEXT NOT NULL DEFAULT '',
      domain_profiles_json TEXT NOT NULL DEFAULT '[]',
      custom_category_note TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      language TEXT NOT NULL DEFAULT 'en',
      archived INTEGER NOT NULL DEFAULT 0,
      is_demo INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      created_by TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS sources (
      id TEXT PRIMARY KEY,
      organization_id TEXT NOT NULL,
      project_id TEXT NOT NULL,
      title TEXT NOT NULL,
      origin TEXT NOT NULL,
      type TEXT NOT NULL,
      author TEXT NOT NULL DEFAULT '',
      source_date TEXT NOT NULL DEFAULT '',
      latest_version_id TEXT NOT NULL,
      processing_state TEXT NOT NULL DEFAULT 'ready',
      error_message TEXT,
      duplicate_warning INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      created_by TEXT NOT NULL,
      FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS source_versions (
      id TEXT PRIMARY KEY,
      organization_id TEXT NOT NULL,
      project_id TEXT NOT NULL,
      source_id TEXT NOT NULL,
      version_number INTEGER NOT NULL,
      content TEXT NOT NULL,
      content_hash TEXT NOT NULL,
      origin TEXT NOT NULL,
      author TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL,
      created_by TEXT NOT NULL,
      FOREIGN KEY (source_id) REFERENCES sources(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS items (
      id TEXT PRIMARY KEY,
      organization_id TEXT NOT NULL,
      project_id TEXT NOT NULL,
      code TEXT NOT NULL,
      title TEXT NOT NULL,
      statement TEXT NOT NULL,
      type TEXT NOT NULL,
      classification TEXT NOT NULL,
      review_state TEXT NOT NULL,
      reason TEXT NOT NULL DEFAULT '',
      origin TEXT NOT NULL,
      analysis_mode TEXT,
      approval_record_id TEXT,
      conflict_with_json TEXT NOT NULL DEFAULT '[]',
      duplicate_of_item_id TEXT,
      created_at TEXT NOT NULL,
      created_by TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      updated_by TEXT NOT NULL,
      FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS evidence_spans (
      id TEXT PRIMARY KEY,
      organization_id TEXT NOT NULL,
      project_id TEXT NOT NULL,
      item_id TEXT NOT NULL,
      source_version_id TEXT NOT NULL,
      source_title TEXT NOT NULL,
      source_origin TEXT NOT NULL,
      start_offset INTEGER NOT NULL,
      end_offset INTEGER NOT NULL,
      quote TEXT NOT NULL,
      verified INTEGER NOT NULL DEFAULT 0,
      FOREIGN KEY (item_id) REFERENCES items(id) ON DELETE CASCADE,
      FOREIGN KEY (source_version_id) REFERENCES source_versions(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS questions (
      id TEXT PRIMARY KEY,
      organization_id TEXT NOT NULL,
      project_id TEXT NOT NULL,
      code TEXT NOT NULL,
      item_id TEXT,
      item_code TEXT,
      question TEXT NOT NULL,
      why_it_matters TEXT NOT NULL DEFAULT '',
      suggested_options_json TEXT NOT NULL DEFAULT '[]',
      priority TEXT NOT NULL DEFAULT 'important',
      status TEXT NOT NULL DEFAULT 'ready',
      dismiss_reason TEXT,
      created_at TEXT NOT NULL,
      created_by TEXT NOT NULL,
      FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS answers (
      id TEXT PRIMARY KEY,
      organization_id TEXT NOT NULL,
      project_id TEXT NOT NULL,
      question_id TEXT NOT NULL,
      body TEXT NOT NULL,
      provenance TEXT NOT NULL,
      recorded_by TEXT NOT NULL,
      recorded_at TEXT NOT NULL,
      source_id TEXT,
      FOREIGN KEY (question_id) REFERENCES questions(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS decisions (
      id TEXT PRIMARY KEY,
      organization_id TEXT NOT NULL,
      project_id TEXT NOT NULL,
      code TEXT NOT NULL,
      title TEXT NOT NULL,
      statement TEXT NOT NULL,
      options_json TEXT NOT NULL DEFAULT '[]',
      rationale TEXT NOT NULL DEFAULT '',
      authority TEXT NOT NULL DEFAULT 'team',
      status TEXT NOT NULL DEFAULT 'proposed',
      linked_item_ids_json TEXT NOT NULL DEFAULT '[]',
      approver_name TEXT,
      approver_id TEXT,
      approval_note TEXT,
      approved_at TEXT,
      superseded_by_id TEXT,
      evidence_quote TEXT,
      created_at TEXT NOT NULL,
      created_by TEXT NOT NULL,
      FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS assumptions (
      id TEXT PRIMARY KEY,
      organization_id TEXT NOT NULL,
      project_id TEXT NOT NULL,
      code TEXT NOT NULL,
      statement TEXT NOT NULL,
      owner TEXT NOT NULL DEFAULT '',
      impact TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'unvalidated',
      linked_item_ids_json TEXT NOT NULL DEFAULT '[]',
      created_at TEXT NOT NULL,
      created_by TEXT NOT NULL,
      FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS exclusions (
      id TEXT PRIMARY KEY,
      organization_id TEXT NOT NULL,
      project_id TEXT NOT NULL,
      code TEXT NOT NULL,
      statement TEXT NOT NULL,
      rationale TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'proposed',
      approved_by TEXT,
      created_at TEXT NOT NULL,
      created_by TEXT NOT NULL,
      FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS brief_versions (
      id TEXT PRIMARY KEY,
      organization_id TEXT NOT NULL,
      project_id TEXT NOT NULL,
      version_number INTEGER NOT NULL,
      status TEXT NOT NULL,
      is_stale INTEGER NOT NULL DEFAULT 0,
      stale_reason TEXT,
      content_hash TEXT,
      sections_json TEXT NOT NULL,
      snapshot_json TEXT NOT NULL,
      approved_by TEXT,
      approved_at TEXT,
      open_items_acknowledged INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      created_by TEXT NOT NULL,
      FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS scope_baselines (
      id TEXT PRIMARY KEY,
      organization_id TEXT NOT NULL,
      project_id TEXT NOT NULL,
      version_number INTEGER NOT NULL,
      brief_version_id TEXT NOT NULL,
      content_hash TEXT NOT NULL,
      items_snapshot_json TEXT NOT NULL,
      decisions_snapshot_json TEXT NOT NULL,
      exclusions_snapshot_json TEXT NOT NULL,
      approved_by TEXT NOT NULL,
      approved_at TEXT NOT NULL,
      FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS change_proposals (
      id TEXT PRIMARY KEY,
      organization_id TEXT NOT NULL,
      project_id TEXT NOT NULL,
      baseline_id TEXT NOT NULL,
      source_id TEXT,
      change_type TEXT NOT NULL,
      title TEXT NOT NULL,
      current_value TEXT NOT NULL DEFAULT '',
      proposed_value TEXT NOT NULL,
      evidence_quote TEXT NOT NULL DEFAULT '',
      impact_summary TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'pending',
      reviewed_by TEXT,
      reviewed_at TEXT,
      created_at TEXT NOT NULL,
      FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS handoff_packages (
      id TEXT PRIMARY KEY,
      organization_id TEXT NOT NULL,
      project_id TEXT NOT NULL,
      brief_version_id TEXT NOT NULL,
      readiness_warnings_json TEXT NOT NULL DEFAULT '[]',
      override_reason TEXT,
      work_items_json TEXT NOT NULL,
      approved_decisions_json TEXT NOT NULL,
      assumptions_json TEXT NOT NULL,
      exclusions_json TEXT NOT NULL,
      open_questions_json TEXT NOT NULL,
      created_at TEXT NOT NULL,
      created_by TEXT NOT NULL,
      FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS memory_items (
      id TEXT PRIMARY KEY,
      organization_id TEXT NOT NULL,
      project_id TEXT,
      scope TEXT NOT NULL,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      category TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'proposed',
      origin_label TEXT NOT NULL,
      approved_by TEXT,
      redaction_checked INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      created_by TEXT NOT NULL,
      FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS review_links (
      id TEXT PRIMARY KEY,
      organization_id TEXT NOT NULL,
      project_id TEXT NOT NULL,
      brief_version_id TEXT NOT NULL,
      token_hash TEXT NOT NULL UNIQUE,
      token_preview TEXT NOT NULL,
      expires_at TEXT NOT NULL,
      revoked INTEGER NOT NULL DEFAULT 0,
      reviewer_email TEXT,
      approved_at TEXT,
      created_by TEXT NOT NULL,
      created_at TEXT NOT NULL,
      FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS analysis_runs (
      id TEXT PRIMARY KEY,
      organization_id TEXT NOT NULL,
      project_id TEXT NOT NULL,
      mode TEXT NOT NULL,
      model TEXT NOT NULL,
      prompt_version TEXT NOT NULL,
      source_version_ids_json TEXT NOT NULL DEFAULT '[]',
      items_created INTEGER NOT NULL DEFAULT 0,
      questions_created INTEGER NOT NULL DEFAULT 0,
      injection_warnings_json TEXT NOT NULL DEFAULT '[]',
      outcome TEXT NOT NULL,
      error_message TEXT,
      created_at TEXT NOT NULL,
      FOREIGN KEY (project_id) REFERENCES projects(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS audit_events (
      id TEXT PRIMARY KEY,
      organization_id TEXT NOT NULL,
      project_id TEXT,
      actor_type TEXT NOT NULL,
      actor_name TEXT NOT NULL,
      action TEXT NOT NULL,
      entity_type TEXT NOT NULL,
      entity_id TEXT NOT NULL,
      summary TEXT NOT NULL,
      metadata_json TEXT,
      created_at TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_projects_org ON projects(organization_id);
    CREATE INDEX IF NOT EXISTS idx_sources_org_proj ON sources(organization_id, project_id);
    CREATE INDEX IF NOT EXISTS idx_items_org_proj ON items(organization_id, project_id);
    CREATE INDEX IF NOT EXISTS idx_questions_org_proj ON questions(organization_id, project_id);
    CREATE INDEX IF NOT EXISTS idx_decisions_org_proj ON decisions(organization_id, project_id);
    CREATE INDEX IF NOT EXISTS idx_audit_org_proj ON audit_events(organization_id, project_id);
    CREATE INDEX IF NOT EXISTS idx_memory_org ON memory_items(organization_id, scope);
  `);
}
