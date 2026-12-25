import { saveBrochure } from '@/lib/cms/brochures';
import { readStored, slugify } from '@/lib/cms/files';
import { canOpen, PRIVATE_HEADERS } from '@/lib/cms/uploads';
import { getPrisma } from '@/lib/db';

type Context = { params: Promise<{ id: string }> };

/** A private PDF, for administrators. Anyone else gets the same answer as for a file that doesn't exist. */
export async function GET(_: Request, { params }: Context) {
  const { id } = await params;
  const brochure = /^[\w-]+$/.test(id) && (await canOpen('admin')) ? await getPrisma().brochure.findUnique({ where: { id } }) : null;
  const content = brochure && (await readStored('brochures', brochure.filename));
  if (!content) return new Response(null, { status: 404, headers: PRIVATE_HEADERS });
  return new Response(new Uint8Array(content), {
    headers: {
      ...PRIVATE_HEADERS, 'Content-Type': 'application/pdf', 'X-Frame-Options': 'SAMEORIGIN',
      'Content-Disposition': `inline; filename="${slugify(brochure.label)}-${slugify(brochure.locale)}.pdf"`,
    },
  });
}

/** Changes a brochure, with or without a new PDF. */
export async function POST(request: Request, { params }: Context) {
  return Response.json(await saveBrochure(request, (await params).id), { headers: PRIVATE_HEADERS });
}
