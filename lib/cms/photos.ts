import 'server-only';
import type { MediaAsset } from '@/generated/prisma/client';
import { getPrisma } from '@/lib/db';
import t from '@/locales/fr/cms.json';
import { PHOTO_URL } from './files';

export const PHOTOS_PATH = '/espace/mediatheque';

type Place = keyof typeof t.media.places;
export interface PhotoUse { place: Place; name: string }
type PhotoNames = Pick<MediaAsset, 'filename' | 'url' | 'optimizedUrl' | 'thumbnailUrl'>;

/** Photos the pages' own code shows, wherever they are stored. */
const IN_CODE = [
  'medical-logo-1.png', 'logo-blanc.png', 'prof-cliniques-hero.webp', 'Modern-Medical-Concept-Team-Portrait.webp',
  // Covers of the events without a photo: lib/events.ts
  'tecar-session.webp', 'inbody-970s-showroom.webp', 'equipment-room.webp', 'product-madup-pro.webp', 'product-lojer-manuthera.png',
  'brand-zamar-hero.webp', 'brand-omeo-hero.webp', 'product-proicon-ems.webp',
];

const baseName = (url: string) => url.split('/').pop() ?? '';

function decoded(file: string) {
  try {
    return decodeURIComponent(file);
  } catch {
    return file;
  }
}

/**
 * Where each photo is used, read from the content itself each time: a stored list would end up wrong.
 * A photo is recognised by the name of any of its files, in any field, even inside an article's text.
 */
export async function findPhotoUses(): Promise<(photo: PhotoNames) => PhotoUse[]> {
  const db = getPrisma();
  const [articles, events, brands, products, professions, references, faq, pages, sliders, settings, categories] = await Promise.all([
    db.article.findMany(), db.event.findMany(), db.brand.findMany(), db.product.findMany(), db.profession.findMany(), db.reference.findMany(),
    db.faqItem.findMany(), db.page.findMany(), db.slider.findMany(), db.siteConfig.findMany(), db.category.findMany(),
  ]);
  const uses = new Map<string, PhotoUse[]>();
  const add = (place: Place, name: string, content: unknown) => {
    const found = JSON.stringify(content).matchAll(/[^/"'\\\s?#()<>=;]+\.(?:webp|png|jpe?g|avif|svg|gif)/gi);
    for (const file of new Set([...found].map(([match]) => decoded(match)))) {
      uses.set(file, [...(uses.get(file) ?? []), { place, name }]);
    }
  };
  for (const row of articles) add('article', row.titleFr, row);
  for (const row of events) add('event', row.titleFr, row);
  for (const row of brands) add('brand', row.name, row);
  for (const row of products) add('product', row.nameFr, row);
  for (const row of professions) add('profession', row.nameFr, row);
  for (const row of references) add('testimonial', row.name, row);
  for (const row of faq) add('page', row.questionFr, row);
  for (const row of pages) add('page', row.titleFr, row);
  for (const row of sliders) add('page', row.nameFr, row);
  for (const row of categories) add('product', row.nameFr, row);
  for (const row of settings) add('settings', row.key === 'homepage' ? t.media.homePage : t.media.siteSettings, row.data);
  for (const file of IN_CODE) uses.set(file, [...(uses.get(file) ?? []), { place: 'code', name: t.media.codeUse }]);

  return ({ filename, url, optimizedUrl, thumbnailUrl }) => {
    const names = new Set([filename, ...[url, optimizedUrl, thumbnailUrl].flatMap((address) => (address ? [baseName(address)] : []))]);
    const found = [...names].flatMap((name) => uses.get(name) ?? []);
    return found.filter((use, index) => found.findIndex(({ place, name }) => place === use.place && name === use.name) === index);
  };
}

/** Uploaded photos can be private. The older ones are files of the site itself, always public. */
export const isUploaded = ({ url }: Pick<MediaAsset, 'url'>) => url.startsWith(PHOTO_URL);

export const photoName = ({ titleFr, originalName }: Pick<MediaAsset, 'titleFr' | 'originalName'>) => titleFr || originalName;
