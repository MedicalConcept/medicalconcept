import { NotFoundContent } from '@/components/not-found-content';
import type { AppLocale } from '@/i18n/routing';

/** The content sits in the layout because not-found.tsx doesn't receive the locale. */
export default async function MissingLayout({ children, params }: { children: React.ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  return (
    <>
      <NotFoundContent locale={locale as AppLocale} />
      {children}
    </>
  );
}
