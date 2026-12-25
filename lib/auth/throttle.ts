import 'server-only';
import { getPrisma } from '@/lib/db';
import { getClient, sha256 } from './request';

const WINDOW_MS = 15 * 60 * 1000;
/** Failures allowed per window. The last one stops guessing spread over many addresses. */
const LIMITS = { userAndIp: 5, ip: 20, user: 50 };

export const userKey = (username: string) => sha256(username.trim().toLowerCase());

/**
 * Counts the attempt BEFORE the password is checked, so that many requests sent
 * at the same moment cannot slip through. Returns null when the limit is reached.
 */
export async function startAttempt(username: string) {
  const { loginAttempt } = getPrisma();
  const { ip } = await getClient();
  const key = userKey(username);
  const { id } = await loginAttempt.create({ data: { userKey: key, ip } });
  const createdAt = { gt: new Date(Date.now() - WINDOW_MS) };
  const [userAndIp, byIp, byUser] = await Promise.all([
    loginAttempt.count({ where: { userKey: key, ip, createdAt } }),
    loginAttempt.count({ where: { ip, createdAt } }),
    loginAttempt.count({ where: { userKey: key, createdAt } }),
  ]);
  if (userAndIp > LIMITS.userAndIp || byIp > LIMITS.ip || byUser > LIMITS.user) {
    await loginAttempt.deleteMany({ where: { id } });
    return null;
  }
  return {
    /** The password was right: forget this visitor's earlier mistakes on this account. */
    clear: () => loginAttempt.deleteMany({ where: { userKey: key, ip } }),
  };
}

export async function removeOldAttempts() {
  await getPrisma().loginAttempt.deleteMany({ where: { createdAt: { lt: new Date(Date.now() - WINDOW_MS) } } });
}
