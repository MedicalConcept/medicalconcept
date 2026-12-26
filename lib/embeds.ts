import { mkdir, readFile, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { dataPath } from './data-path';

/**
 * Our own copy of the picture of each video or post shown in an article: visitors' browsers
 * contact neither YouTube nor Instagram until they click, and the picture outlives the original.
 */
const file = (name: string) => {
  if (!/^(yt-[\w-]{11}|ig-\d{1,30})$/.test(name)) throw new Error('Unexpected cover name');
  return path.join(/* turbopackIgnore: true */ dataPath('covers'), `${name}.webp`);
};

export async function readCover(name: string) {
  try {
    return await readFile(/* turbopackIgnore: true */ file(name));
  } catch {
    return null;
  }
}

export async function storeCover(name: string, load: () => Promise<Buffer | null>) {
  try {
    if (await stat(/* turbopackIgnore: true */ file(name)).catch(() => null)) return;
    const content = await load();
    if (!content) return;
    await mkdir(/* turbopackIgnore: true */ dataPath('covers'), { recursive: true });
    await writeFile(/* turbopackIgnore: true */ file(name), await sharp(content).resize({ width: 1280, withoutEnlargement: true }).webp({ quality: 80 }).toBuffer());
  } catch (error) {
    // The block then shows without its picture.
    console.error('[covers]', name, error instanceof Error ? error.message : 'unknown error');
  }
}

export const storeYoutubeCover = (id: string) =>
  storeCover(`yt-${id}`, async () => {
    // The large size doesn't exist for every video.
    for (const size of ['maxresdefault', 'hqdefault']) {
      const answer = await fetch(`https://i.ytimg.com/vi/${id}/${size}.jpg`, { signal: AbortSignal.timeout(6000) });
      if (answer.ok) return Buffer.from(await answer.arrayBuffer());
    }
    return null;
  });
