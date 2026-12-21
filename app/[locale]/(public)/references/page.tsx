import { redirect } from '@/i18n/navigation';
import type { AppLocale } from '@/i18n/routing';

/**
 * /references has no dedicated page — client references are testimonials
 * shown on the homepage. Redirect to the homepage section instead.
 */
export default async function ReferencesRedirect({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  redirect({ href: '/#references' as never, locale: locale as AppLocale });
}
