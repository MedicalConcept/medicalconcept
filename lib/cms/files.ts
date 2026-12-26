import { randomBytes } from 'node:crypto';
import { mkdir, readFile, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';
import { dataPath } from '@/lib/data-path';

/** Uploaded files on the disk. Also used by scripts/import-media.ts, outside Next. */
export type Library = 'media' | 'brochures' | 'documents';

const FORMATS = new Set(['jpeg', 'png', 'webp', 'heif']);
/** Larger than any phone photo. Protects the server from small files that unpack into gigantic images. */
const MAX_PIXELS = 60_000_000;

export const PHOTO_URL = '/api/photos/';
export const thumbName = (filename: string) => filename.replace(/\.webp$/, '-thumb.webp');

export const slugify = (text: string) =>
  text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 60).replace(/^-+|-+$/g, '') || 'fichier';

/** The random end keeps two files with the same name apart and makes a private file's address impossible to guess. */
export const newFilename = (name: string, extension: 'webp' | 'pdf') => `${slugify(name)}-${randomBytes(6).toString('hex')}.${extension}`;

/** Names are always built by newFilename(). Anything else is refused, so an address can never lead out of the folder. */
export const isStoredName = (filename: string) => /^[a-z0-9][a-z0-9-]{0,99}\.(webp|pdf)$/.test(filename);

function filePath(library: Library, filename: string) {
  if (!isStoredName(filename)) throw new Error('Unexpected file name');
  return path.join(/* turbopackIgnore: true */ dataPath(library), filename);
}

export async function readStored(library: Library, filename: string) {
  try {
    return await readFile(/* turbopackIgnore: true */ filePath(library, filename));
  } catch {
    return null;
  }
}

export async function storeFile(library: Library, filename: string, content: Buffer) {
  await mkdir(/* turbopackIgnore: true */ dataPath(library), { recursive: true });
  await writeFile(/* turbopackIgnore: true */ filePath(library, filename), content, { flag: 'wx' });
}

export async function removeStored(library: Library, filename: string) {
  await unlink(/* turbopackIgnore: true */ filePath(library, filename)).catch(() => {});
}

/**
 * Rewrites a photo as WebP in two sizes. Nothing of the original file is kept, so hidden data
 * (location, camera, anything that isn't pixels) never reaches the site. Null when it isn't a photo.
 */
export async function convertPhoto(content: Buffer) {
  try {
    const photo = sharp(content, { limitInputPixels: MAX_PIXELS }).autoOrient();
    if (!FORMATS.has((await photo.metadata()).format ?? '')) return null;
    const large = await photo.clone().resize({ width: 1600, height: 8000, fit: 'inside', withoutEnlargement: true })
      .webp({ quality: 82 }).toBuffer({ resolveWithObject: true });
    const thumb = await photo.clone().resize({ width: 400, height: 2000, fit: 'inside', withoutEnlargement: true }).webp({ quality: 76 }).toBuffer();
    return { large: large.data, thumb, width: large.info.width, height: large.info.height };
  } catch {
    return null;
  }
}

/** Converts and stores a photo, and returns what its record needs. */
export async function storePhoto(content: Buffer, originalName: string) {
  const photo = await convertPhoto(content);
  if (!photo) return null;
  const filename = newFilename(originalName.replace(/\.\w+$/, ''), 'webp');
  await storeFile('media', filename, photo.large);
  await storeFile('media', thumbName(filename), photo.thumb);
  const url = PHOTO_URL + filename;
  return {
    filename, originalName, mimeType: 'image/webp', sizeBytes: photo.large.length, width: photo.width, height: photo.height,
    url, optimizedUrl: url, thumbnailUrl: PHOTO_URL + thumbName(filename),
  };
}

export async function removePhoto(filename: string) {
  await removeStored('media', filename);
  await removeStored('media', thumbName(filename));
}
