import type { PrismaClient } from '../../generated/prisma/client';
import { collectionItems, str, strOrNull, bool, num, strArr } from './helpers';
import restored from '../content/references-restored.json';

interface LegacyReference {
  id: string;
  name?: string;
  [key: string]: unknown;
}

export async function seedReferences(prisma: PrismaClient) {
  // English texts (the CMS export repeats the French) and practitioners' testimonials, from the old source code.
  const overrides = restored as Record<string, Partial<LegacyReference>>;
  const exported = collectionItems<LegacyReference>('references.json');
  const known = new Set(exported.map((r) => r.id));
  const items: LegacyReference[] = [
    ...exported.map((r) => ({ ...r, ...overrides[r.id] })),
    ...Object.entries(overrides)
      .filter(([id]) => !known.has(id))
      .map(([id, r]) => ({ ...r, id })),
  ];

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
