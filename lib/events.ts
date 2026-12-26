import type { Event } from '@/generated/prisma/client';
import { cacheContent } from './cache';
import { getPrisma } from './db';
import { eventDateLabel, eventEnd } from './event-dates';

const MONTHS: [RegExp, number][] = [
  [/^jan/, 0], [/^(fev|feb)/, 1], [/^mar/, 2], [/^(avr|apr)/, 3], [/^(mai|may)/, 4], [/^(juin|jun)/, 5],
  [/^(juil|jul)/, 6], [/^(aou|aug)/, 7], [/^sep/, 8], [/^oct/, 9], [/^nov/, 10], [/^dec/, 11],
];

/**
 * Article dates are free text ("16 & 17 Mai 2026", "25 au 27 Septembre 2026").
 * Returns the end of the last "day month year" found (Tunis time, UTC+1), or null.
 */
export function parseLabelDate(label: string | null | undefined): number | null {
  if (!label) return null;
  const text = label.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  let result: number | null = null;
  for (const [, day, name, year] of text.matchAll(/(\d{1,2})(?:er)?\s+([a-z]{3,})\.?\s+(\d{4})/g)) {
    const month = MONTHS.find(([re]) => re.test(name))?.[1];
    if (month !== undefined) result = Date.UTC(Number(year), month, Number(day), 23);
  }
  return result;
}

/** Sort key for articles: the displayed date wins over publishedAt, which may be an import date. */
export const articleTime = (a: { publishedDateLabelFr: string; publishedAt: Date | null }) =>
  parseLabelDate(a.publishedDateLabelFr) ?? a.publishedAt?.getTime() ?? 0;

const MEDIA = '/api/media/file/originals';
const EVENT_MEDIA = '/media/events';

/** Temporary covers for events without a photo, by brand (photos from the legacy site). */
const BRAND_COVERS: Record<string, { url: string; altFr: string; altEn: string }> = {
  'human tecar': { url: `${EVENT_MEDIA}/tecar-session.webp`, altFr: 'Séance de técarthérapie du genou', altEn: 'Tecar therapy session on a knee' },
  'mad-up': { url: `${MEDIA}/product-madup-pro.webp`, altFr: 'Appareil Mad-Up Pro', altEn: 'Mad-Up Pro device' },
  inbody: { url: `${EVENT_MEDIA}/inbody-970s-showroom.webp`, altFr: 'InBody 970S en showroom', altEn: 'InBody 970S in a showroom' },
  lojer: { url: `${MEDIA}/product-lojer-manuthera.png`, altFr: 'Table Lojer Manuthera', altEn: 'Lojer Manuthera table' },
  zamar: { url: `${MEDIA}/brand-zamar-hero.webp`, altFr: 'Appareil Zamar', altEn: 'Zamar device' },
  omeoenergetica: { url: `${MEDIA}/brand-omeo-hero.webp`, altFr: 'Appareil Omeoenergetica', altEn: 'Omeoenergetica device' },
  'pro-icon': { url: `${MEDIA}/product-proicon-ems.webp`, altFr: 'Équipement PRO-icon', altEn: 'PRO-icon equipment' },
};

/** Used when the event has no brand: several brands' equipment together. */
const DEFAULT_COVER = {
  url: `${EVENT_MEDIA}/equipment-room.webp`,
  altFr: 'Équipements de rééducation et de mesure Medical Concept',
  altEn: 'Medical Concept rehabilitation and measurement equipment',
};

function eventCover(e: { imageUrl: string | null; imageAltFr: string | null; imageAltEn: string | null; brandRelated: string | null }) {
  if (e.imageUrl) return { imageUrl: e.imageUrl, imageAltFr: e.imageAltFr ?? '', imageAltEn: e.imageAltEn ?? '' };
  const cover = BRAND_COVERS[e.brandRelated?.trim().toLowerCase() ?? ''] ?? DEFAULT_COVER;
  return { imageUrl: cover.url, imageAltFr: cover.altFr, imageAltEn: cover.altEn };
}

export interface EventItem {
  id: string;
  titleFr: string;
  titleEn: string;
  typeFr: string;
  typeEn: string;
  dateFr: string;
  dateEn: string;
  descriptionFr: string;
  descriptionEn: string;
  imageUrl: string;
  imageAltFr: string;
  imageAltEn: string;
  /** False when the photo is only the usual one of the brand. */
  hasOwnPhoto: boolean;
  locationFr: string;
  locationEn: string;
  durationFr: string;
  durationEn: string;
  priceFr: string;
  priceEn: string;
  instructor: string;
  seatsLeft: number | null;
  ctaLabelFr: string;
  ctaLabelEn: string;
  ctaUrl: string;
  /** Set when the event has its own article page. */
  article: { slugFr: string; slugEn: string } | null;
}

/** An event as visitors see it. */
export function toEventItem(e: Event): EventItem {
  return {
    id: e.id,
    titleFr: e.titleFr, titleEn: e.titleEn,
    typeFr: e.badgeFr || e.typeFr, typeEn: e.badgeEn || e.typeEn,
    dateFr: eventDateLabel(e, 'fr'), dateEn: eventDateLabel(e, 'en'),
    descriptionFr: e.descriptionFr, descriptionEn: e.descriptionEn,
    ...eventCover(e), hasOwnPhoto: Boolean(e.imageUrl),
    locationFr: e.locationFr, locationEn: e.locationEn,
    durationFr: e.durationFr ?? '', durationEn: e.durationEn ?? '',
    priceFr: e.priceFr ?? '', priceEn: e.priceEn ?? '',
    instructor: e.instructor ?? '', seatsLeft: e.seatsLeft,
    ctaLabelFr: e.ctaLabelFr ?? '', ctaLabelEn: e.ctaLabelEn ?? '', ctaUrl: e.ctaUrl ?? '',
    article: null,
  };
}

/** Over once its last day has ended. Without a date yet, it is still to come. */
export function isPastEvent(e: Pick<Event, 'dateStart' | 'dateEnd'>, now = Date.now()) {
  const end = eventEnd(e);
  return end !== null && end < now;
}

/**
 * Events from the CMS plus event-type articles, split by their actual date:
 * an event moves to "past" on its own once it is over.
 */
export async function getEventsTimeline(): Promise<{ upcoming: EventItem[]; past: EventItem[] }> {
  'use cache';
  cacheContent();
  const prisma = getPrisma();
  const [events, articles] = await Promise.all([
    prisma.event.findMany({ where: { status: 'published' }, orderBy: { order: 'asc' } }),
    prisma.article.findMany({
      where: { status: 'published', deletedAt: null, type: { in: ['event', 'congres'] } },
      orderBy: { order: 'asc' },
    }),
  ]);
  const now = Date.now();

  const rows: { item: EventItem; time: number | null; isPast: boolean }[] = [];
  for (const e of events) {
    rows.push({
      time: eventEnd(e),
      isPast: isPastEvent(e, now),
      item: toEventItem(e),
    });
  }
  for (const a of articles) {
    // metaFr holds the full range ("17-18 Octobre 2026"), the label only the first day.
    const time = parseLabelDate(a.metaFr) ?? articleTime(a);
    rows.push({
      time,
      isPast: time < now,
      item: {
        id: `article-${a.id}`,
        titleFr: a.titleFr, titleEn: a.titleEn,
        typeFr: a.type === 'congres' ? 'Congrès' : 'Événement',
        typeEn: a.type === 'congres' ? 'Congress' : 'Event',
        dateFr: a.publishedDateLabelFr, dateEn: a.publishedDateLabelEn,
        descriptionFr: a.subtitleFr, descriptionEn: a.subtitleEn,
        imageUrl: a.coverImageUrl || a.imageUrl, imageAltFr: a.imageAltFr, imageAltEn: a.imageAltEn, hasOwnPhoto: Boolean(a.coverImageUrl || a.imageUrl),
        locationFr: '', locationEn: '', durationFr: '', durationEn: '', priceFr: '', priceEn: '',
        instructor: '', seatsLeft: null, ctaLabelFr: '', ctaLabelEn: '', ctaUrl: '',
        article: { slugFr: a.slugFr, slugEn: a.slugEn },
      },
    });
  }

  const upcoming = rows.filter((r) => !r.isPast).sort((a, b) => (a.time ?? Infinity) - (b.time ?? Infinity) || 0);
  const past = rows.filter((r) => r.isPast).sort((a, b) => (b.time ?? 0) - (a.time ?? 0));
  return { upcoming: upcoming.map((r) => r.item), past: past.map((r) => r.item) };
}
