import { isStoredName, readStored } from '@/lib/cms/files';

/** A PDF attached to an article: public, unlike the brochures. Its address can't be guessed before the article is published. */
export async function GET(_: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const content = isStoredName(name) && name.endsWith('.pdf') ? await readStored('documents', name) : null;
  if (!content) return new Response(null, { status: 404 });
  return new Response(new Uint8Array(content), {
    headers: { 'Content-Type': 'application/pdf', 'Content-Disposition': `inline; filename="${name}"`, 'Cache-Control': 'public, max-age=3600', 'X-Content-Type-Options': 'nosniff' },
  });
}
