import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { getDb } from './db.ts';
import { nowIso, sha256, uid } from './domain/policy.ts';
import type { AuthUser, Role } from '../src/types/domain.ts';

export const DEMO_ORG_ID = 'org-demo';
export const DEMO_USER_ID = 'user-demo-judge';

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, keyHex] = stored.split(':');
  if (!salt || !keyHex) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const storedBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

export function createSession(userId: string, organizationId: string, ttlHours = 72): string {
  const db = getDb();
  const rawToken = crypto.randomBytes(32).toString('base64url');
  const tokenHash = sha256(rawToken);
  const createdAt = nowIso();
  const expiresAt = new Date(Date.now() + ttlHours * 3600 * 1000).toISOString();

  db.prepare(`
    INSERT INTO sessions (token_hash, user_id, organization_id, expires_at, created_at)
    VALUES (?, ?, ?, ?, ?)
  `).run(tokenHash, userId, organizationId, expiresAt, createdAt);

  return rawToken;
}

export function revokeSession(rawToken: string): void {
  const db = getDb();
  db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(sha256(rawToken));
}

export function getUserFromToken(rawToken: string | undefined): AuthUser | null {
  if (!rawToken) return null;
  const db = getDb();
  const row = db
    .prepare(`
      SELECT
        u.id, u.email, u.name, u.organization_id, u.role, u.is_demo,
        o.name AS organization_name,
        s.expires_at
      FROM sessions s
      JOIN users u ON u.id = s.user_id
      JOIN organizations o ON o.id = u.organization_id
      WHERE s.token_hash = ?
    `)
    .get(sha256(rawToken)) as
    | {
        id: string;
        email: string;
        name: string;
        organization_id: string;
        role: Role;
        is_demo: number;
        organization_name: string;
        expires_at: string;
      }
    | undefined;

  if (!row) return null;
  if (new Date(row.expires_at).getTime() < Date.now()) {
    db.prepare('DELETE FROM sessions WHERE token_hash = ?').run(sha256(rawToken));
    return null;
  }

  return {
    id: row.id,
    email: row.email,
    name: row.name,
    organizationId: row.organization_id,
    organizationName: row.organization_name,
    role: row.role,
    isDemo: Boolean(row.is_demo),
  };
}

export interface AuthedRequest extends Request {
  user?: AuthUser;
  authToken?: string;
}

export function extractBearerToken(req: Request): string | undefined {
  const header = req.headers.authorization;
  if (!header) return undefined;
  const match = header.match(/^Bearer\s+(.+)$/i);
  return match?.[1]?.trim();
}

export function requireAuth(req: AuthedRequest, res: Response, next: NextFunction): void {
  const token = extractBearerToken(req);
  const user = getUserFromToken(token);
  if (!user) {
    res.status(401).json({
      code: 'UNAUTHENTICATED',
      message: 'Authentication required. Sign in or launch the labelled demo workspace.',
      retryable: false,
    });
    return;
  }
  req.user = user;
  req.authToken = token;
  next();
}

export type PermissionAction =
  | 'project:create'
  | 'project:archive'
  | 'source:write'
  | 'item:review'
  | 'approve'
  | 'share'
  | 'memory:publish'
  | 'export'
  | 'audit:view';

const ROLE_PERMISSIONS: Record<Role, Set<PermissionAction>> = {
  owner: new Set([
    'project:create', 'project:archive', 'source:write', 'item:review',
    'approve', 'share', 'memory:publish', 'export', 'audit:view',
  ]),
  admin: new Set([
    'project:create', 'project:archive', 'source:write', 'item:review',
    'approve', 'share', 'memory:publish', 'export', 'audit:view',
  ]),
  lead: new Set([
    'project:create', 'source:write', 'item:review',
    'approve', 'share', 'export', 'audit:view',
  ]),
  contributor: new Set(['source:write', 'item:review', 'export']),
  viewer: new Set([]),
  client: new Set([]),
};

export function hasPermission(role: Role, action: PermissionAction): boolean {
  return ROLE_PERMISSIONS[role]?.has(action) ?? false;
}

export function requirePermission(action: PermissionAction) {
  return (req: AuthedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ code: 'UNAUTHENTICATED', message: 'Sign in required.', retryable: false });
      return;
    }
    if (!hasPermission(req.user.role, action)) {
      res.status(403).json({
        code: 'FORBIDDEN',
        message: `Your role (${req.user.role}) does not allow this action (${action}).`,
        retryable: false,
      });
      return;
    }
    next();
  };
}

export function writeAuditEvent(params: {
  organizationId: string;
  projectId: string | null;
  actorType: 'human' | 'ai_service' | 'system';
  actorName: string;
  action: string;
  entityType: string;
  entityId: string;
  summary: string;
  metadata?: Record<string, unknown>;
}): void {
  const db = getDb();
  db.prepare(`
    INSERT INTO audit_events (
      id, organization_id, project_id, actor_type, actor_name,
      action, entity_type, entity_id, summary, metadata_json, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    uid('aud'),
    params.organizationId,
    params.projectId,
    params.actorType,
    params.actorName,
    params.action,
    params.entityType,
    params.entityId,
    params.summary,
    params.metadata ? JSON.stringify(params.metadata) : null,
    nowIso()
  );
}
