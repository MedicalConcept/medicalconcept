import { readFile } from 'node:fs/promises';
import { hasRole } from '@/lib/auth/roles';
import { getCurrentUser } from '@/lib/auth/session';
import { brochureFile } from '@/lib/cms/brochures';

const headers = { 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex', 'X-Content-Type-Options': 'nosniff' };

/** A private PDF, for administrators. Anyone else gets the same answer as for a file that doesn't exist. */
export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  const file = user && !user.mustChangePassword && hasRole(user.role, 'admin') ? brochureFile((await params).id) : undefined;
  const content = file && (await readFile(/* turbopackIgnore: true */ file.path).catch(() => null));
  if (!content) return new Response(null, { status: 404, headers });
  return new Response(new Uint8Array(content), {
    headers: { ...headers, 'Content-Type': 'application/pdf', 'Content-Disposition': `inline; filename="${file.name}"` },
  });
}
