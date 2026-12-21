import type { Metadata } from 'next';
import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { redirect } from '@/i18n/navigation';
import { findBrandBySlug } from '@/lib/queries';
import { entityHref, entityUrl } from '@/lib/i18n/paths';
import { BrandPage } from '@/components/entity/brand-page';
import type { AppLocale } from '@/i18n/routing';

type Params = Promise<{ locale: string; slug: string }>;

async function resolve(slug: string) {
  return findBrandBySlug(slug);
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, slug } = await params;
  const brand = await resolve(slug);
  if (!brand || !brand.active) return {};
  const loc = locale as AppLocale;
  return {
    title: brand.seoTitleFr || brand.seoTitleEn
      ? (loc === 'en' ? brand.seoTitleEn || brand.seoTitleFr : brand.seoTitleFr || brand.seoTitleEn)
      : brand.name,
    description: (loc === 'en' ? brand.seoDescriptionEn || brand.seoDescriptionFr : brand.seoDescriptionFr || brand.seoDescriptionEn) || undefined,
    alternates: {
      canonical: entityUrl('brand', brand.slugFr, brand.slugEn, loc),
      languages: {
        fr: entityUrl('brand', brand.slugFr, brand.slugEn, 'fr'),
        en: entityUrl('brand', brand.slugFr, brand.slugEn, 'en'),
      },
    },
  };
}

export default function BrandSlugPage({ params }: { params: Params }) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-5xl px-4 py-16 text-slate-400">Chargement…</div>}>
      <BrandSlugContent params={params} />
    </Suspense>
  );
}

async function BrandSlugContent({ params }: { params: Params }) {
  const { locale, slug } = await params;
  const loc = locale as AppLocale;
  const brand = await resolve(slug);

  if (!brand || !brand.active) notFound();

  const canonical = loc === 'en' ? brand.slugEn : brand.slugFr;
  if (slug !== canonical) {
    redirect({ href: entityHref('brand', brand.slugFr, brand.slugEn, loc), locale: loc });
  }

  return <BrandPage brand={brand} locale={loc} />;
}
