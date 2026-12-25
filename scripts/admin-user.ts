import 'dotenv/config';
import { createHash } from 'node:crypto';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client';
import { UserRole } from '../generated/prisma/enums';
import { hashPassword, temporaryPassword } from '../lib/auth/password';

/**
 * Admin accounts, managed from the server only: there is no sign-up or first-setup page.
 *
 *   npm run admin:user -- create <username> <superadmin|admin|editor>
 *   npm run admin:user -- reset <username>      new temporary password
 *   npm run admin:user -- disable <username>
 *   npm run admin:user -- enable <username>
 *   npm run admin:user -- list
 */
async function main() {
  const [command, rawName = '', role = ''] = process.argv.slice(2);
  const username = rawName.trim().toLowerCase();
  const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
  const log = (action: string) =>
    prisma.auditLog.create({ data: { username: 'server', action, entity: 'user', entityId: username, details: 'command line' } });

  try {
    if (command === 'list') {
      const users = await prisma.user.findMany({ orderBy: { username: 'asc' } });
      console.table(users.map((u) => ({ username: u.username, role: u.role, active: u.active, lastLogin: u.lastLoginAt?.toISOString() ?? '-' })));
      return;
    }
    if (!['create', 'reset', 'disable', 'enable'].includes(command)) throw new Error('Commands: create, reset, disable, enable, list');
    if (!/^[a-z0-9][a-z0-9._-]{2,63}$/.test(username)) throw new Error('Username: 3 to 64 letters, digits, dots, dashes or underscores.');

    const existing = await prisma.user.findUnique({ where: { username } });
    if (command === 'create' ? existing : !existing) throw new Error(existing ? 'This account already exists.' : 'Unknown account.');

    if (command === 'disable' || command === 'enable') {
      await prisma.user.update({ where: { username }, data: { active: command === 'enable', sessions: { deleteMany: {} } } });
      await log(command.toUpperCase());
      console.log(`${username}: ${command}d.`);
      return;
    }

    const password = temporaryPassword();
    const secret = { passwordHash: await hashPassword(password), mustChangePassword: true };
    if (command === 'create') {
      if (!(role in UserRole)) throw new Error('Role: superadmin, admin or editor.');
      await prisma.user.create({ data: { username, role: role as UserRole, ...secret } });
    } else {
      await prisma.user.update({ where: { username }, data: { ...secret, sessions: { deleteMany: {} } } });
      await prisma.loginAttempt.deleteMany({ where: { userKey: createHash('sha256').update(username).digest('hex') } });
    }
    await log(command.toUpperCase());
    console.log(`\n  Username:           ${username}\n  Temporary password: ${password}\n\n  Shown only once. It must be changed at the first sign-in (/connexion).\n`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exit(1);
});
