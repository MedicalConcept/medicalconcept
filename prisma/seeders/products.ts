import type { PrismaClient } from '../../generated/prisma/client';
import { collectionItems, str, strOrNull, bool, num, strArr, jsonArr } from './helpers';
import restored from '../content/brands-restored.json';

interface LegacyProduct {
  id: string;
  slug?: string;
  [key: string]: unknown;
}

const PRODUCT_STATUSES = new Set(['published', 'draft', 'archived', 'scheduled', 'trash']);

export async function seedProducts(prisma: PrismaClient) {
  // Same recovery as for brands: some products are corrected, others only existed in the old source code.
  const overrides = restored.products as Record<string, Partial<LegacyProduct>>;
  const exported = collectionItems<LegacyProduct>('products.json');
  const known = new Set(exported.map((p) => p.id));
  const items: LegacyProduct[] = [
    ...exported.map((p) => ({ ...p, ...overrides[p.id] })),
    ...Object.entries(overrides)
      .filter(([id]) => !known.has(id))
      .map(([id, p]) => ({ ...p, id })),
  ];

  for (const p of items) {
    const data = {
      slug: str(p.slug, p.id),
      reference: strOrNull(p.reference),
      brandId: str(p.brandId),
      categoryId: str(p.categoryId),
      subcategoryId: strOrNull(p.subcategoryId),
      professionIds: strArr(p.professionIds),

      nameFr: str(p.nameFr, p.id),
      nameEn: str(p.nameEn, str(p.nameFr, p.id)),
      subtitleFr: str(p.subtitleFr),
      subtitleEn: str(p.subtitleEn),
      taglineFr: str(p.taglineFr),
      taglineEn: str(p.taglineEn),
      descriptionFr: str(p.descriptionFr),
      descriptionEn: str(p.descriptionEn),
      categoryFr: str(p.categoryFr),
      categoryEn: str(p.categoryEn),
      badgeFr: str(p.badgeFr),
      badgeEn: str(p.badgeEn),

      image: str(p.image),
      altImage: strOrNull(p.altImage),
      imageAltFr: str(p.imageAltFr),
      imageAltEn: str(p.imageAltEn),
      imageFit: str(p.imageFit, 'contain'),
      hasPhotoToggle: bool(p.hasPhotoToggle),
      contactQueryParam: str(p.contactQueryParam, 'device'),
      gallery: strArr(p.gallery),

      clinicalIndicationsFr: strArr(p.clinicalIndicationsFr),
      clinicalIndicationsEn: strArr(p.clinicalIndicationsEn),
      keyFeaturesFr: strArr(p.keyFeaturesFr),
      keyFeaturesEn: strArr(p.keyFeaturesEn),
      benefitsFr: strArr(p.benefitsFr),
      benefitsEn: strArr(p.benefitsEn),
      applicationsFr: strArr(p.applicationsFr),
      applicationsEn: strArr(p.applicationsEn),

      // Legacy has no techTables column yet — specs carry both.
      specs: jsonArr(p.specs),
      techTables: jsonArr(p.techTables),

      brochurePdfName: str(p.brochurePdfName),
      brochurePdfSize: str(p.brochurePdfSize),
      brochureUrl: strOrNull(p.brochureUrl),
      techSheetPdfUrl: strOrNull(p.techSheetPdfUrl),
      videoUrl: strOrNull(p.videoUrl),

      relatedProductIds: strArr(p.relatedProductIds),

      showInCustomLayout: bool(p.showInCustomLayout, true),
      showInCatalog: bool(p.showInCatalog, true),
      featured: bool(p.featured),
      status: (PRODUCT_STATUSES.has(str(p.status)) ? p.status : 'published') as
        | 'published' | 'draft' | 'archived' | 'scheduled' | 'trash',
      deletedAt: null,

      seoTitleFr: strOrNull(p.seoTitleFr),
      seoTitleEn: strOrNull(p.seoTitleEn),
      seoDescriptionFr: strOrNull(p.seoDescriptionFr),
      seoDescriptionEn: strOrNull(p.seoDescriptionEn),
      ogImage: strOrNull(p.ogImage),
      robotsIndex: bool(p.robotsIndex, true),

      order: num(p.order) ?? 0,
    };
    await prisma.product.upsert({ where: { id: p.id }, create: { id: p.id, ...data }, update: data });
  }

  console.log(`  Product: ${items.length}`);
}
