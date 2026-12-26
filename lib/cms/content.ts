import 'server-only';
import { createHash } from 'node:crypto';
import { getPrisma } from '@/lib/db';
import { isSafeLink } from '@/lib/links';
import type { FieldRule } from './form';

/** What the article and event editors share. */

type Values = Record<string, string>;

/** The version being worked on: the published one with its waiting changes over it. */
export function withDraft<T extends { draft: unknown }>(row: T): T {
  if (!row.draft) return row;
  const draft = row.draft as Record<string, unknown>;
  return { ...row, ...draft, ...(typeof draft.publishedAt === 'string' && { publishedAt: new Date(draft.publishedAt) }) };
}

/** Identifies a content, so a form opened before a colleague's change cannot overwrite it. */
export const versionOf = (values: Values) => createHash('sha256').update(JSON.stringify(values)).digest('hex').slice(0, 16);

export const sameValues = (a: Values, b: Values) => Object.keys(b).every((name) => (a[name] ?? '') === b[name]);

/** A page of this site, or a secure address elsewhere. */
export const isLink: FieldRule['check'] = (value) => (isSafeLink(value) ? null : 'link');

export const lines = (text: string) => text.split('\n').map((line) => line.trim()).filter(Boolean);

/** Both languages of a field. Only French can be required: English falls back to it. */
export const both = (name: string, rule: FieldRule): Record<string, FieldRule> => ({ [`${name}Fr`]: rule, [`${name}En`]: { ...rule, optional: true } });

/** The descriptions of the photos chosen, by address. A photo missing from the answer cannot be used. */
export async function findPhotos(urls: string[]) {
  const photos = await getPrisma().mediaAsset.findMany({
    where: { isPrivate: false, OR: [{ url: { in: urls } }, { optimizedUrl: { in: urls } }] },
    select: { url: true, optimizedUrl: true, altFr: true, altEn: true },
  });
  return new Map(photos.flatMap((photo) => [photo.url, photo.optimizedUrl].filter((url) => url !== null).map((url) => [url, photo] as const)));
}

export type EditStatus = 'published' | 'changed' | 'draft';
export const EDIT_TONES = { published: 'good', changed: 'warning', draft: 'neutral' } as const;
export const editStatus = (row: { status: string; draft: unknown }): EditStatus => (row.status !== 'published' ? 'draft' : row.draft ? 'changed' : 'published');

/** Addresses offered while typing a link. */
export async function linkSuggestions() {
  const { brand, profession } = getPrisma();
  const active = { where: { active: true }, orderBy: { order: 'asc' }, select: { slugFr: true } } as const;
  const [brands, professions] = await Promise.all([brand.findMany(active), profession.findMany(active)]);
  return [
    '/contact', '/contact?type=demo', '/marques', ...brands.map(({ slugFr }) => `/marques/${slugFr}`),
    '/solutions-par-metier', ...professions.map(({ slugFr }) => `/solutions-par-metier/${slugFr}`),
    '/evenements', '/blog', '/sav-garantie',
  ];
}

