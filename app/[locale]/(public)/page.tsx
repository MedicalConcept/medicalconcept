import { getT } from '@/i18n/server';
import type { Metadata } from 'next';
import { HomeContent } from '@/components/home-content';
import type { AppLocale } from '@/i18n/routing';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getT(locale);
  return {
    title: {
      absolute: t('home.medicalConceptTunisiaHighEnd'),
    },
    description: t('home.officialDistributorWorldLeadingBrands'),
  };
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  return <HomeContent locale={locale as AppLocale} />;
}
