import type { UserRole } from '@/generated/prisma/enums';

const RANK: Record<UserRole, number> = { editor: 1, admin: 2, superadmin: 3 };

/** Each role can do everything the roles below it can. */
export const hasRole = (role: UserRole, minimum: UserRole) => RANK[role] >= RANK[minimum];
