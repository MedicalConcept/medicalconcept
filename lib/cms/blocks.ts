import 'server-only';
import { blockPhotos, blockText, instagramCode, readBlocks, readRows, youtubeId, type Block, type BlockType } from '@/lib/blocks';
import { storeYoutubeCover } from '@/lib/embeds';
import { findPost } from '@/lib/instagram';
import { cleanRichText, plainText } from '@/lib/rich-text';
import t from '@/locales/fr/cms.json';
import { both, isLink } from './content';
import { isStoredName, readStored, slugify } from './files';
import { oneOf, type FieldRule } from './form';

type Values = Record<string, string>;
export const DOCUMENT_URL = '/api/documents/';

const isYoutube: FieldRule['check'] = (value) => (youtubeId(value) ? null : 'youtube');
const isInstagram: FieldRule['check'] = (value) => (instagramCode(value) ? null : 'instagram');
const isDocument: FieldRule['check'] = (value) => (value.startsWith(DOCUMENT_URL) && isStoredName(value.slice(DOCUMENT_URL.length)) && value.endsWith('.pdf') ? null : 'documentMissing');
const isTable: FieldRule['check'] = (value) => {
  const rows = readRows(value);
  return rows && rows.length <= 40 && rows.every((row) => row.length <= 8) ? null : 'choice';
};

/** The fields of each block. `optional` ones can stay empty even when publishing. */
function blockRules(type: BlockType, publish: boolean): Record<string, FieldRule> {
  const needed = !publish;
  const alt = { ...both('alt', { max: 250, optional: true }), ...both('caption', { max: 250, optional: true }) };
  const rules: Record<BlockType, Record<string, FieldRule>> = {
    text: { anchor: { max: 80, optional: true }, ...both('title', { max: 200, optional: true }), ...both('html', { max: 40000, optional: needed }) },
    photo: { url: { max: 300, optional: needed }, ...alt },
    gallery: { photos: { max: 600, optional: needed } },
    youtube: { url: { max: 300, optional: needed, check: isYoutube }, ...both('title', { max: 200, optional: true }) },
    instagram: { url: { max: 300, optional: needed, check: isInstagram } },
    quote: { ...both('text', { max: 1500, optional: needed }), ...both('author', { max: 160, optional: true }) },
    table: { ...both('title', { max: 200, optional: true }), ...both('rows', { max: 20000, optional: needed, check: isTable }) },
    box: { ...both('title', { max: 200, optional: needed }), ...both('description', { max: 1500, optional: true }), ...both('linkText', { max: 120, optional: true }), linkUrl: { max: 300, optional: true, check: isLink } },
    buttons: {
      ...both('primaryText', { max: 120, optional: needed }), primaryUrl: { max: 300, optional: true, check: isLink },
      ...both('secondaryText', { max: 120, optional: true }), secondaryUrl: { max: 300, optional: true, check: isLink },
    },
    pdf: { url: { max: 300, optional: needed, check: isDocument }, ...both('label', { max: 160, optional: true }) },
  };
  return rules[type];
}

const LIMITS = { blocks: 40, photos: 30 };
/** The items of a list, as sent by the form. Unexpected keys are ignored. */
const itemKeys = (form: FormData, name: string, limit: number) =>
  [...new Set(String(form.get(name) ?? '').split(','))].filter((key) => /^[a-z0-9]{1,12}$/.test(key)).slice(0, limit);

/** Which blocks and photos a form holds, by the names of their fields. */
export function readShape(form: FormData) {
  return itemKeys(form, 'blocks', LIMITS.blocks).flatMap((key) => {
    const name = `blocks.${key}.`;
    const type = String(form.get(`${name}type`)) as BlockType;
    if (oneOf(t.articles.blocks.types)(type)) return [];
    return [{ name, type, photos: type === 'gallery' ? itemKeys(form, `${name}photos`, LIMITS.photos).map((photo) => `${name}photos.${photo}.`) : [] }];
  });
}
export type Shape = ReturnType<typeof readShape>;

export function shapeRules(shape: Shape, publish: boolean) {
  const rules: Record<string, FieldRule> = { blocks: { max: 600, optional: true } };
  for (const { name, type, photos } of shape) {
    rules[`${name}type`] = { max: 20 };
    for (const [field, rule] of Object.entries(blockRules(type, publish))) rules[name + field] = rule;
    for (const photo of photos) for (const [field, rule] of Object.entries(blockRules('photo', true))) rules[photo + field] = rule;
  }
  return rules;
}

/** The blocks as the editor's fields. Lists hold the keys of their items, in order. */
export function blockValues(stored: unknown): Values {
  const blocks = readBlocks(stored);
  const values: Values = { blocks: blocks.map((_, index) => `k${index + 1}`).join(',') };
  blocks.forEach((block, index) => {
    const name = `blocks.k${index + 1}.`;
    values[`${name}type`] = block.type;
    for (const field of Object.keys(blockRules(block.type, false))) values[name + field] = blockText(block, field);
    if (block.type !== 'gallery') return;
    const photos = blockPhotos(block);
    values[`${name}photos`] = photos.map((_, position) => `k${position + 1}`).join(',');
    photos.forEach((photo, position) => {
      for (const field of Object.keys(blockRules('photo', false))) values[`${name}photos.k${position + 1}.${field}`] = blockText(photo as unknown as Block, field);
    });
  });
  return values;
}

/** Formatted texts are cleaned before anything else looks at them: an empty paragraph is an empty text. */
export function cleanTexts(form: FormData, shape: Shape) {
  for (const { name, type } of shape) {
    if (type !== 'text') continue;
    for (const field of ['htmlFr', 'htmlEn']) form.set(name + field, cleanRichText(String(form.get(name + field) ?? '').slice(0, 100_000)));
  }
}

/** The address of every photo asked for, by field. */
export const blockPhotoFields = (shape: Shape) => shape.flatMap(({ name, type, photos }) => (type === 'photo' ? [`${name}url`] : photos.map((photo) => `${photo}url`)));

/** The files that must exist before the article can use them. */
export async function missingDocuments(values: Values, shape: Shape) {
  const fields = shape.filter(({ name, type }) => type === 'pdf' && values[`${name}url`]).map(({ name }) => `${name}url`);
  const found = await Promise.all(fields.map((field) => readStored('documents', values[field].slice(DOCUMENT_URL.length)).catch(() => null)));
  return fields.filter((_, index) => !found[index]);
}

/**
 * What is stored for the typed blocks. `before` avoids asking Instagram again for a post already in the article.
 * `unknown` lists the fields of the posts that aren't on our account.
 */
export async function blockData(values: Values, shape: Shape, before: unknown, photos: Map<string, { altFr: string; altEn: string }>) {
  const known = readBlocks(before).filter(({ type }) => type === 'instagram');
  const anchors = new Set<string>();
  const unknown: string[] = [];
  const withAlt = (name: string, fields: string[]) => {
    const texts = Object.fromEntries(fields.map((field) => [field, values[name + field] ?? '']));
    // Without a description, the one written in the photo library is used.
    for (const language of ['altFr', 'altEn'] as const) texts[language] ||= photos.get(texts.url)?.[language] ?? '';
    return texts;
  };
  const photoFields = Object.keys(blockRules('photo', false));
  const blocks = await Promise.all(shape.map(async ({ name, type, photos: items }): Promise<Block> => {
    const fields = Object.keys(blockRules(type, false));
    const block: Block = { type, ...Object.fromEntries(fields.map((field) => [field, values[name + field] ?? ''])) };
    if (type === 'photo') return { type, ...withAlt(name, photoFields) };
    if (type === 'gallery') return { type, photos: items.filter((photo) => values[`${photo}url`]).map((photo) => withAlt(photo, photoFields)) as Block['photos'] };
    if (type === 'youtube') {
      const id = youtubeId(blockText(block, 'url'));
      if (id) await storeYoutubeCover(id);
    }
    if (type === 'instagram' && block.url) {
      const code = instagramCode(blockText(block, 'url'));
      const same = known.find((other) => other.postId && instagramCode(blockText(other, 'url')) === code);
      if (same) return same;
      const post = await findPost(blockText(block, 'url')).catch((error: unknown) => {
        console.error('[instagram] post not found:', error instanceof Error ? error.message : 'unknown error');
        return null;
      });
      if (!post) unknown.push(`${name}url`);
      else return { type, url: post.permalink, postId: post.id, caption: post.caption, postedAt: post.timestamp, isVideo: post.isVideo ? '1' : '' };
    }
    return block;
  }));
  // After the rest: two parts with the same title must get different anchors, in their order.
  for (const block of blocks) {
    if (block.type !== 'text') continue;
    const title = blockText(block, 'titleFr') || blockText(block, 'titleEn');
    if (!title) {
      block.anchor = '';
      continue;
    }
    const base = slugify(blockText(block, 'anchor') || title);
    let anchor = base;
    for (let index = 2; anchors.has(anchor); index++) anchor = `${base}-${index}`;
    anchors.add(anchor);
    block.anchor = anchor;
  }
  return { blocks, unknown };
}

/** A French text of a block that an English visitor would see in French. */
export const isBlockUntranslated = (values: Values) =>
  Object.keys(values).some((name) => /^blocks\.\w+\.(title|html|text|rows|description|linkText|primaryText|secondaryText|label)Fr$/.test(name) && plainText(values[name]) && !values[name.replace(/Fr$/, 'En')]);
