'use server';

import { randomInt } from 'node:crypto';
import { refresh } from 'next/cache';
import { redirect } from 'next/navigation';
import { FormCategory, MessageStatus, RequestSource } from '@/generated/prisma/enums';
import { audit } from '@/lib/auth/request';
import { checkUser, requireUser } from '@/lib/auth/session';
import { isEmail, oneOf, readForm, type FieldRule, type FormState } from '@/lib/cms/form';
import { REQUESTS_PATH } from '@/lib/cms/requests';
import { getPrisma } from '@/lib/db';
import { CONTACT_RULES } from '@/lib/validation/contact-rules';
import { SAV_RULES, SAV_URGENCIES } from '@/lib/validation/sav-rules';
import t from '@/locales/fr/cms.json';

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

const { fields, categories, teamSources, languages, channels } = t.requests;

/** As tolerant as the website's own form, so any number received there can be saved again. */
const isAnyPhone = (value: string) => (/^\+?[\d\s().-]+$/.test(value) && value.replace(/\D/g, '').length >= CONTACT_RULES.phoneMinDigits ? null : 'phone');

const RULES: Record<string, FieldRule> = {
  fullName: { max: CONTACT_RULES.fullNameMax },
  company: { max: SAV_RULES.companyMax, optional: true },
  phone: { max: CONTACT_RULES.phoneMax, optional: true, check: isAnyPhone },
  email: { max: CONTACT_RULES.emailMax, optional: true, check: isEmail },
  profession: { max: CONTACT_RULES.professionMax, optional: true },
  city: { max: CONTACT_RULES.cityMax, optional: true },
  device: { max: SAV_RULES.productMax, optional: true },
  category: { max: 20, check: oneOf(categories) },
};
const SAV_ONLY: Record<string, FieldRule> = {
  serialNumber: { max: SAV_RULES.serialMax, optional: true },
  urgency: { max: 20, check: (value) => (SAV_URGENCIES.some((urgency) => urgency === value) ? null : 'choice') },
};
const BROCHURE_ONLY: Record<string, FieldRule> = {
  brochureLocale: { max: 5, check: oneOf(languages) },
  brochureChannel: { max: 20, check: oneOf(channels) },
};
/** Never read for a request sent from the website: its source is known, and the visitor's words stay as written. */
const TEAM_ONLY: Record<string, FieldRule> = {
  source: { max: 20, check: oneOf(teamSources) },
  message: { max: CONTACT_RULES.messageMax, optional: true },
};

function readRequest(form: FormData, extra: Record<string, FieldRule>) {
  const category = form.get('category');
  const { values, errors: found } = readForm(form, {
    ...RULES, ...(category === 'SAV' && SAV_ONLY), ...(category === 'BROCHURE' && BROCHURE_ONLY), ...extra,
  });
  const errors = { ...found };
  if (!values.phone && !values.email) errors.phone = t.form.errors.phoneOrEmail;
  // Everything typed goes back to the form after an error, even fields this type of request doesn't use.
  const typed = Object.fromEntries([...form].filter(([name, value]) => typeof value === 'string' && !name.startsWith('$')).map(([name, value]) => [name, String(value).slice(0, 10000)]));
  const { category: formCategory, source, notes, ...texts } = values;
  const data = {
    ...Object.fromEntries(Object.entries(texts).map(([name, value]) => [name, name === 'message' || name === 'fullName' ? value : value || null])),
    fullName: texts.fullName,
    formCategory: formCategory as FormCategory,
    ...(source && { source: source as RequestSource }),
    ...(notes && { adminNotes: notes }),
  };
  return { data, errors: Object.keys(errors).length ? errors : null, typed: { ...typed, ...values } };
}

export async function createRequest(_: FormState, form: FormData): Promise<FormState> {
  const { data, errors, typed: values } = readRequest(form, { ...TEAM_ONLY, notes: { max: 5000, optional: true } });
  const user = await checkUser('admin');
  if (typeof user === 'string') return { status: user, values };
  if (errors) return { status: 'invalid', errors, values };
  let id: string;
  try {
    const day = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const referenceId = `${data.formCategory === 'SAV' ? 'SAV' : 'MC'}-${day}-${randomInt(100000, 1000000)}`;
    // Whoever adds it already knows about it.
    ({ id } = await getPrisma().message.create({ data: { ...data, referenceId, status: 'read', createdBy: user.username }, select: { id: true } }));
    await audit({ username: user.username, entity: 'request', entityId: id, action: 'REQUEST_CREATE', details: referenceId });
  } catch (error) {
    console.error('Request not created:', error);
    return { status: 'failed', values };
  }
  redirect(`${REQUESTS_PATH}/${id}`);
}

export async function updateRequest(id: string, _: FormState, form: FormData): Promise<FormState> {
  const { message } = getPrisma();
  const user = await checkUser('admin');
  const stored = typeof user === 'string' ? null : await message.findUnique({ where: { id: String(id) } });
  const { data, errors, typed: values } = readRequest(form, stored?.source === 'website' ? {} : TEAM_ONLY);
  if (typeof user === 'string') return { status: user, values };
  if (!stored) return { status: 'failed', values };
  if (errors) return { status: 'invalid', errors, values };
  try {
    const changed = Object.entries(data).filter(([name, value]) => stored[name as keyof typeof stored] !== value).map(([name]) => name);
    if (!changed.length) return { status: 'unchanged', values };
    await message.update({ where: { id: stored.id }, data });
    // Which fields changed, never their content: the history outlives the request.
    const names = changed.map((name) => fields[(name === 'fullName' ? 'name' : name === 'formCategory' ? 'category' : name) as 'name']);
    await audit({ username: user.username, entity: 'request', entityId: stored.id, action: 'REQUEST_EDIT', details: `${stored.referenceId} : ${names.join(', ')}` });
  } catch (error) {
    console.error('Request not saved:', error);
    return { status: 'failed', values };
  }
  redirect(`${REQUESTS_PATH}/${stored.id}`);
}

/** Permanent, so only for a request already archived. The history keeps its reference and nothing about the person. */
export async function deleteRequest(form: FormData) {
  const user = await requireUser('admin');
  const { message } = getPrisma();
  const request = await message.findFirst({ where: { id: String(form.get('id')), status: 'archived' }, select: { id: true, referenceId: true } });
  if (request) {
    const { count } = await message.deleteMany({ where: { id: request.id, status: 'archived' } });
    if (count) await audit({ username: user.username, entity: 'request', entityId: request.id, action: 'REQUEST_DELETE', details: request.referenceId });
  }
  if (!form.get('stay')) redirect(REQUESTS_PATH);
  refresh();
}
