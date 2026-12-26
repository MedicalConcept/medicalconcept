import { NextIntlClientProvider } from 'next-intl';
import { getMessages } from 'next-intl/server';
import Link from 'next/link';
import type { AppLocale } from '@/i18n/routing';
import t from '@/locales/fr/cms.json';

/** A page of the site shown to the team before visitors see it, under a bar that says so. */
export async function PreviewFrame({ path, editor, locale, isWaiting, children }: {
  path: string;
  editor: string;
  locale: AppLocale;
  /** Visitors don't see this version yet. */
  isWaiting: boolean;
  children: React.ReactNode;
}) {
  const languages = [['fr', t.form.french], ['en', t.form.english]] as const;
  return (
    <>
      <div className="sticky top-0 z-40 flex flex-col gap-2 border-b border-line bg-amber-50 px-4 py-2 text-sm text-amber-900 sm:flex-row sm:items-center sm:justify-between sm:gap-6 md:px-8">
        <p className="font-semibold">{isWaiting ? t.preview.waiting : t.preview.same}</p>
        <div className="flex items-center gap-5">
          <nav aria-label={t.preview.language} className="flex gap-1">
            {languages.map(([code, label]) => (
              <Link
                key={code} href={code === 'fr' ? path : `${path}?langue=en`} aria-current={code === locale ? 'page' : undefined}
                className={`inline-flex min-h-[36px] items-center rounded-lg px-3 font-semibold ${code === locale ? 'bg-[#007DA5] text-white' : 'hover:underline'}`}
              >
                {label}
              </Link>
            ))}
          </nav>
          <Link href={editor} className="inline-flex min-h-[36px] items-center whitespace-nowrap font-semibold underline">{t.preview.back}</Link>
        </div>
      </div>
      <main lang={locale} className="flex-1 bg-surface">
        <NextIntlClientProvider locale={locale} messages={await getMessages({ locale })}>{children}</NextIntlClientProvider>
      </main>
    </>
  );
}
