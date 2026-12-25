import { getT } from '@/i18n/server';
import { ArrowRight } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { getPageBySystemKey, getProfessions } from '@/lib/queries';
import { pick } from '@/lib/i18n/pick';
import { entityHref } from '@/lib/i18n/paths';
import { PageHero } from '@/components/common/page-hero';
import type { AppLocale } from '@/i18n/routing';

export async function NotFoundContent({ locale }: { locale: AppLocale }) {
  const t = await getT(locale);
  const [page, professions] = await Promise.all([getPageBySystemKey('not-found'), getProfessions()]);

  return (
    <>
      <PageHero
        badge={pick(page?.heroBadgeFr, page?.heroBadgeEn, locale) || t('notFound.error404')}
        title={pick(page?.titleFr, page?.titleEn, locale) || t('notFound.pageNotFound')}
        subtitle={
          pick(page?.subtitleFr, page?.subtitleEn, locale) ||
          t('notFound.requestedPageDoesNotExist')
        }
      >
        <form action="/api/search" className="max-w-2xl">
          <input type="hidden" name="locale" value={locale} />
          <label htmlFor="site-search" className="mb-2 block text-sm font-semibold text-slate-700">
            {t('notFound.searchSite')}
          </label>
          <div className="flex flex-col gap-3 sm:flex-row">
            <input
              id="site-search"
              name="q"
              type="search"
              required
              maxLength={100}
              placeholder="InBody, Human Tecar, Lojer..."
              className="min-h-[44px] flex-1 rounded-lg border border-slate-300 bg-white px-4 text-base text-slate-800 focus:border-[#007DA5] focus:outline-none focus:ring-1 focus:ring-[#007DA5] sm:text-sm"
            />
            <button type="submit" className="min-h-[44px] rounded-lg bg-[#007DA5] px-6 text-sm font-bold text-white transition-colors hover:bg-[#006589]">
              {t('notFound.search')}
            </button>
          </div>
        </form>
        <Link href="/" className="inline-flex min-h-[40px] items-center gap-2 text-sm font-semibold text-[#007DA5] hover:underline">
          {t('notFound.backHome')}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </PageHero>

      <section className="mx-auto max-w-7xl px-4 py-12 md:px-8 md:py-16">
        <h2 className="mb-8 text-2xl font-extrabold tracking-tight text-[#102B3B] sm:text-3xl">{t('notFound.you')}</h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {professions.map((p) => (
            <Link
              key={p.id}
              href={entityHref('profession', p.slugFr, p.slugEn, locale)}
              className="group flex min-h-[88px] items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-5 text-sm font-bold text-[#102B3B] transition-colors hover:border-[#007DA5] hover:text-[#007DA5]"
            >
              {pick(p.navTitleFr || p.nameFr, p.navTitleEn || p.nameEn, locale)}
              <ArrowRight className="h-4 w-4 shrink-0 transition-transform group-hover:translate-x-1" aria-hidden="true" />
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}
