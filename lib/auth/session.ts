import 'server-only';
import { randomBytes } from 'node:crypto';
import { cache } from 'react';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { getPrisma } from '@/lib/db';
import { MENU_COOKIE } from '@/lib/menu-cookie';
import type { UserRole } from '@/generated/prisma/enums';
import { SECURE_COOKIE, SESSION_COOKIE } from './cookie';
import { audit, getClient, sha256 } from './request';
import { hasRole } from './roles';

const MAX_AGE_MS = 12 * 60 * 60 * 1000;
const IDLE_MS = 2 * 60 * 60 * 1000;
const TOUCH_MS = 60 * 1000;

const cookieOptions = { httpOnly: true, secure: SECURE_COOKIE, sameSite: 'lax', path: '/' } as const;

export interface CurrentUser {
  id: string;
  username: string;
  role: UserRole;
  mustChangePassword: boolean;
  sessionId: string;
}

/** Always a new random token, so a session planted before sign-in is worthless. */
export async function createSession(userId: string) {
  const store = await cookies();
  const { session } = getPrisma();
  const previous = store.get(SESSION_COOKIE)?.value;
  const token = randomBytes(32).toString('base64url');
  const expiresAt = new Date(Date.now() + MAX_AGE_MS);
  await session.deleteMany({
    where: { OR: [{ expiresAt: { lt: new Date() } }, ...(previous ? [{ tokenHash: sha256(previous) }] : [])] },
  });
  await session.create({ data: { tokenHash: sha256(token), userId, expiresAt, ...(await getClient()) } });
  store.set(SESSION_COOKIE, token, { ...cookieOptions, expires: expiresAt });
  store.set(MENU_COOKIE, '1', { ...cookieOptions, httpOnly: false, expires: expiresAt });
}

export async function endSession() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (token) await getPrisma().session.deleteMany({ where: { tokenHash: sha256(token) } });
  store.set(SESSION_COOKIE, '', { ...cookieOptions, maxAge: 0 });
  store.set(MENU_COOKIE, '', { ...cookieOptions, httpOnly: false, maxAge: 0 });
}

/** Read from the database on every request, so a disabled account or a new role applies at once. */
async function findUser(token: string | undefined): Promise<CurrentUser | null> {
  if (!token) return null;
  const { session } = getPrisma();
  const found = await session.findUnique({ where: { tokenHash: sha256(token) }, include: { user: true } });
  if (!found) return null;
  const now = Date.now();
  if (!found.user.active || found.expiresAt.getTime() <= now || now - found.lastSeenAt.getTime() > IDLE_MS) {
    await session.deleteMany({ where: { id: found.id } });
    return null;
  }
  if (now - found.lastSeenAt.getTime() > TOUCH_MS) {
    await session.updateMany({ where: { id: found.id }, data: { lastSeenAt: new Date(now) } });
  }
  const { id, username, role, mustChangePassword } = found.user;
  return { id, username, role, mustChangePassword, sessionId: found.id };
}

export const getCurrentUser = cache(async () => findUser((await cookies()).get(SESSION_COOKIE)?.value));

/**
 * For proxy.ts: where to send this visitor instead of the admin page asked for, if anywhere.
 * Redirecting before the page renders matters: the browser keeps a redirect rendered inside
 * a page and plays it again later, for example just after signing in.
 */
export async function privateDetour(pathname: string, token: string | undefined): Promise<string | null> {
  const user = await findUser(token);
  let target = pathname;
  if (!user) target = '/connexion';
  else if (user.mustChangePassword) target = '/espace/mot-de-passe';
  else if (pathname === '/connexion') target = '/espace';
  return target === pathname ? null : target;
}

/**
 * Call this first in EVERY admin page, server action and API route.
 * A check in a layout is not enough: actions and routes can be called directly.
 */
export async function requireUser(minimum: UserRole = 'editor'): Promise<CurrentUser> {
  const user = await requireSession();
  if (user.mustChangePassword) redirect('/espace/mot-de-passe');
  if (!hasRole(user.role, minimum)) {
    await audit({ username: user.username, action: 'ACCESS', status: 'blocked', details: `role ${minimum} required` });
    redirect('/espace');
  }
  return user;
}

/**
 * For CMS form actions, instead of requireUser(): same check, but it answers with the reason
 * rather than redirecting, so a text typed for an hour survives an expired session.
 */
export async function checkUser(minimum: UserRole): Promise<CurrentUser | 'signedOut' | 'forbidden'> {
  const user = await getCurrentUser();
  if (!user || user.mustChangePassword) return 'signedOut';
  if (hasRole(user.role, minimum)) return user;
  await audit({ username: user.username, action: 'ACCESS', status: 'blocked', details: `role ${minimum} required` });
  return 'forbidden';
}

/** Only for the password page and signing out, which must work with a temporary password. */
export async function requireSession(): Promise<CurrentUser> {
  return (await getCurrentUser()) ?? redirect('/connexion');
}
