import { NextIntlClientProvider } from 'next-intl';
import { getMessages, setRequestLocale } from 'next-intl/server';
import type { AppLocale } from '@/i18n/routing';
import type { Drawing } from '@/lib/cms/live';
import { LivePreview } from './live-preview';

/** The page shown in the frame of an editor. */
export async function LiveFrame({ locale, draw }: { locale: AppLocale; draw: (form: FormData) => Promise<Drawing> }) {
  setRequestLocale(locale);
  return (
    <main lang={locale} className="flex-1 bg-surface">
      <NextIntlClientProvider locale={locale} messages={await getMessages({ locale })}><LivePreview draw={draw} /></NextIntlClientProvider>
    </main>
  );
}
