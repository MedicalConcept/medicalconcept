import type { Metadata } from 'next';
import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { redirect } from '@/i18n/navigation';
import { findProfessionBySlug } from '@/lib/queries';
import { entityHref, entityUrl } from '@/lib/i18n/paths';
import { ProfessionPage } from '@/components/entity/profession-page';
import type { AppLocale } from '@/i18n/routing';

type Params = Promise<{ locale: string; slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, slug } = await params;
  const profession = await findProfessionBySlug(slug);
  if (!profession || !profession.active) return {};
  const loc = locale as AppLocale;
  const title = loc === 'en'
    ? profession.seoTitleEn || profession.seoTitleFr || profession.nameEn || profession.nameFr
    : profession.seoTitleFr || profession.seoTitleEn || profession.nameFr || profession.nameEn;
  const description = loc === 'en'
    ? profession.seoDescriptionEn || profession.heroSubheadlineEn || profession.heroSubheadlineFr
    : profession.seoDescriptionFr || profession.heroSubheadlineFr || profession.heroSubheadlineEn;
  const image = profession.ogImage || profession.heroImageUrl || profession.coverImageUrl;
  return {
    title,
    description: description || undefined,
    openGraph: { title, description: description || undefined, images: image ? [image] : undefined },
    alternates: {
      canonical: entityUrl('profession', profession.slugFr, profession.slugEn, loc),
      languages: {
        fr: entityUrl('profession', profession.slugFr, profession.slugEn, 'fr'),
        en: entityUrl('profession', profession.slugFr, profession.slugEn, 'en'),
      },
    },
  };
}

export default function ProfessionSlugPage({ params }: { params: Params }) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#f0f6fa]" />}>
      <ProfessionSlugContent params={params} />
    </Suspense>
  );
}

async function ProfessionSlugContent({ params }: { params: Params }) {
  const { locale, slug } = await params;
  const loc = locale as AppLocale;
  const profession = await findProfessionBySlug(slug);

  if (!profession || !profession.active) notFound();

  const canonical = loc === 'en' ? profession.slugEn : profession.slugFr;
  if (slug !== canonical) {
    redirect({ href: entityHref('profession', profession.slugFr, profession.slugEn, loc), locale: loc });
  }

  return <ProfessionPage profession={profession} locale={loc} />;
}
