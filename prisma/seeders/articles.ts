import type { PrismaClient } from '../../generated/prisma/client';
import { collectionItems, str, strOrNull, bool, num, strArr, jsonOrDbNull, jsonArr, dateOrNull } from './helpers';

import restored from '../content/articles-restored.json';

interface LegacyArticle {
  id: string;
  slugFr?: string;
  slugEn?: string;
  [key: string]: unknown;
}

const ARTICLE_TYPES = new Set(['article', 'event', 'congres']);
const ARTICLE_STATUSES = new Set(['published', 'draft', 'archived', 'scheduled', 'trash']);

export async function seedArticles(prisma: PrismaClient) {
  // The CMS export holds shortened articles. The full texts, recovered from the
  // old site's source code, are laid over it.
  const items = collectionItems<LegacyArticle>('articles.json').map((a) => ({
    ...a,
    ...(restored as Record<string, Partial<LegacyArticle>>)[str(a.slugFr)],
  }));
  // Some articles list related ones by id instead of slug.
  const slugById = new Map(items.map((a) => [a.id, str(a.slugFr, a.id)]));

  for (const a of items) {
    const categoriesFr = strArr(a.categoriesFr);
    const categoriesEn = strArr(a.categoriesEn).length ? strArr(a.categoriesEn) : categoriesFr;

    const data = {
      slugFr: str(a.slugFr, a.id),
      slugEn: str(a.slugEn, a.id),
      aliases: strArr(a.aliases),
      type: (ARTICLE_TYPES.has(str(a.type)) ? a.type : 'article') as 'article' | 'event' | 'congres',

      badgeFr: str(a.badgeFr),
      badgeEn: str(a.badgeEn),
      categoryFr: str(a.categoryFr),
      categoryEn: str(a.categoryEn),
      categoriesFr,
      categoriesEn,

      titleFr: str(a.titleFr, a.id),
      titleEn: str(a.titleEn, str(a.titleFr, a.id)),
      subtitleFr: str(a.subtitleFr),
      subtitleEn: str(a.subtitleEn),
      metaFr: str(a.metaFr),
      metaEn: str(a.metaEn),

      publishedAt: dateOrNull(a.publishedAt),
      scheduledAt: dateOrNull(a.scheduledAt),
      publishedDateLabelFr: str(a.publishedDateLabelFr),
      publishedDateLabelEn: str(a.publishedDateLabelEn),

      imageUrl: str(a.imageUrl),
      coverImageUrl: strOrNull(a.coverImageUrl),
      imageAltFr: str(a.imageAltFr),
      imageAltEn: str(a.imageAltEn),
      gallery: jsonArr(a.gallery),
      pdfUrl: strOrNull(a.pdfUrl),
      videoUrl: strOrNull(a.videoUrl),

      introFr: str(a.introFr),
      introEn: str(a.introEn),
      // Legacy articles are structured (sections/callout), no raw bodyHtml.
      bodyHtmlFr: strOrNull(a.bodyHtmlFr),
      bodyHtmlEn: strOrNull(a.bodyHtmlEn),
      sections: jsonArr(a.sections),
      callout: jsonOrDbNull(a.callout),
      ctaButtons: jsonOrDbNull(a.ctaButtons),

      sidebarTitleFr: str(a.sidebarTitleFr),
      sidebarTitleEn: str(a.sidebarTitleEn),
      tagsFr: strArr(a.tagsFr),
      tagsEn: strArr(a.tagsEn).length ? strArr(a.tagsEn) : strArr(a.tagsFr),
      relatedSlugs: strArr(a.relatedSlugs).map((ref) => slugById.get(ref) ?? ref),
      bottomBanner: jsonOrDbNull(a.bottomBanner),

      featured: bool(a.featured),
      status: (ARTICLE_STATUSES.has(str(a.status)) ? a.status : 'published') as
        | 'published' | 'draft' | 'archived' | 'scheduled' | 'trash',
      deletedAt: null,

      seoTitleFr: strOrNull(a.seoTitleFr),
      seoTitleEn: strOrNull(a.seoTitleEn),
      seoDescriptionFr: strOrNull(a.seoDescriptionFr),
      seoDescriptionEn: strOrNull(a.seoDescriptionEn),
      ogImage: strOrNull(a.ogImage),
      robotsIndex: bool(a.robotsIndex, true),

      order: num(a.order) ?? 0,
    };
    await prisma.article.upsert({ where: { id: a.id }, create: { id: a.id, ...data }, update: data });
  }

  console.log(`  Article: ${items.length}`);
}
