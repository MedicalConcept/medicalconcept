import { audit } from '@/lib/auth/request';
import { checkUser } from '@/lib/auth/session';
import { removePhoto, storePhoto } from '@/lib/cms/files';
import { PHOTO_MAX_MB } from '@/lib/cms/upload-rules';
import { isOwnRequest, PRIVATE_HEADERS, readUpload } from '@/lib/cms/uploads';
import { getPrisma } from '@/lib/db';
import t from '@/locales/fr/cms.json';

const answer = (body: { id: string } | { error: string }, status = 200) => Response.json(body, { status, headers: PRIVATE_HEADERS });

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
      return answer({ id });
    } catch (error) {
      if (!(await getPrisma().mediaAsset.count({ where: { filename: stored.filename } }).catch(() => 1))) await removePhoto(stored.filename);
      throw error;
    }
  } catch (error) {
    console.error('Photo not saved:', error);
    return answer({ error: t.media.upload.failed }, 500);
  }
}
