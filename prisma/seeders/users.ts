import type { PrismaClient } from '../../generated/prisma/client';
import { loadJson, LEGACY_PRIVATE_DIR, dateOrNull, str, strOrNull } from './helpers';

interface LegacyUser {
  id?: string;
  username: string;
  role?: string;
  passwordHash: string;
  lastLoginAt?: string;
  createdAt?: string;
  updatedAt?: string;
}

interface LegacyAuditEntry {
  id?: string;
  timestamp?: string;
  username?: string;
  ip?: string;
  userAgent?: string;
  action?: string;
  entity?: string;
  entityId?: string;
  details?: string;
  status?: string;
}

const AUDIT_STATUSES = new Set(['success', 'failure', 'blocked']);
const USER_ROLES = new Set(['superadmin', 'admin', 'editor']);

/** private/users.json -> User rows (legacy uuid ids kept). */
export async function seedUsers(prisma: PrismaClient) {
  const doc = loadJson<{ users?: LegacyUser[] }>('users.json', LEGACY_PRIVATE_DIR);
  const users = doc.users ?? [];

  for (const u of users) {
    const data = {
      username: u.username,
      role: (USER_ROLES.has(u.role ?? '') ? u.role : 'editor') as 'superadmin' | 'admin' | 'editor',
      passwordHash: u.passwordHash,
      lastLoginAt: dateOrNull(u.lastLoginAt),
    };
    if (u.id) {
      await prisma.user.upsert({ where: { id: u.id }, create: { id: u.id, ...data }, update: data });
    } else {
      await prisma.user.upsert({ where: { username: u.username }, create: data, update: data });
    }
  }

  console.log(`  User: ${users.length}`);
}

/** private/audit-logs.json -> AuditLog rows. */
export async function seedAuditLogs(prisma: PrismaClient) {
  const doc = loadJson<{ entries?: LegacyAuditEntry[] }>('audit-logs.json', LEGACY_PRIVATE_DIR);
  const entries = doc.entries ?? [];

  for (const e of entries) {
    const data = {
      timestamp: dateOrNull(e.timestamp) ?? new Date(),
      username: str(e.username, 'unknown'),
      ip: str(e.ip),
      userAgent: str(e.userAgent),
      action: str(e.action),
      entity: str(e.entity),
      entityId: strOrNull(e.entityId),
      details: strOrNull(e.details),
      status: (AUDIT_STATUSES.has(e.status ?? '') ? e.status : 'success') as 'success' | 'failure' | 'blocked',
    };
    if (e.id) {
      await prisma.auditLog.upsert({ where: { id: e.id }, create: { id: e.id, ...data }, update: data });
    } else {
      await prisma.auditLog.create({ data });
    }
  }

  console.log(`  AuditLog: ${entries.length}`);
}
