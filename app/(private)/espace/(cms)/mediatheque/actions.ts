'use server';

import { refresh } from 'next/cache';
import { redirect } from 'next/navigation';
import { audit } from '@/lib/auth/request';
import { checkUser, requireUser } from '@/lib/auth/session';
import { removePhoto } from '@/lib/cms/files';
import { oneOf, readForm, type FormState } from '@/lib/cms/form';
import { findPhotoUses, isUploaded, photoName, PHOTOS_PATH } from '@/lib/cms/photos';
import { getPrisma } from '@/lib/db';
import t from '@/locales/fr/cms.json';

export async function savePhoto(id: string, _: FormState, form: FormData): Promise<FormState> {
  const { values, errors } = readForm(form, {
    titleFr: { max: 120, optional: true }, folder: { max: 20, check: oneOf(t.media.folders) },
    altFr: { max: 250, optional: true }, altEn: { max: 250, optional: true },
  });
  const user = await checkUser('editor');
  if (typeof user === 'string') return { status: user, values };
  if (errors) return { status: 'invalid', errors, values };
  try {
    const { mediaAsset } = getPrisma();
    const photo = await mediaAsset.findUniqueOrThrow({ where: { id: String(id) } });
    if (Object.entries(values).every(([name, value]) => photo[name as keyof typeof values] === value)) return { status: 'unchanged', values };
    const saved = await mediaAsset.update({ where: { id: photo.id }, data: values });
    await audit({ username: user.username, entity: 'media', entityId: photo.id, action: 'MEDIA_EDIT', details: photoName(saved) });
  } catch (error) {
    console.error('Photo not saved:', error);
    return { status: 'failed', values };
  }
  // The page's title is the photo's name.
  refresh();
  return { status: 'saved', values };
}

/** The photos chosen: one, or a selection of the list. Never more than a page. */
const readIds = (form: FormData) => String(form.get('ids') ?? '').split(',').filter(Boolean).slice(0, 100);

/** Only uploaded photos can be private, and never one that a page shows. */
export async function setPrivacy(form: FormData) {
  const user = await requireUser('editor');
  const isPrivate = form.get('private') === '1';
  const { mediaAsset } = getPrisma();
  const [photos, usesOf] = await Promise.all([
    mediaAsset.findMany({ where: { id: { in: readIds(form) }, isPrivate: !isPrivate } }), findPhotoUses(),
  ]);
  for (const photo of photos) {
    if (isPrivate && (!isUploaded(photo) || usesOf(photo).length)) continue;
    await mediaAsset.updateMany({ where: { id: photo.id }, data: { isPrivate } });
    await audit({ username: user.username, entity: 'media', entityId: photo.id, action: isPrivate ? 'MEDIA_PRIVATE' : 'MEDIA_PUBLISH', details: photoName(photo) });
  }
  refresh();
}

/** Permanent. A photo still used somewhere is kept, whatever the browser sent. */
export async function deletePhotos(form: FormData) {
  const user = await requireUser('editor');
  const { mediaAsset } = getPrisma();
  const [photos, usesOf] = await Promise.all([mediaAsset.findMany({ where: { id: { in: readIds(form) } } }), findPhotoUses()]);
  for (const photo of photos) {
    if (usesOf(photo).length) continue;
    const { count } = await mediaAsset.deleteMany({ where: { id: photo.id } });
    if (!count) continue;
    if (isUploaded(photo)) await removePhoto(photo.filename);
    await audit({ username: user.username, entity: 'media', entityId: photo.id, action: 'MEDIA_DELETE', details: photoName(photo) });
  }
  if (!form.get('stay')) redirect(PHOTOS_PATH);
  refresh();
}
