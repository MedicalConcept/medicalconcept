import { readInstagramImage } from '@/lib/instagram';

/** Serves the server's copy of an Instagram photo. */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const image = await readInstagramImage(id);
  if (!image) return new Response(null, { status: 404 });
  return new Response(new Uint8Array(image), {
    headers: { 'Content-Type': 'image/webp', 'Cache-Control': 'public, max-age=604800' },
  });
}
