import 'server-only';
import { getCurrentUser } from '@/lib/auth/session';
import { hasRole } from '@/lib/auth/roles';
import type { UserRole } from '@/generated/prisma/enums';

export const PRIVATE_HEADERS = { 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex', 'X-Content-Type-Options': 'nosniff' };

/** For routes serving private files: a page can redirect, a file cannot. */
export async function canOpen(minimum: UserRole) {
  const user = await getCurrentUser();
  return Boolean(user && !user.mustChangePassword && hasRole(user.role, minimum));
}

/** Server actions are protected by Next. Routes that receive files check here that the form was sent from our own pages. */
export function isOwnRequest(request: Request) {
  const origin = request.headers.get('origin');
  const host = request.headers.get('x-forwarded-host') ?? request.headers.get('host');
  return Boolean(origin && URL.canParse(origin) && new URL(origin).host === host);
}

/** Reads a form with one file, refusing one that is too large before it fills the memory. Check the user first. */
export async function readUpload(request: Request, maxMb: number): Promise<FormData | 'fileTooLarge' | 'fileMissing'> {
  const length = Number(request.headers.get('content-length'));
  if (!length) return 'fileMissing';
  if (length > (maxMb + 1) * 1024 * 1024) return 'fileTooLarge';
  try {
    const form = await request.formData();
    const file = form.get('file');
    return file instanceof File && file.size > maxMb * 1024 * 1024 ? 'fileTooLarge' : form;
  } catch {
    return 'fileMissing';
  }
}
