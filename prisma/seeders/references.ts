import type { PrismaClient } from '../../generated/prisma/client';
import { collectionItems, str, strOrNull, bool, num, strArr } from './helpers';

interface LegacyReference {
  id: string;
  name?: string;
  [key: string]: unknown;
}

export async function seedReferences(prisma: PrismaClient) {
  const items = collectionItems<LegacyReference>('references.json');

  for (const r of items) {
    const data = {
      name: str(r.name, r.id),
      categoryFr: str(r.categoryFr),
      categoryEn: str(r.categoryEn),
      location: str(r.location),
      installedBrands: strArr(r.installedBrands),
      quoteFr: str(r.quoteFr),
      quoteEn: str(r.quoteEn),
      representativeFr: str(r.representativeFr),
      representativeEn: str(r.representativeEn),
      logoUrl: strOrNull(r.logoUrl),
      imageUrl: strOrNull(r.imageUrl),
      year: str(r.year),
      featured: bool(r.featured),
      active: bool(r.active, true),
      order: num(r.order) ?? 0,
    };
    await prisma.reference.upsert({ where: { id: r.id }, create: { id: r.id, ...data }, update: data });
  }

  console.log(`  Reference: ${items.length}`);
}
