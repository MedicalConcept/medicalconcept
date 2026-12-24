import type { Metadata } from 'next';
import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { redirect } from '@/i18n/navigation';
import { findBrandBySlug } from '@/lib/queries';
import { pick } from '@/lib/i18n/pick';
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
  const title = pick(brand.seoTitleFr, brand.seoTitleEn, loc) || brand.name;
  const description =
    pick(brand.seoDescriptionFr, brand.seoDescriptionEn, loc) ||
    pick(brand.heroSubtitleFr || brand.shortDescFr, brand.heroSubtitleEn || brand.shortDescEn, loc) ||
    undefined;
  const image = brand.ogImage || brand.heroImageUrl || brand.coverImageUrl;
  return {
    title,
    description,
    openGraph: { title, description, images: image ? [image] : undefined },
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
    <Suspense fallback={<div className="min-h-screen bg-[#f0f6fa]" />}>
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
