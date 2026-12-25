'use server';

import { refresh } from 'next/cache';
import { redirect } from 'next/navigation';
import { MessageStatus } from '@/generated/prisma/enums';
import { audit } from '@/lib/auth/request';
import { checkUser, requireUser } from '@/lib/auth/session';
import { readForm, type FormState } from '@/lib/cms/form';
import { REQUESTS_PATH } from '@/lib/cms/requests';
import { getPrisma } from '@/lib/db';

/** Sent by the page once it is really on screen, so a link loaded in advance never marks anything as read. */
export async function markRead(id: string) {
  if (typeof await checkUser('admin') === 'string') return;
  const { count } = await getPrisma().message.updateMany({ where: { id: String(id), status: 'unread' }, data: { status: 'read' } });
  if (count) refresh();
}

/** From the list (`stay`), the same filtered list is shown again; from a request, archiving goes back to the list. */
export async function setStatus(form: FormData) {
  const user = await requireUser('admin');
  const id = String(form.get('id'));
  const status = Object.values(MessageStatus).find((value) => value === form.get('status'));
  const { message } = getPrisma();
  const request = await message.findUnique({ where: { id }, select: { referenceId: true, status: true } });
  if (!request || !status) redirect(REQUESTS_PATH);
  if (request.status !== status) {
    await message.update({ where: { id }, data: { status } });
    // Marking as read isn't logged, as when a request is opened.
    const action =
      status === 'archived' ? 'REQUEST_ARCHIVE' : request.status === 'archived' ? 'REQUEST_RESTORE' : status === 'unread' ? 'REQUEST_UNREAD' : null;
    if (action) await audit({ username: user.username, entity: 'request', entityId: id, action, details: request.referenceId });
  }
  if (status !== 'read' && !form.get('stay')) redirect(REQUESTS_PATH);
  refresh();
}

export async function saveNotes(id: string, _: FormState, form: FormData): Promise<FormState> {
  const { values, errors } = readForm(form, { notes: { max: 5000, optional: true } });
  const user = await checkUser('admin');
  if (typeof user === 'string') return { status: user, values };
  if (errors) return { status: 'invalid', errors, values };
  try {
    const { message } = getPrisma();
    const request = await message.findUniqueOrThrow({ where: { id: String(id) }, select: { referenceId: true, adminNotes: true } });
    if ((request.adminNotes ?? '') === values.notes) return { status: 'unchanged', values };
    await message.update({ where: { id: String(id) }, data: { adminNotes: values.notes || null } });
    await audit({ username: user.username, entity: 'request', entityId: String(id), action: 'REQUEST_NOTES', details: request.referenceId });
  } catch (error) {
    console.error('Notes not saved:', error);
    return { status: 'failed', values };
  }
  return { status: 'saved', values };
}
