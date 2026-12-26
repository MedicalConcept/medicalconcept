import type { Block, BlockPhoto } from '../../lib/blocks';
import { str, strArr } from './helpers';

type Texts = Record<string, unknown>;
const objects = (value: unknown) => (Array.isArray(value) ? value.filter((item) => item && typeof item === 'object') : []) as Texts[];
const escaped = (text: string) => text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const texts = (source: Texts, names: string[]) => Object.fromEntries(names.map((name) => [name, str(source[name])]));

const rich = (content: unknown, bullets?: unknown) => {
  const paragraphs = str(content).split(/\n{2,}/).map((part) => part.trim()).filter(Boolean).map((part) => `<p>${escaped(part)}</p>`);
  const items = strArr(bullets).map((item) => item.trim()).filter(Boolean).map((item) => `<li>${escaped(item)}</li>`);
  return paragraphs.join('') + (items.length ? `<ul>${items.join('')}</ul>` : '');
};

/** The fixed fields of the old site's articles as blocks. Same result as the migration `article_blocks`. */
export function articleBlocks(a: Texts): Block[] {
  const blocks: Block[] = [];
  const photos = objects(a.gallery).map((photo) => texts(photo, ['url', 'altFr', 'altEn', 'captionFr', 'captionEn']) as BlockPhoto);
  if (photos.length) blocks.push({ type: 'gallery', photos });
  if (str(a.introFr) || str(a.introEn)) blocks.push({ type: 'text', anchor: '', titleFr: '', titleEn: '', htmlFr: rich(a.introFr), htmlEn: rich(a.introEn) });
  for (const part of objects(a.sections)) {
    blocks.push({ type: 'text', anchor: str(part.id), ...texts(part, ['titleFr', 'titleEn']), htmlFr: rich(part.contentFr, part.bulletsFr), htmlEn: rich(part.contentEn, part.bulletsEn) });
  }
  const callout = (a.callout ?? {}) as Texts;
  if (['titleFr', 'titleEn', 'descriptionFr', 'descriptionEn'].some((name) => str(callout[name]))) {
    blocks.push({ type: 'box', ...texts(callout, ['titleFr', 'titleEn', 'descriptionFr', 'descriptionEn', 'linkTextFr', 'linkTextEn', 'linkUrl']) });
  }
  const buttons = (a.ctaButtons ?? {}) as Texts;
  if (['primaryTextFr', 'primaryTextEn', 'secondaryTextFr', 'secondaryTextEn'].some((name) => str(buttons[name]))) {
    blocks.push({ type: 'buttons', ...texts(buttons, ['primaryTextFr', 'primaryTextEn', 'primaryUrl', 'secondaryTextFr', 'secondaryTextEn', 'secondaryUrl']) });
  }
  return blocks;
}
