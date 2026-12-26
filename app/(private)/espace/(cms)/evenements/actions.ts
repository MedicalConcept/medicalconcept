'use server';

import { refresh, updateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import { Prisma } from '@/generated/prisma/client';
import { audit } from '@/lib/auth/request';
import { checkUser, requireUser } from '@/lib/auth/session';
import { CONTENT_TAG } from '@/lib/cache';
import { PREVIEW_PATH } from '@/lib/cms/articles';
import { findPhotos, sameValues, versionOf, withDraft } from '@/lib/cms/content';
import { eventData, EVENTS_PATH, eventValues, readEvent } from '@/lib/cms/events';
import { readForm, type FormState } from '@/lib/cms/form';
import { getPrisma } from '@/lib/db';
import t from '@/locales/fr/cms.json';

/** Only a title: the rest is written in the editor, on a draft that already exists. */
export async function createEvent(_: FormState, form: FormData): Promise<FormState> {
  const { values, errors } = readForm(form, { titleFr: { max: 200 }, titleEn: { max: 200, optional: true } });
  const user = await checkUser('editor');
  if (typeof user === 'string') return { status: user, values };
  if (errors) return { status: 'invalid', errors, values };
  let id: string;
  try {
    ({ id } = await getPrisma().event.create({ data: { ...values, status: 'draft' } }));
    await audit({ username: user.username, entity: 'event', entityId: id, action: 'EVENT_CREATE', details: values.titleFr });
  } catch (error) {
    console.error('Event not created:', error);
    return { status: 'failed', values };
  }
  redirect(`${EVENTS_PATH}/${id}`);
}

/** Saves a draft or publishes, like saveArticle(). */
export async function saveEvent(id: string, _: FormState, form: FormData): Promise<FormState> {
  const intent = form.get('intent');
  const publish = intent === 'publish';
  const { values: typed, errors: found } = readEvent(form, publish);
  const values: Record<string, string> = { ...typed, version: String(form.get('version') ?? '').slice(0, 16) };
  const user = await checkUser('editor');
  if (typeof user === 'string') return { status: user, values };

  try {
    const { event, brand } = getPrisma();
    const row = await event.findUniqueOrThrow({ where: { id: String(id) } });
    const before = eventValues(withDraft(row));
    if (values.version !== versionOf(before)) return { status: 'conflict', values };

    const errors = { ...found };
    const photo = values.photo ? (await findPhotos([values.photo])).get(values.photo) : undefined;
    if (values.photo && !photo && values.photo !== before.photo) errors.photo = t.form.errors.photo;
    if (values.brandRelated && values.brandRelated !== before.brandRelated && !(await brand.count({ where: { name: values.brandRelated } }))) errors.brandRelated = t.form.errors.choice;
    if (Object.keys(errors).length) return { status: 'invalid', errors, values };

    const isLive = row.status === 'published';
    const preview = intent === 'preview' ? `${PREVIEW_PATH}/evenements/${row.id}` : undefined;
    const same = sameValues(values, before);
    if (same && (publish ? isLive && !row.draft : true)) return preview ? { status: 'saved', values, preview, message: t.form.draftSaved } : { status: 'unchanged', values };

    const data = eventData(values, photo);
    const { count } = await event.updateMany({
      where: { id: row.id, updatedAt: row.updatedAt },
      data: !publish && isLive ? { draft: data } : { ...data, draft: Prisma.DbNull, ...(publish && { status: 'published' as const }) },
    });
    if (!count) return { status: 'conflict', values };
    await audit({ username: user.username, entity: 'event', entityId: row.id, action: publish ? 'EVENT_PUBLISH' : 'EVENT_DRAFT', details: data.titleFr });

    values.version = versionOf(eventValues(withDraft(await event.findUniqueOrThrow({ where: { id: row.id } }))));
    if (publish) updateTag(CONTENT_TAG);
    refresh();
    return { status: 'saved', values, preview, message: publish ? t.form.published : t.form.draftSaved };
  } catch (error) {
    console.error('Event not saved:', error);
    return { status: 'failed', values };
  }
}

const find = (form: FormData) => getPrisma().event.findUnique({ where: { id: String(form.get('id')) } });

export async function unpublishEvent(form: FormData) {
  const user = await requireUser('editor');
  const row = await find(form);
  if (row?.status === 'published') {
    await getPrisma().event.updateMany({ where: { id: row.id }, data: { status: 'draft' } });
    await audit({ username: user.username, entity: 'event', entityId: row.id, action: 'EVENT_UNPUBLISH', details: row.titleFr });
    updateTag(CONTENT_TAG);
  }
  refresh();
}

/** Back to the published version. */
export async function discardEvent(form: FormData) {
  const user = await requireUser('editor');
  const row = await find(form);
  if (row?.draft && row.status === 'published') {
    await getPrisma().event.updateMany({ where: { id: row.id }, data: { draft: Prisma.DbNull } });
    await audit({ username: user.username, entity: 'event', entityId: row.id, action: 'EVENT_DISCARD', details: row.titleFr });
  }
  // Not the editor: its form would still hold the abandoned texts.
  redirect(EVENTS_PATH);
}

/** Permanent, and only for what is no longer on the site. */
export async function deleteEvent(form: FormData) {
  const user = await requireUser('editor');
  const row = await find(form);
  if (row && (await getPrisma().event.deleteMany({ where: { id: row.id, status: { not: 'published' } } })).count) {
    await audit({ username: user.username, entity: 'event', entityId: row.id, action: 'EVENT_DELETE', details: row.titleFr });
  }
  redirect(EVENTS_PATH);
}
