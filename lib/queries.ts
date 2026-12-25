import { cacheLife } from 'next/cache';
import { getPrisma } from './db';
import { fillBrandCount } from './brand-count';

/**
 * CMS content queries. Every function is a 'use cache' boundary so pages get
 * a static shell with streamed content (Cache Components). Revalidate via
 * cacheTag when the admin CMS lands — tags: 'site-config', '<model>'.
 */

const countBrands = () => getPrisma().brand.count({ where: { active: true } });

async function siteConfig<T = Record<string, unknown>>(key: string): Promise<T | null> {
  'use cache';
  cacheLife('hours');
  const [row, brandCount] = await Promise.all([
    getPrisma().siteConfig.findUnique({ where: { key } }),
    countBrands(),
  ]);
  return row ? fillBrandCount(row.data as T, brandCount) : null;
}

export const getHomepage = () => siteConfig<Record<string, any>>('homepage');
export const getHeader = () => siteConfig<Record<string, any>>('header');
export const getFooter = () => siteConfig<Record<string, any>>('footer');
export const getNavigation = () => siteConfig<Record<string, any>>('navigation');
export const getContact = () => siteConfig<Record<string, any>>('contact');
export const getSettings = () => siteConfig<Record<string, any>>('settings');
export const getSeo = () => siteConfig<Record<string, any>>('seo');

export async function getHeroSlider() {
  'use cache';
  cacheLife('hours');
  const [slider, brandCount] = await Promise.all([
    getPrisma().slider.findUnique({ where: { key: 'home-hero' } }),
    countBrands(),
  ]);
  return fillBrandCount(slider, brandCount);
}

/** Active professions/brands for nav dropdowns and listing pages. */
export async function getProfessions() {
  'use cache';
  cacheLife('hours');
  return getPrisma().profession.findMany({
    where: { active: true },
    orderBy: { order: 'asc' },
    select: {
      id: true, slugFr: true, slugEn: true, nameFr: true, nameEn: true,
      navTitleFr: true, navTitleEn: true, cardTextFr: true, cardTextEn: true, heroHeadlineFr: true, heroHeadlineEn: true,
      heroBadgeFr: true, heroBadgeEn: true,
      icon: true, order: true,
      heroImageUrl: true, coverImageUrl: true, overviewFr: true, overviewEn: true,
      whyChooseUsFr: true, whyChooseUsEn: true, recommendedBrandIds: true,
    },
  });
}

export async function getBrands() {
  'use cache';
  cacheLife('hours');
  return getPrisma().brand.findMany({
    where: { active: true },
    orderBy: { order: 'asc' },
    select: {
      id: true, slugFr: true, slugEn: true, name: true, logoUrl: true, order: true,
      taglineFr: true, taglineEn: true, shortDescFr: true, shortDescEn: true,
      cardTextFr: true, cardTextEn: true, coverImageUrl: true, heroImageUrl: true, countryFr: true, countryEn: true,
      category: true, audiences: true,
    },
  });
}

/** All published articles for listing pages (/blog, /articles). */
export async function getAllArticles() {
  'use cache';
  cacheLife('hours');
  return getPrisma().article.findMany({
    where: { status: 'published', deletedAt: null },
    orderBy: [{ publishedAt: 'desc' }, { order: 'asc' }],
    select: {
      id: true, slugFr: true, slugEn: true, type: true,
      titleFr: true, titleEn: true, subtitleFr: true, subtitleEn: true,
      categoryFr: true, categoryEn: true, categoriesFr: true, categoriesEn: true,
      tagsFr: true, tagsEn: true, introFr: true, introEn: true,
      imageUrl: true, coverImageUrl: true, imageAltFr: true, imageAltEn: true, gallery: true,
      metaFr: true, metaEn: true,
      publishedAt: true, publishedDateLabelFr: true, publishedDateLabelEn: true,
      featured: true,
    },
  });
}

export async function getReferences() {
  'use cache';
  cacheLife('hours');
  return getPrisma().reference.findMany({
    where: { active: true },
    orderBy: [{ featured: 'desc' }, { order: 'asc' }],
  });
}

/** Lightweight product list for overview cards ("Appareils phares"). */
export async function getAllProducts() {
  'use cache';
  cacheLife('hours');
  return getPrisma().product.findMany({
    where: { status: 'published', deletedAt: null },
    orderBy: [{ order: 'asc' }, { nameFr: 'asc' }],
    select: { id: true, brandId: true, nameFr: true, nameEn: true },
  });
}

/** Active questions shown on the after-sales page. */
export async function getSupportFaqs() {
  'use cache';
  cacheLife('hours');
  return getPrisma().faqItem.findMany({
    where: { active: true, scope: { in: ['warranty', 'sav'] } },
    orderBy: { order: 'asc' },
  });
}

export async function getEvents() {
  'use cache';
  cacheLife('hours');
  return getPrisma().event.findMany({
    where: { status: 'published' },
    orderBy: [{ kind: 'asc' }, { order: 'asc' }],
  });
}

export async function getArticles(opts?: { featured?: boolean; take?: number }) {
  'use cache';
  cacheLife('hours');
  return getPrisma().article.findMany({
    where: { status: 'published', ...(opts?.featured ? { featured: true } : {}) },
    orderBy: [{ publishedAt: 'desc' }, { order: 'asc' }],
    take: opts?.take,
  });
}

export async function getPageBySystemKey(systemKey: string) {
  'use cache';
  cacheLife('hours');
  const [page, brandCount] = await Promise.all([
    getPrisma().page.findUnique({ where: { systemKey } }),
    countBrands(),
  ]);
  return fillBrandCount(page, brandCount);
}

// ---------------------------------------------------------------------------
// /:slug resolver lookups (flat canonical routes)
// ---------------------------------------------------------------------------

/** Brand by slugFr, slugEn, or id (legacy ids == slugs). */
export async function findBrandBySlug(slug: string) {
  'use cache';
  cacheLife('hours');
  const prisma = getPrisma();
  return (
    (await prisma.brand.findFirst({
      where: { OR: [{ slugFr: slug }, { slugEn: slug }, { id: slug }] },
    })) ?? null
  );
}

export async function findProfessionBySlug(slug: string) {
  'use cache';
  cacheLife('hours');
  const prisma = getPrisma();
  return (
    (await prisma.profession.findFirst({
      where: { OR: [{ slugFr: slug }, { slugEn: slug }, { id: slug }] },
    })) ?? null
  );
}

/** Article by slugFr, slugEn, or legacy alias. */
export async function findArticleBySlug(slug: string) {
  'use cache';
  cacheLife('hours');
  const prisma = getPrisma();
  return (
    (await prisma.article.findFirst({
      where: {
        status: 'published',
        OR: [{ slugFr: slug }, { slugEn: slug }, { aliases: { has: slug } }],
      },
    })) ?? null
  );
}

/** Custom CMS page (no systemKey) by slug. */
export async function findCustomPageBySlug(slug: string) {
  'use cache';
  cacheLife('hours');
  const prisma = getPrisma();
  return (
    (await prisma.page.findFirst({
      where: {
        systemKey: null,
        status: 'published',
        OR: [{ slugFr: slug }, { slugEn: slug }],
      },
    })) ?? null
  );
}

/** Active SEO redirect rule for a path (e.g. "/old-page"). */
export async function findRedirect(fromPath: string) {
  'use cache';
  cacheLife('hours');
  return getPrisma().redirectRule.findFirst({ where: { fromPath, active: true } });
}

export async function getProductsByBrandId(brandId: string) {
  'use cache';
  cacheLife('hours');
  return getPrisma().product.findMany({
    where: { brandId, status: 'published', deletedAt: null },
    orderBy: [{ order: 'asc' }, { nameFr: 'asc' }],
  });
}

/** Products by legacy device ids (profession.recommendedDeviceIds etc.). */
export async function getProductsByIds(ids: string[]) {
  'use cache';
  cacheLife('hours');
  if (!ids.length) return [];
  return getPrisma().product.findMany({
    where: { id: { in: ids }, status: 'published', deletedAt: null },
    orderBy: [{ order: 'asc' }],
  });
}

export async function getArticlesBySlugs(slugs: string[]) {
  'use cache';
  cacheLife('hours');
  if (!slugs.length) return [];
  return getPrisma().article.findMany({
    where: { status: 'published', OR: [{ slugFr: { in: slugs } }, { slugEn: { in: slugs } }] },
  });
}

export interface MediaVariants {
  thumb?: string;
  large?: string;
}

/**
 * Map of media filename -> responsive variants, for building srcset on
 * card grids. Keyed by basename so any stored variant URL resolves.
 */
export async function getMediaVariants(): Promise<Record<string, MediaVariants>> {
  'use cache';
  cacheLife('hours');
  const assets = await getPrisma().mediaAsset.findMany({
    select: { url: true, optimizedUrl: true, thumbnailUrl: true },
  });
  const map: Record<string, MediaVariants> = {};
  for (const a of assets) {
    const large = a.optimizedUrl || a.url;
    const thumb = a.thumbnailUrl;
    // Index every variant URL basename so lookups from any stored form hit.
    for (const u of [a.url, a.optimizedUrl, a.thumbnailUrl]) {
      if (!u) continue;
      const file = u.split('/').pop()!;
      map[file] = { ...(map[file] ?? {}), thumb: map[file]?.thumb ?? thumb ?? undefined, large: map[file]?.large ?? large };
    }
  }
  return map;
}
