import type { Metadata } from 'next';
import { HomeContent } from '@/components/home-content';
import type { AppLocale } from '@/i18n/routing';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const isEn = locale === 'en';
  return {
    title: {
      absolute: isEn
        ? 'Medical Concept Tunisia — High-End Medical & Sports Technologies'
        : 'Medical Concept Tunisie — Technologies médicales haut de gamme',
    },
    description: isEn
      ? 'Official distributor of world-leading brands in body composition, rehabilitation, physiotherapy and medical aesthetics.'
      : 'Distributeur officiel des plus grandes marques mondiales en analyse corporelle, rééducation, physiothérapie et esthétique.',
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
