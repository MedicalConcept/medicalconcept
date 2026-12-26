import { readCover } from '@/lib/embeds';

/** Our copy of the picture of a YouTube video or an Instagram post shown in an article. */
export async function GET(_: Request, { params }: { params: Promise<{ name: string }> }) {
  const image = await readCover((await params).name);
  if (!image) return new Response(null, { status: 404 });
  return new Response(new Uint8Array(image), {
    headers: { 'Content-Type': 'image/webp', 'Cache-Control': 'public, max-age=604800', 'X-Content-Type-Options': 'nosniff' },
  });
}
