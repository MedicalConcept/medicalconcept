import { isStoredName, readStored } from '@/lib/cms/files';
import { canOpen, PRIVATE_HEADERS } from '@/lib/cms/uploads';
import { getPrisma } from '@/lib/db';

/** An uploaded photo. A private one looks missing to anyone who isn't signed in. */
export async function GET(_: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const photo = isStoredName(name)
    ? await getPrisma().mediaAsset.findUnique({ where: { filename: name.replace(/-thumb\.webp$/, '.webp') }, select: { isPrivate: true } })
    : null;
  const content = photo && (!photo.isPrivate || (await canOpen('editor'))) ? await readStored('media', name) : null;
  if (!content) return new Response(null, { status: 404, headers: PRIVATE_HEADERS });
  return new Response(new Uint8Array(content), {
    headers: photo?.isPrivate
      ? { ...PRIVATE_HEADERS, 'Content-Type': 'image/webp' }
      : { 'Content-Type': 'image/webp', 'Cache-Control': 'public, max-age=604800', 'X-Content-Type-Options': 'nosniff' },
  });
}
