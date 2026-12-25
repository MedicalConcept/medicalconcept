import 'dotenv/config';
import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';
import { PrismaPg } from '@prisma/adapter-pg';
import sharp from 'sharp';
import { PrismaClient } from '../generated/prisma/client';
import { newFilename, removePhoto, removeStored, storeFile, storePhoto } from '../lib/cms/files';
import brochures from '../prisma/content/brochures.json';
import sitePhotos from '../prisma/content/site-photos.json';

/**
 * Fills the photo gallery and the brochure library: npm run media:import
 *   - records for the photos of public/media that never had one;
 *   - legacy-data/gallery-import/aistudio, as private photos to sort;
 *   - legacy-data/brochures.
 * Can be run again: it only adds what is missing, and never what was deleted in the CMS.
 */
async function main() {
  const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }) });
  try {
    const deleted = await prisma.auditLog.findMany({ where: { action: { in: ['MEDIA_DELETE', 'BROCHURE_DELETE'] } }, select: { entityId: true } });
    const skip = new Set(deleted.map(({ entityId }) => entityId));
    for (const { id } of await prisma.mediaAsset.findMany({ select: { id: true } })) skip.add(id);
    for (const { id } of await prisma.brochure.findMany({ select: { id: true } })) skip.add(id);

    let count = 0;
    for (const photo of sitePhotos) {
      if (skip.has(photo.id)) continue;
      const file = path.join('public', photo.url);
      const { width, height, format } = await sharp(file).metadata();
      await prisma.mediaAsset.create({
        data: { ...photo, filename: path.basename(file), originalName: path.basename(file), mimeType: `image/${format}`, sizeBytes: (await stat(file)).size, width, height },
      });
      count++;
    }
    console.log(`Site photos added: ${count}`);

    const folder = path.join('legacy-data', 'gallery-import', 'aistudio');
    const names = await readdir(folder).catch(() => [] as string[]);
    const refused: string[] = [];
    count = 0;
    for (const name of names) {
      const id = `aistudio-${name}`;
      if (skip.has(id)) continue;
      const file = path.join(folder, name);
      const stored = await storePhoto(await readFile(file), name);
      if (!stored) {
        refused.push(name);
        continue;
      }
      try {
        await prisma.mediaAsset.create({ data: { id, ...stored, folder: 'general', isPrivate: true, createdAt: (await stat(file)).mtime } });
      } catch (error) {
        await removePhoto(stored.filename);
        throw error;
      }
      count++;
    }
    console.log(`Private photos added: ${count} of ${names.length}${refused.length ? `, not photos: ${refused.join(', ')}` : ''}`);

    count = 0;
    for (const { file, ...brochure } of brochures) {
      if (skip.has(brochure.id)) continue;
      const content = await readFile(path.join('legacy-data', 'brochures', file)).catch(() => null);
      if (!content) {
        console.log(`  missing: ${file}`);
        continue;
      }
      const filename = newFilename(`${brochure.label} ${brochure.locale}`, 'pdf');
      await storeFile('brochures', filename, content);
      try {
        await prisma.brochure.create({ data: { ...brochure, filename, sizeBytes: content.length } });
      } catch (error) {
        await removeStored('brochures', filename);
        throw error;
      }
      count++;
    }
    console.log(`Brochures added: ${count}`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
