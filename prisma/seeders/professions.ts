import type { PrismaClient } from '../../generated/prisma/client';
import { collectionItems, str, strOrNull, bool, num, strArr, jsonOrDbNull, jsonArr } from './helpers';

import restored from '../content/professions-restored.json';

interface LegacyProfession {
  id: string;
  slugFr?: string;
  slugEn?: string;
  [key: string]: unknown;
}

export async function seedProfessions(prisma: PrismaClient) {
  // The CMS export lacks the detailed sections, recovered from the old site's source code.
  const items = collectionItems<LegacyProfession>('professions.json').map((p) => ({
    ...p,
    ...(restored as Record<string, Partial<LegacyProfession>>)[p.id],
  }));

  for (const p of items) {
    const data = {
      slugFr: str(p.slugFr, p.id),
      slugEn: str(p.slugEn, p.id),
      nameFr: str(p.nameFr, p.id),
      nameEn: str(p.nameEn, str(p.nameFr, p.id)),
      navTitleFr: str(p.navTitleFr),
      navTitleEn: str(p.navTitleEn),
      cardTextFr: str(p.cardTextFr),
      cardTextEn: str(p.cardTextEn),
      icon: strOrNull(p.icon),

      heroVariant: str(p.heroVariant, 'tint'),
      heroBadgeFr: str(p.heroBadgeFr),
      heroBadgeEn: str(p.heroBadgeEn),
      heroHeadlineFr: str(p.heroHeadlineFr),
      heroHeadlineEn: str(p.heroHeadlineEn),
      heroSubheadlineFr: str(p.heroSubheadlineFr),
      heroSubheadlineEn: str(p.heroSubheadlineEn),
      heroCtaLabelFr: strOrNull(p.heroCtaLabelFr),
      heroCtaLabelEn: strOrNull(p.heroCtaLabelEn),
      heroCtaUrl: strOrNull(p.heroCtaUrl),
      whatsappIntroFr: strOrNull(p.whatsappIntroFr),
      whatsappIntroEn: strOrNull(p.whatsappIntroEn),
      heroImageUrl: strOrNull(p.heroImageUrl),
      heroImageAltFr: strOrNull(p.heroImageAltFr),
      heroImageAltEn: strOrNull(p.heroImageAltEn),
      coverImageUrl: strOrNull(p.coverImageUrl),

      overviewFr: str(p.overviewFr),
      overviewEn: str(p.overviewEn),

      expectationsBgClass: strOrNull(p.expectationsBgClass),
      expectationsTopBorderClass: strOrNull(p.expectationsTopBorderClass),
      expectations: jsonArr(p.expectations),
      benefits: jsonArr(p.benefits),

      solutionsSectionTitleFr: strOrNull(p.solutionsSectionTitleFr),
      solutionsSectionTitleEn: strOrNull(p.solutionsSectionTitleEn),
      solutionsSectionSubtitleFr: strOrNull(p.solutionsSectionSubtitleFr),
      solutionsSectionSubtitleEn: strOrNull(p.solutionsSectionSubtitleEn),
      solutionsItems: jsonArr(p.solutionsItems),

      recommendedBrandIds: strArr(p.recommendedBrandIds),
      recommendedDeviceIds: strArr(p.recommendedDeviceIds),
      whyChooseUsFr: strArr(p.whyChooseUsFr),
      whyChooseUsEn: strArr(p.whyChooseUsEn),

      section4Variant: str(p.section4Variant, 'testimonials'),
      testimonials: jsonArr(p.testimonials),
      accompanimentTextFr: strOrNull(p.accompanimentTextFr),
      accompanimentTextEn: strOrNull(p.accompanimentTextEn),
      faqs: jsonArr(p.faqs),
      testimonial: jsonOrDbNull(p.testimonial),
      bottomCta: jsonOrDbNull(p.bottomCta),
      customConfig: jsonOrDbNull(p.customConfig),

      seoTitleFr: strOrNull(p.seoTitleFr),
      seoTitleEn: strOrNull(p.seoTitleEn),
      seoDescriptionFr: strOrNull(p.seoDescriptionFr),
      seoDescriptionEn: strOrNull(p.seoDescriptionEn),
      ogImage: strOrNull(p.ogImage),
      robotsIndex: bool(p.robotsIndex, true),

      active: bool(p.active, true),
      order: num(p.order) ?? 0,
    };
    await prisma.profession.upsert({ where: { id: p.id }, create: { id: p.id, ...data }, update: data });
  }

  console.log(`  Profession: ${items.length}`);
}
