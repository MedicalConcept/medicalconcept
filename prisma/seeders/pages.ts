import type { PrismaClient } from '../../generated/prisma/client';
import { collectionItems, str, strOrNull, bool, num, jsonArr } from './helpers';

import restored from '../content/pages-restored.json';

interface LegacyPage {
  id: string;
  systemKey?: string | null;
  slugFr?: string;
  slugEn?: string;
  [key: string]: unknown;
}

const PAGE_STATUSES = new Set(['published', 'draft', 'archived', 'scheduled', 'trash']);

export async function seedPages(prisma: PrismaClient) {
  // Wording agreed for the site, laid over the CMS export (keyed by systemKey).
  const items = collectionItems<LegacyPage>('pages.json').map((p) => ({
    ...p,
    ...(restored as Record<string, Partial<LegacyPage>>)[str(p.systemKey)],
  }));

  for (const p of items) {
    const data = {
      systemKey: strOrNull(p.systemKey),
      slugFr: str(p.slugFr, ''),
      slugEn: str(p.slugEn, ''),
      titleFr: str(p.titleFr, p.id),
      titleEn: str(p.titleEn, str(p.titleFr, p.id)),
      subtitleFr: str(p.subtitleFr),
      subtitleEn: str(p.subtitleEn),

      heroBadgeFr: strOrNull(p.heroBadgeFr),
      heroBadgeEn: strOrNull(p.heroBadgeEn),
      heroImageUrl: strOrNull(p.heroImageUrl),
      heroSecondaryImageUrl: strOrNull(p.heroSecondaryImageUrl),
      heroBackgroundImageUrl: strOrNull(p.heroBackgroundImageUrl),
      heroPrimaryCtaLabelFr: strOrNull(p.heroPrimaryCtaLabelFr),
      heroPrimaryCtaLabelEn: strOrNull(p.heroPrimaryCtaLabelEn),
      heroPrimaryCtaUrl: strOrNull(p.heroPrimaryCtaUrl),
      heroSecondaryCtaLabelFr: strOrNull(p.heroSecondaryCtaLabelFr),
      heroSecondaryCtaLabelEn: strOrNull(p.heroSecondaryCtaLabelEn),
      heroSecondaryCtaUrl: strOrNull(p.heroSecondaryCtaUrl),

      bodyHtmlFr: str(p.bodyHtmlFr),
      bodyHtmlEn: str(p.bodyHtmlEn, str(p.bodyHtmlFr)),
      blocks: jsonArr(p.blocks),

      status: (PAGE_STATUSES.has(str(p.status)) ? p.status : 'published') as
        | 'published' | 'draft' | 'archived' | 'scheduled' | 'trash',
      deletedAt: null,

      seoTitleFr: strOrNull(p.seoTitleFr),
      seoTitleEn: strOrNull(p.seoTitleEn),
      seoDescriptionFr: strOrNull(p.seoDescriptionFr),
      seoDescriptionEn: strOrNull(p.seoDescriptionEn),
      ogImage: strOrNull(p.ogImage),
      canonicalUrl: strOrNull(p.canonicalUrl),
      robotsIndex: bool(p.robotsIndex, true),

      order: num(p.order) ?? 0,
    };
    await prisma.page.upsert({ where: { id: p.id }, create: { id: p.id, ...data }, update: data });
  }

  console.log(`  Page: ${items.length}`);
}
