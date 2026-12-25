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
      // The number of brands is counted when the page is read (lib/brand-count.ts).
      slides: JSON.parse(JSON.stringify(jsonArr(s.slides)).replace(/\b7 (?=marques internationales|exclusive international brands)/g, '{brandCount} ')),
      order: num(s.order) ?? 0,
    };
    await prisma.slider.upsert({ where: { id: s.id }, create: { id: s.id, ...data }, update: data });
  }

  console.log(`  Slider: ${items.length}`);
}
