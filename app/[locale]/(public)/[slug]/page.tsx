import type { Metadata } from 'next';
import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { redirect } from '@/i18n/navigation';
import {
  findBrandBySlug,
  findProfessionBySlug,
  findArticleBySlug,
  findCustomPageBySlug,
  findRedirect,
} from '@/lib/queries';
import { pick } from '@/lib/i18n/pick';
import { entityHref } from '@/lib/i18n/paths';
import { CmsPage } from '@/components/entity/cms-page';
import type { AppLocale } from '@/i18n/routing';

type Params = Promise<{ locale: string; slug: string }>;

/**
 * Flat catch-all route.
 *   1. SEO redirect rules
 *   2. Brand / Profession / Article -> 301 to the nested canonical URL
 *      (/marques/{slug}, /solutions-par-metier/{slug}, /blog/articles/{slug})
 *   3. Custom CMS page -> rendered here (flat slug IS its canonical URL)
 *   4. 404
 */
async function resolve(slug: string, locale: AppLocale) {
  // 1. SEO redirects — check the locale-prefixed path first, then the FR path.
  const candidates = locale === 'en' ? [`/en/${slug}`, `/${slug}`] : [`/${slug}`];
  for (const path of candidates) {
    const rule = await findRedirect(path);
    if (rule) return { redirectTo: rule.toPath };
  }

  // 2. Entities live under section routes now — flat hits 301 to canonical.
  const brand = await findBrandBySlug(slug);
  if (brand?.active) {
    return { redirectTo: entityHref('brand', brand.slugFr, brand.slugEn, locale) };
  }

  const profession = await findProfessionBySlug(slug);
  if (profession?.active) {
    return { redirectTo: entityHref('profession', profession.slugFr, profession.slugEn, locale) };
  }

  const article = await findArticleBySlug(slug);
  if (article) {
    return { redirectTo: entityHref('article', article.slugFr, article.slugEn, locale) };
  }

  // 3. Custom CMS pages keep flat canonical URLs.
  const page = await findCustomPageBySlug(slug);
  if (page) {
    const canonical = locale === 'en' ? page.slugEn || page.slugFr : page.slugFr || page.slugEn;
    return { type: 'page' as const, entity: page, canonical };
  }

  return null;
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, slug } = await params;
  const resolved = await resolve(slug, locale as AppLocale);
  if (!resolved || resolved.type !== 'page') return {};

  const page = resolved.entity as any;
  const loc = locale as AppLocale;
  const title = pick(page.seoTitleFr, page.seoTitleEn, loc) ||
    pick(page.titleFr, page.titleEn, loc);
  const description = pick(page.seoDescriptionFr, page.seoDescriptionEn, loc) ||
    pick(page.subtitleFr, page.subtitleEn, loc);

  return {
    title,
    description: description || undefined,
    alternates: {
      canonical: `/${resolved.canonical}`,
      languages: {
        fr: `/${page.slugFr || page.slugEn || resolved.canonical}`,
        en: `/en/${page.slugEn || page.slugFr || resolved.canonical}`,
      },
    },
  };
}

export default function SlugPage({ params }: { params: Params }) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-5xl px-4 py-16 text-slate-400">Chargement…</div>}>
      <SlugContent params={params} />
    </Suspense>
  );
}

async function SlugContent({ params }: { params: Params }) {
  const { locale, slug } = await params;
  const loc = locale as AppLocale;

  const resolved = await resolve(slug, loc);

  if (!resolved) notFound();

  if ('redirectTo' in resolved) {
    redirect({ href: resolved.redirectTo as never, locale: loc });
  }

  // Canonical slug enforcement for CMS pages (other-locale slug).
  if (resolved.canonical && slug !== resolved.canonical) {
    redirect({ href: `/${resolved.canonical}` as never, locale: loc });
  }

  return <CmsPage page={resolved.entity} locale={loc} />;
}
