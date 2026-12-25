import type { PrismaClient } from '../../generated/prisma/client';
import { collectionItems, str, strOrNull, bool, num, strArr, jsonOrDbNull, jsonArr } from './helpers';
import restored from '../content/brands-restored.json';

interface LegacyBrand {
  id: string;
  name?: string;
  [key: string]: unknown;
}

// Overview filter buckets — from the legacy BrandsOverviewPage BRANDS_META.
const BRAND_CATEGORY: Record<string, string> = {
  inbody: 'diagnostic',
  humantecar: 'reeducation',
  omeoenergetica: 'esthetique',
  zamar: 'reeducation',
  'mad-up': 'reeducation',
  lojer: 'reeducation',
  proicon: 'esthetique',
};

export async function seedBrands(prisma: PrismaClient) {
  // The CMS export lacks the detailed sections, recovered from the old site's source code.
  const items = collectionItems<LegacyBrand>('brands.json').map((b) => ({
    ...b,
    ...(restored.brands as Record<string, Partial<LegacyBrand>>)[b.id],
  }));

  for (const b of items) {
    const data = {
      // Legacy brands have no slug fields — the id IS the slug in both locales.
      slugFr: str(b.slugFr, b.id),
      slugEn: str(b.slugEn, b.id),
      name: str(b.name, b.id),
      breadcrumbName: strOrNull(b.breadcrumbName),
      countryFr: str(b.countryFr),
      countryEn: str(b.countryEn),
      logoUrl: str(b.logoUrl),
      coverImageUrl: strOrNull(b.coverImageUrl),

      heroBadgeFr: str(b.heroBadgeFr),
      heroBadgeEn: str(b.heroBadgeEn),
      heroTitleFr: str(b.heroTitleFr),
      heroTitleEn: str(b.heroTitleEn),
      heroSubtitleFr: str(b.heroSubtitleFr),
      heroSubtitleEn: str(b.heroSubtitleEn),
      heroLayout: str(b.heroLayout, 'split-6'),
      heroTitleLarge: bool(b.heroTitleLarge),
      heroImageUrl: str(b.heroImageUrl),
      heroImageAltFr: str(b.heroImageAltFr),
      heroImageAltEn: str(b.heroImageAltEn),
      heroImageFit: str(b.heroImageFit, 'contain'),
      heroImageAspectClass: str(b.heroImageAspectClass),
      contactBrandParam: strOrNull(b.contactBrandParam),

      taglineFr: str(b.taglineFr),
      taglineEn: str(b.taglineEn),
      category: str(b.category, BRAND_CATEGORY[b.id] ?? ''),
      shortDescFr: str(b.shortDescFr),
      shortDescEn: str(b.shortDescEn),
      cardTextFr: str(b.cardTextFr),
      cardTextEn: str(b.cardTextEn),
      fullDescFr: str(b.fullDescFr),
      fullDescEn: str(b.fullDescEn),
      scientificPrinciplesFr: strArr(b.scientificPrinciplesFr),
      scientificPrinciplesEn: strArr(b.scientificPrinciplesEn),
      targetAudiencesFr: strArr(b.targetAudiencesFr),
      targetAudiencesEn: strArr(b.targetAudiencesEn),

      clinicalBenefits: jsonArr(b.clinicalBenefits),
      featureCards: jsonArr(b.featureCards),
      audiences: jsonArr(b.audiences),
      gallery: jsonArr(b.gallery),

      devicesSectionTitleFr: str(b.devicesSectionTitleFr),
      devicesSectionTitleEn: str(b.devicesSectionTitleEn),
      devicesLayout: str(b.devicesLayout, 'grid-2'),

      externalSiteUrl: strOrNull(b.externalSiteUrl),
      externalSiteLabelFr: strOrNull(b.externalSiteLabelFr),
      externalSiteLabelEn: strOrNull(b.externalSiteLabelEn),

      techSheetsBanner: jsonOrDbNull(b.techSheetsBanner),
      comparisonSection: jsonOrDbNull(b.comparisonSection),
      catalogComparisonTable: jsonOrDbNull(b.catalogComparisonTable),
      bottomCta: jsonOrDbNull(b.bottomCta),

      brochurePdf: str(b.brochurePdf),

      seoTitleFr: strOrNull(b.seoTitleFr),
      seoTitleEn: strOrNull(b.seoTitleEn),
      seoDescriptionFr: strOrNull(b.seoDescriptionFr),
      seoDescriptionEn: strOrNull(b.seoDescriptionEn),
      ogImage: strOrNull(b.ogImage),
      robotsIndex: bool(b.robotsIndex, true),

      active: bool(b.active, true),
      order: num(b.order) ?? 0,
    };
    await prisma.brand.upsert({ where: { id: b.id }, create: { id: b.id, ...data }, update: data });
  }

  console.log(`  Brand: ${items.length}`);
}
