import 'server-only';
import { Prisma, type Article } from '@/generated/prisma/client';
import { articleCategories } from '@/lib/articles';
import { getPrisma } from '@/lib/db';
import t from '@/locales/fr/cms.json';
import { blockData, blockPhotoFields, blockValues, cleanTexts, isBlockUntranslated, readShape, shapeRules, type Shape } from './blocks';
import { both, findPhotos, isLink, lines } from './content';
import { slugify } from './files';
import { oneOf, readForm, type FieldRule } from './form';

export const ARTICLES_PATH = '/espace/articles';
export const PREVIEW_PATH = '/espace/apercu';

type Values = Record<string, string>;
type Texts = Record<string, unknown>;
const text = (value: unknown) => (typeof value === 'string' ? value : '');

/** Some messages from the old site are stored already encoded for an address. */
function readable(value: string) {
  try {
    return /%[0-9A-F]{2}/i.test(value) ? decodeURIComponent(value) : value;
  } catch {
    return value;
  }
}

/** The blue banner that ends the page. Names of the form's fields, and where each text is stored. */
const BANNER = { bannerTitle: 'title', bannerDescription: 'description', bannerButtonText: 'buttonText', bannerWhatsappMsg: 'whatsappMsg' };
const PLAIN = ['title', 'subtitle', 'imageAlt', 'badge', 'meta', 'sidebarTitle', 'seoTitle', 'seoDescription'] as const;
const LANGUAGES = ['Fr', 'En'] as const;
export const NEW_CATEGORY = '+';

/** An article as the editor's fields. Lists such as `sections` hold the keys of their items, in order. */
export function articleValues(article: Article): Values {
  const row = article as unknown as Texts;
  const values: Values = {
    type: article.type, photo: article.coverImageUrl || article.imageUrl, date: article.publishedAt?.toISOString().slice(0, 10) ?? '',
    slugFr: article.slugFr, slugEn: article.slugEn, featured: article.featured ? '1' : '', ogImage: article.ogImage ?? '',
    tagsFr: article.tagsFr.join('\n'), tagsEn: article.tagsEn.join('\n'),
  };
  const [main = '', ...others] = articleCategories(article, 'fr').map(({ key }) => key);
  Object.assign(values, { mainCategory: main, otherCategories: others.join('\n'), newCategoryFr: '', newCategoryEn: '' });
  for (const name of PLAIN) for (const language of LANGUAGES) values[name + language] = text(row[name + language]);
  for (const index of [0, 1, 2]) values[`related${index + 1}`] = article.relatedSlugs[index] ?? '';
  const banner = (row.bottomBanner ?? {}) as Texts;
  for (const [field, name] of Object.entries(BANNER)) for (const language of LANGUAGES) values[field + language] = readable(text(banner[name + language]));
  values.bannerButtonUrl = text(banner.buttonUrl);
  Object.assign(values, blockValues(article.blocks));
  return values;
}

const isDate: FieldRule['check'] = (value) => (/^20\d\d-\d\d-\d\d$/.test(value) && new Date(value).toJSON()?.startsWith(value) ? null : 'date');

/** A draft only needs a title. Publishing needs everything the public pages show. */
export function articleRules(form: FormData, shape: Shape, publish: boolean): Record<string, FieldRule> {
  const optional = !publish;
  const rules: Record<string, FieldRule> = {
    type: { max: 20, check: oneOf(t.articles.types) },
    ...both('title', { max: 160 }), ...both('subtitle', { max: 400, optional }),
    photo: { max: 300, optional }, ...both('imageAlt', { max: 250, optional: true }),
    date: { max: 10, optional, check: isDate }, mainCategory: { max: 60, optional }, otherCategories: { max: 600, optional: true },
    ...both('newCategory', { max: 60, optional: form.get('mainCategory') !== NEW_CATEGORY }),
    ...both('tags', { max: 1500, optional: true }), featured: { max: 1, optional: true },
    ...both('badge', { max: 80, optional: true }), ...both('meta', { max: 200, optional: true }), ...both('sidebarTitle', { max: 80, optional: true }),
    slugFr: { max: 120, optional: true }, slugEn: { max: 120, optional: true },
    ...both('seoTitle', { max: 160, optional: true }), ...both('seoDescription', { max: 400, optional: true }),
    ...Object.fromEntries([1, 2, 3].map((index) => [`related${index}`, { max: 160, optional: true }])),
    ogImage: { max: 300, optional: true }, bannerButtonUrl: { max: 300, optional: true, check: isLink },
    ...Object.assign({}, ...Object.keys(BANNER).map((field) => both(field, { max: 600, optional: true }))),
    ...shapeRules(shape, publish),
  };
  return rules;
}

/** Every address of the photos a form asks for, by field. */
export const photoFields = (values: Values, shape: Shape) =>
  ['photo', 'ogImage', ...blockPhotoFields(shape)].filter((name) => values[name]).map((name) => [name, values[name]] as const);

/** Those already in the article: kept even if the library no longer knows them. */
export const storedPhotos = (values: Values) => new Set(Object.keys(values).filter((name) => /^(photo|ogImage|blocks\..+\.url)$/.test(name)).map((name) => values[name]));

/** Categories in use, French name to English name. */
export async function categoryNames() {
  const rows = await getPrisma().article.findMany({ select: { categoryFr: true, categoryEn: true, categoriesFr: true, categoriesEn: true } });
  const found = new Map<string, string>();
  for (const row of rows) {
    const english = articleCategories(row, 'en');
    for (const { key, label } of english) if (!found.get(key) || found.get(key) === key) found.set(key, label);
  }
  return Object.fromEntries([...found].sort(([a], [b]) => a.localeCompare(b, 'fr')));
}

const longDate = (language: string, date: Date) => new Intl.DateTimeFormat(language, { dateStyle: 'long', timeZone: 'UTC' }).format(date);

/** The columns to store for what was typed. `before` keeps what the editor doesn't show. */
export async function articleData(values: Values, shape: Shape, before: Article, categories: Record<string, string>, photos: Map<string, { altFr: string; altEn: string }>) {
  const main = values.mainCategory === NEW_CATEGORY ? values.newCategoryFr : values.mainCategory;
  const english = { ...categories, ...(values.mainCategory === NEW_CATEGORY && !Object.hasOwn(categories, main) && { [main]: values.newCategoryEn || main }) };
  const categoriesFr = [...new Set([main, ...lines(values.otherCategories)])].filter((name) => Object.hasOwn(english, name));
  const publishedAt = values.date ? new Date(`${values.date}T00:00:00Z`) : null;
  /** Without a description, the one written in the photo library is used. */
  const alt = (url: string, name: string, language: 'Fr' | 'En') => values[name + language] || photos.get(url)?.[`alt${language}`] || '';

  const banner: Record<string, string> = { buttonUrl: values.bannerButtonUrl };
  for (const [field, name] of Object.entries(BANNER)) for (const language of LANGUAGES) banner[name + language] = values[field + language];
  const { blocks, unknown } = await blockData(values, shape, before.blocks, photos);

  const data = {
    type: values.type as Article['type'], featured: values.featured === '1', ogImage: values.ogImage || null,
    ...(Object.fromEntries(PLAIN.flatMap((name) => LANGUAGES.map((language) => [name + language, values[name + language]]))) as Record<`${(typeof PLAIN)[number]}${'Fr' | 'En'}`, string>),
    imageUrl: values.photo, coverImageUrl: null, imageAltFr: alt(values.photo, 'imageAlt', 'Fr'), imageAltEn: alt(values.photo, 'imageAlt', 'En'),
    publishedAt, publishedDateLabelFr: publishedAt ? longDate('fr-FR', publishedAt) : '', publishedDateLabelEn: publishedAt ? longDate('en-US', publishedAt) : '',
    categoriesFr, categoriesEn: categoriesFr.map((name) => english[name]), categoryFr: categoriesFr[0] ?? '', categoryEn: categoriesFr[0] ? english[categoriesFr[0]] : '',
    tagsFr: lines(values.tagsFr), tagsEn: lines(values.tagsEn),
    relatedSlugs: [...new Set([values.related1, values.related2, values.related3])].filter((slug) => slug && slug !== before.slugFr && slug !== values.slugFr),
    slugFr: values.slugFr, slugEn: values.slugEn,
    blocks: blocks as object[], bottomBanner: Object.values(banner).some(Boolean) ? banner : null,
  };
  return { data, unknown };
}
export type ArticleData = Awaited<ReturnType<typeof articleData>>['data'];

/** The article as the form describes it now, for the live preview. What can't be used yet, such as half a link, is left out. */
export async function articleFromForm(form: FormData, before: Article): Promise<Article> {
  const shape = readShape(form);
  cleanTexts(form, shape);
  const rules = articleRules(form, shape, false);
  const { values, errors } = readForm(form, rules);
  for (const name of Object.keys(errors ?? {})) if (rules[name].check) values[name] = '';
  const chosen = photoFields(values, shape);
  const [categories, photos] = await Promise.all([categoryNames(), findPhotos(chosen.map(([, url]) => url))]);
  const kept = storedPhotos(articleValues(before));
  for (const [name, url] of chosen) if (!photos.has(url) && !kept.has(url)) values[name] = '';
  values.slugFr = before.slugFr;
  values.slugEn = before.slugEn;
  return { ...before, ...(await articleData(values, shape, before, categories, photos)).data } as Article;
}

/** For the database, which tells "no block" from "not mentioned". */
export const articleColumns = ({ bottomBanner, ...data }: ArticleData) => ({ ...data, bottomBanner: bottomBanner ?? Prisma.DbNull });

/** Who else answers to this address, now or as an old one. */
export const slugTaken = async (slug: string, id: string) =>
  (await getPrisma().article.count({ where: { id: { not: id }, OR: [{ slugFr: slug }, { slugEn: slug }, { aliases: { has: slug } }] } })) > 0;

export async function freeSlug(title: string, id = '') {
  const base = slugify(title);
  let slug = base;
  for (let index = 2; await slugTaken(slug, id); index++) slug = `${base}-${index}`;
  return slug;
}

/** French texts an English visitor would see in French. */
export function missingEnglish(article: Article) {
  const values = articleValues(article);
  return ['title', 'subtitle'].some((name) => values[`${name}Fr`] && !values[`${name}En`]) || isBlockUntranslated(values);
}
