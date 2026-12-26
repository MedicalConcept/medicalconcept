import 'server-only';
import type { Event } from '@/generated/prisma/client';
import { isDay, isTime } from '@/lib/event-dates';
import t from '@/locales/fr/cms.json';
import { both, findPhotos, isLink } from './content';
import { readForm, type FieldRule } from './form';

export const EVENTS_PATH = '/espace/evenements';

const TEXTS = ['title', 'type', 'location', 'duration', 'description', 'imageAlt', 'ctaLabel'] as const;
type TextName = `${(typeof TEXTS)[number]}${'Fr' | 'En'}`;
const NAMES = TEXTS.flatMap((name) => [`${name}Fr`, `${name}En`] as TextName[]);

/** An event as the editor's fields: only what visitors see. */
export function eventValues(event: Event): Record<string, string> {
  return {
    ...Object.fromEntries(NAMES.map((name) => [name, event[name] ?? ''])),
    // The badge, when there is one, is what the site shows as the type.
    typeFr: event.badgeFr || event.typeFr, typeEn: event.badgeEn || event.typeEn,
    dateStart: event.dateStart, dateEnd: event.dateEnd, startTime: event.startTime,
    photo: event.imageUrl ?? '', brandRelated: event.brandRelated ?? '', instructor: event.instructor ?? '',
    seatsLeft: event.seatsLeft?.toString() ?? '', ctaUrl: event.ctaUrl ?? '',
  };
}

const isEventDay: FieldRule['check'] = (value) => (isDay(value) ? null : 'day');

function eventRules(publish: boolean): Record<string, FieldRule> {
  const optional = !publish;
  return {
    ...both('title', { max: 200 }), ...both('type', { max: 80, optional }),
    dateStart: { max: 10, optional, check: isEventDay }, dateEnd: { max: 10, optional: true, check: isEventDay },
    startTime: { max: 5, optional: true, check: (value) => (isTime(value) ? null : 'time') },
    ...both('location', { max: 200, optional: true }), ...both('duration', { max: 120, optional: true }), ...both('description', { max: 2000, optional }),
    ...both('imageAlt', { max: 250, optional: true }), ...both('ctaLabel', { max: 60, optional: true }),
    ctaUrl: { max: 300, optional: true, check: isLink }, photo: { max: 300, optional: true }, brandRelated: { max: 80, optional: true },
    instructor: { max: 120, optional: true }, seatsLeft: { max: 4, optional: true, check: (value) => (/^\d+$/.test(value) ? null : 'number') },
  };
}

/** The fields of the form, with the checks that need several of them. */
export function readEvent(form: FormData, publish: boolean) {
  const { values, errors: found } = readForm(form, eventRules(publish));
  const errors = { ...found };
  if (!values.dateStart && (values.dateEnd || values.startTime)) errors.dateStart ??= t.form.errors.required;
  // Both are written year first: the order of the texts is the order of the days.
  if (values.dateStart && values.dateEnd && values.dateEnd < values.dateStart) errors.dateEnd ??= t.form.errors.dayOrder;
  return { values, errors };
}

export function eventData(values: Record<string, string>, photo?: { altFr: string; altEn: string }) {
  return {
    ...(Object.fromEntries(NAMES.map((name) => [name, values[name]])) as Record<TextName, string>),
    imageAltFr: values.imageAltFr || photo?.altFr || '', imageAltEn: values.imageAltEn || photo?.altEn || '',
    dateStart: values.dateStart, dateEnd: values.dateEnd, startTime: values.startTime,
    badgeFr: null, badgeEn: null, imageUrl: values.photo || null, brandRelated: values.brandRelated || null,
    instructor: values.instructor || null, seatsLeft: values.seatsLeft ? Number(values.seatsLeft) : null, ctaUrl: values.ctaUrl || null,
  };
}

/** The event as the form describes it now, for the live preview. */
export async function eventFromForm(form: FormData, before: Event): Promise<Event> {
  const { values, errors } = readEvent(form, false);
  for (const name of ['ctaUrl', 'seatsLeft', 'dateStart', 'dateEnd', 'startTime']) if (errors[name]) values[name] = '';
  const photo = values.photo ? (await findPhotos([values.photo])).get(values.photo) : undefined;
  if (!photo && values.photo !== before.imageUrl) values.photo = '';
  return { ...before, ...eventData(values, photo) };
}

export const eventMissingEnglish = (event: Event) =>
  (['title', 'type', 'location', 'description'] as const).some((name) => event[`${name}Fr`] && !event[`${name}En`]);
