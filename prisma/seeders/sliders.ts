import type { PrismaClient } from '../../generated/prisma/client';
import { collectionItems, str, strOrNull, bool, num, jsonArr } from './helpers';

interface LegacySlider {
  id: string;
  key: string;
  [key: string]: unknown;
}

export async function seedSliders(prisma: PrismaClient) {
  const items = collectionItems<LegacySlider>('sliders.json');

  for (const s of items) {
    const data = {
      key: str(s.key, s.id),
      nameFr: str(s.nameFr, s.key ?? s.id),
      nameEn: str(s.nameEn, str(s.nameFr, s.key ?? s.id)),
      location: str(s.location),
      active: bool(s.active, true),
      slides: jsonArr(s.slides),
      order: num(s.order) ?? 0,
    };
    await prisma.slider.upsert({ where: { id: s.id }, create: { id: s.id, ...data }, update: data });
  }

  console.log(`  Slider: ${items.length}`);
}
