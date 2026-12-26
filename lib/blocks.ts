/**
 * The blocks an article is made of, in the order chosen by the team. Their names and fields are
 * the ones stored in the database: texts end in Fr or En, everything else is shared by both languages.
 */
export const BLOCK_TYPES = ['text', 'photo', 'gallery', 'youtube', 'instagram', 'quote', 'table', 'box', 'buttons', 'pdf'] as const;
export type BlockType = (typeof BLOCK_TYPES)[number];

export type BlockPhoto = Record<'url' | 'altFr' | 'altEn' | 'captionFr' | 'captionEn', string>;
export interface Block {
  type: BlockType;
  photos?: BlockPhoto[];
  [field: string]: string | BlockPhoto[] | undefined;
}

const isObject = (value: unknown): value is Record<string, unknown> => Boolean(value) && typeof value === 'object' && !Array.isArray(value);

/** What the database holds, without anything that isn't a block. */
export const readBlocks = (value: unknown): Block[] =>
  (Array.isArray(value) ? value : []).filter((block) => isObject(block) && BLOCK_TYPES.includes(block.type as BlockType)) as Block[];

export const blockText = (block: Block, field: string) => {
  const value = block[field];
  return typeof value === 'string' ? value : '';
};

export const blockPhotos = (block: Block): BlockPhoto[] => (Array.isArray(block.photos) ? block.photos.filter((photo) => isObject(photo) && photo.url) : []);

/** The lines and cells of a table, stored as text. Null when it can't be read. */
export function readRows(value: string): string[][] | null {
  try {
    const rows: unknown = JSON.parse(value || '[]');
    if (!Array.isArray(rows) || !rows.every((row) => Array.isArray(row) && row.every((cell) => typeof cell === 'string'))) return null;
    return rows as string[][];
  } catch {
    return null;
  }
}

/** The identifier of a video, from any of the addresses YouTube uses. */
export function youtubeId(url: string) {
  if (!URL.canParse(url)) return null;
  const { protocol, hostname, pathname, searchParams } = new URL(url);
  const host = hostname.replace(/^(www|m)\./, '');
  const [first, second] = pathname.split('/').filter(Boolean);
  const id = host === 'youtu.be' ? first
    : host === 'youtube.com' || host === 'youtube-nocookie.com'
      ? (first === 'watch' ? searchParams.get('v') : ['shorts', 'embed', 'live'].includes(first) ? second : null)
      : null;
  return protocol === 'https:' && id && /^[\w-]{11}$/.test(id) ? id : null;
}

/** The code of a post, the same whether its address says /p/ or /reel/. */
export const instagramCode = (url: string) => url.match(/^https:\/\/(?:www\.)?instagram\.com\/(?:[\w.]+\/)?(?:p|reels?|tv)\/([\w-]{5,40})\/?(?:[?#].*)?$/)?.[1] ?? null;
