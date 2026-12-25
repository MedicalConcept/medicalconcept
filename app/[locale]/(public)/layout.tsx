import { getT } from '@/i18n/server';
import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
import { ScrollTopButton } from '@/components/scroll-top-button';
import { WhatsAppButton } from '@/components/whatsapp-button';
import type { AppLocale } from '@/i18n/routing';

export default async function PublicLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getT(locale);
  return (
    <>
      <SiteHeader locale={locale as AppLocale} />
      <main className="flex-1">{children}</main>
      <SiteFooter locale={locale as AppLocale} />
      <ScrollTopButton label={t('common.backToTop')} />
      <WhatsAppButton locale={locale as AppLocale} />
    </>
  );
}
