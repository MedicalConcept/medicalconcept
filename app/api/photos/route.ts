import { audit } from '@/lib/auth/request';
import { checkUser } from '@/lib/auth/session';
import { removePhoto, storePhoto } from '@/lib/cms/files';
import { photoName } from '@/lib/cms/photos';
import { PHOTO_MAX_MB } from '@/lib/cms/upload-rules';
import { isOwnRequest, PRIVATE_HEADERS, readUpload } from '@/lib/cms/uploads';
import { getPrisma } from '@/lib/db';
import t from '@/locales/fr/cms.json';

const answer = (body: object, status = 200) => Response.json(body, { status, headers: PRIVATE_HEADERS });

const PAGE = 24;

/** The usable photos, for choosing one in an editor. The newest first: often the ones just added. */
export async function GET(request: Request) {
  if (typeof (await checkUser('editor')) === 'string') return answer({ error: t.media.upload.signedOut }, 403);
  const params = new URL(request.url).searchParams;
  const contains = { contains: (params.get('q') ?? '').trim().slice(0, 80), mode: 'insensitive' as const };
  const page = Math.min(1000, Math.max(1, Math.trunc(Number(params.get('page'))) || 1));
  const found = await getPrisma().mediaAsset.findMany({
    where: { isPrivate: false, kind: 'image', OR: [{ titleFr: contains }, { originalName: contains }, { altFr: contains }, { altEn: contains }] },
    orderBy: [{ createdAt: 'desc' }, { id: 'asc' }], skip: (page - 1) * PAGE, take: PAGE + 1,
  });
  return answer({ photos: found.slice(0, PAGE).map((photo) => ({ id: photo.id, url: photo.url, thumb: photo.thumbnailUrl ?? photo.url, name: photoName(photo) })), more: found.length > PAGE });
}

/** Receives one photo at a time, usable on the site at once. */
export async function POST(request: Request) {
  if (!isOwnRequest(request)) return answer({ error: t.form.forbidden }, 403);
  const user = await checkUser('editor');
  if (typeof user === 'string') return answer({ error: user === 'signedOut' ? t.media.upload.signedOut : t.form.forbidden }, 403);

  const form = await readUpload(request, PHOTO_MAX_MB);
  if (typeof form === 'string') return answer({ error: t.form.errors[form].replace('{max}', String(PHOTO_MAX_MB)) }, 400);
  const file = form.get('file');
  if (!(file instanceof File) || !file.size) return answer({ error: t.form.errors.fileMissing }, 400);
  const folder = String(form.get('folder') ?? '');

  try {
    const originalName = file.name.replace(/[\u0000-\u001f\\/]/g, '').slice(-120) || 'photo';
    const stored = await storePhoto(Buffer.from(await file.arrayBuffer()), originalName);
    if (!stored) return answer({ error: t.form.errors.notPhoto }, 400);
    try {
      const { id } = await getPrisma().mediaAsset.create({ data: { ...stored, folder: Object.hasOwn(t.media.folders, folder) ? folder : 'general' } });
      await audit({ username: user.username, entity: 'media', entityId: id, action: 'MEDIA_UPLOAD', details: originalName });
      return answer({ id, url: stored.url });
    } catch (error) {
      if (!(await getPrisma().mediaAsset.count({ where: { filename: stored.filename } }).catch(() => 1))) await removePhoto(stored.filename);
      throw error;
    }
  } catch (error) {
    console.error('Photo not saved:', error);
    return answer({ error: t.media.upload.failed }, 500);
  }
}
