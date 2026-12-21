import type { PrismaClient } from '../../generated/prisma/client';
import { collectionItems, str, bool, num, jsonArr } from './helpers';

interface LegacyCategory {
  id: string;
  slug?: string;
  nameFr?: string;
  nameEn?: string;
  descriptionFr?: string;
  descriptionEn?: string;
  subcategories?: unknown[];
  active?: boolean;
  order?: number;
}

export async function seedCategories(prisma: PrismaClient) {
  const items = collectionItems<LegacyCategory>('categories.json');

  for (const c of items) {
    const data = {
      slug: str(c.slug, c.id),
      nameFr: str(c.nameFr, c.id),
      nameEn: str(c.nameEn, str(c.nameFr, c.id)),
      descriptionFr: str(c.descriptionFr),
      descriptionEn: str(c.descriptionEn),
      subcategories: jsonArr(c.subcategories),
      active: bool(c.active, true),
      order: num(c.order) ?? 0,
    };
    await prisma.category.upsert({ where: { id: c.id }, create: { id: c.id, ...data }, update: data });
  }

  console.log(`  Category: ${items.length}`);
}
