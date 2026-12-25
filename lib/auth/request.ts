import 'server-only';
import { createHash } from 'node:crypto';
import { headers } from 'next/headers';
import { getPrisma } from '@/lib/db';
import type { AuditStatus } from '@/generated/prisma/enums';

export const sha256 = (value: string) => createHash('sha256').update(value).digest('hex');

/**
 * The reverse proxy adds the real address at the END of X-Forwarded-For.
 * Whatever comes before it was sent by the visitor and can be made up.
 */
export async function getClient() {
  const list = await headers();
  const ip = list.get('x-forwarded-for')?.split(',').at(-1)?.trim() || 'unknown';
  return { ip: ip.slice(0, 64), userAgent: (list.get('user-agent') ?? '').slice(0, 300) };
}

export async function audit(entry: { username: string; action: string; entity?: string; status?: AuditStatus; details?: string; entityId?: string }) {
  await getPrisma().auditLog.create({ data: { entity: 'auth', ...entry, ...(await getClient()) } });
}
