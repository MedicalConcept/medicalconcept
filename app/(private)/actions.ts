'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { getPrisma } from '@/lib/db';
import { hashPassword, PASSWORD_MAX, passwordProblem, verifyPassword, type PasswordProblem } from '@/lib/auth/password';
import { audit } from '@/lib/auth/request';
import { createSession, endSession, requireSession, requireUser } from '@/lib/auth/session';
import { removeOldAttempts, startAttempt } from '@/lib/auth/throttle';

/** The browser remembers admin pages and their redirects: forget them whenever the account's rights change. */
function goTo(path: string): never {
  revalidatePath('/espace', 'layout');
  redirect(path);
}

export interface LoginState {
  error?: 'invalid' | 'tooMany';
  username?: string;
}

const LoginSchema = z.object({
  username: z.string().trim().toLowerCase().min(1).max(64),
  password: z.string().min(1).max(PASSWORD_MAX),
});

export async function login(_: LoginState, form: FormData): Promise<LoginState> {
  const typed = String(form.get('username') ?? '').slice(0, 64);
  const parsed = LoginSchema.safeParse({ username: form.get('username'), password: form.get('password') });
  if (!parsed.success) return { error: 'invalid', username: typed };
  const { username, password } = parsed.data;

  const attempt = await startAttempt(username);
  const user = await getPrisma().user.findUnique({ where: { username } });
  // The name typed is only logged for real accounts: it may be a password typed in the wrong box.
  const logName = user?.username ?? 'unknown';
  if (!attempt) {
    await audit({ username: logName, action: 'LOGIN', status: 'blocked', details: 'too many attempts' });
    return { error: 'tooMany', username: typed };
  }

  // Same message and same delay whether the account is unknown, disabled or the password is wrong.
  const valid = await verifyPassword(password, user?.active ? user.passwordHash : null);
  if (!valid || !user) {
    await audit({ username: logName, action: 'LOGIN', status: 'failure' });
    return { error: 'invalid', username: typed };
  }

  await attempt.clear();
  await removeOldAttempts();
  await createSession(user.id);
  await getPrisma().user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
  await audit({ username: user.username, action: 'LOGIN' });
  goTo(user.mustChangePassword ? '/espace/mot-de-passe' : '/espace');
}

export async function logout() {
  const user = await requireSession();
  await endSession();
  await audit({ username: user.username, action: 'LOGOUT' });
  goTo('/connexion');
}

export async function logoutOtherDevices() {
  const user = await requireUser();
  await getPrisma().session.deleteMany({ where: { userId: user.id, id: { not: user.sessionId } } });
  await audit({ username: user.username, action: 'LOGOUT_OTHERS' });
  goTo('/espace/compte');
}

export interface PasswordState {
  error?: PasswordProblem | 'wrongCurrent' | 'mismatch' | 'same' | 'tooMany';
}

export async function changePassword(_: PasswordState, form: FormData): Promise<PasswordState> {
  const user = await requireSession();
  const [current, next, confirm] = ['current', 'next', 'confirm'].map((name) => String(form.get(name) ?? ''));

  if (next !== confirm) return { error: 'mismatch' };
  const problem = passwordProblem(next, user.username);
  if (problem) return { error: problem };

  const attempt = await startAttempt(user.username);
  if (!attempt) return { error: 'tooMany' };
  const prisma = getPrisma();
  const { passwordHash } = await prisma.user.findUniqueOrThrow({ where: { id: user.id } });
  if (current.length > PASSWORD_MAX || !(await verifyPassword(current, passwordHash))) {
    await audit({ username: user.username, action: 'CHANGE_PASSWORD', status: 'failure' });
    return { error: 'wrongCurrent' };
  }
  await attempt.clear();
  if (current === next) return { error: 'same' };

  // Every browser is signed out, then this one gets a new session.
  const data = { passwordHash: await hashPassword(next), mustChangePassword: false };
  await prisma.$transaction([
    prisma.user.update({ where: { id: user.id }, data }),
    prisma.session.deleteMany({ where: { userId: user.id } }),
  ]);
  await createSession(user.id);
  await audit({ username: user.username, action: 'CHANGE_PASSWORD' });
  goTo('/espace');
}
