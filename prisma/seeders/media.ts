import type { PrismaClient } from '../../generated/prisma/client';
import { collectionItems, str, strOrNull, bool, num, intOrNull, strArr, jsonArr, dateOrNull } from './helpers';

interface LegacyMedia {
  id: string;
  filename: string;
  [key: string]: unknown;
}

const MEDIA_KINDS = new Set(['image', 'document', 'video', 'svg']);

export async function seedMedia(prisma: PrismaClient) {
  // Photos are managed in the CMS from now on: importing again must not bring back deleted ones or undo changes.
  if (await prisma.auditLog.count({ where: { entity: 'media' } })) {
    console.log('  MediaAsset: already managed in the CMS, skipped');
    return;
  }
  const items = collectionItems<LegacyMedia>('media.json');

  for (const m of items) {
    const kind = MEDIA_KINDS.has(str(m.kind)) ? str(m.kind) : 'image';
    const data = {
      filename: str(m.filename, m.id),
      originalName: str(m.originalName, str(m.filename, m.id)),
      mimeType: str(m.mimeType, 'application/octet-stream'),
      kind: kind as 'image' | 'document' | 'video' | 'svg',
      sizeBytes: num(m.sizeBytes) ?? 0,
      width: intOrNull(m.width),
      height: intOrNull(m.height),
      folder: str(m.folder, 'general'),

      altFr: str(m.altFr),
      altEn: str(m.altEn, str(m.altFr)),
      titleFr: str(m.titleFr),
      titleEn: str(m.titleEn, str(m.titleFr)),

      // Legacy `variants` map collapses onto the new pipeline columns:
      // variants.optimized -> optimizedUrl, variants.thumbnail -> thumbnailUrl.
      url: str(m.url),
      optimizedUrl: strOrNull(m.optimizedUrl) ?? strOrNull((m.variants as any)?.optimized),
      thumbnailUrl: strOrNull(m.thumbnailUrl) ?? strOrNull((m.variants as any)?.thumbnail),
      mediumUrl: strOrNull(m.mediumUrl),

      usedIn: jsonArr(m.usedIn),
    };
    await prisma.mediaAsset.upsert({
      where: { id: m.id },
      create: { id: m.id, ...data, createdAt: dateOrNull(m.createdAt) ?? undefined },
      update: data,
    });
  }

  console.log(`  MediaAsset: ${items.length}`);
}
