import { SiteHeader } from '@/components/site-header';
import { SiteFooter } from '@/components/site-footer';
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
  return (
    <>
      <SiteHeader locale={locale as AppLocale} />
      <main className="flex-1">{children}</main>
      <SiteFooter locale={locale as AppLocale} />
      <WhatsAppButton locale={locale as AppLocale} />
    </>
  );
}
