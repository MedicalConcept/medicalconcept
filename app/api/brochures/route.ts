import { saveBrochure } from '@/lib/cms/brochures';
import { PRIVATE_HEADERS } from '@/lib/cms/uploads';

/** A new brochure. A route and not a server action, so only signed-in administrators can send large files. */
export async function POST(request: Request) {
  return Response.json(await saveBrochure(request), { headers: PRIVATE_HEADERS });
}
