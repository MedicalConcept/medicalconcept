import { Link } from '@/i18n/navigation';
import { pick } from '@/lib/i18n/pick';
import { entityHref } from '@/lib/i18n/paths';
import type { AppLocale } from '@/i18n/routing';

const TYPE_LABELS: Record<string, { fr: string; en: string }> = {
  article: { fr: 'Article', en: 'Article' },
  event: { fr: 'Événement', en: 'Event' },
  congres: { fr: 'Congrès', en: 'Congress' },
};

/** Card grid for published articles — used by /blog and /articles. */
export function ArticleGrid({ articles, locale, showType = false }: {
  articles: any[];
  locale: AppLocale;
  showType?: boolean;
}) {
  if (!articles.length) {
    return <p className="py-16 text-center text-slate-400">Aucun article pour le moment.</p>;
  }
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {articles.map((a) => {
        const href = entityHref('article', a.slugFr, a.slugEn, locale);
        const image = a.coverImageUrl || a.imageUrl;
        const typeLabel = TYPE_LABELS[a.type];
        return (
          <Link
            key={a.id}
            href={href}
            className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
          >
            {image && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={image}
                alt={pick(a.imageAltFr, a.imageAltEn, locale) || pick(a.titleFr, a.titleEn, locale)}
                className="aspect-[16/9] w-full object-cover"
              />
            )}
            <div className="flex flex-1 flex-col p-5">
              <div className="mb-2 flex flex-wrap items-center gap-2 text-xs">
                {a.featured && (
                  <span className="rounded-full bg-[#007DA5]/10 px-2.5 py-0.5 font-semibold text-[#007DA5]">
                    {locale === 'en' ? 'Featured' : 'À la une'}
                  </span>
                )}
                {showType && typeLabel && (
                  <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-medium text-slate-600">
                    {typeLabel[locale === 'en' ? 'en' : 'fr']}
                  </span>
                )}
                {(pick(a.categoryFr, a.categoryEn, locale)) && (
                  <span className="text-[#007DA5]">{pick(a.categoryFr, a.categoryEn, locale)}</span>
                )}
              </div>
              <h3 className="font-bold text-[#102B3B] group-hover:text-[#007DA5]">
                {pick(a.titleFr, a.titleEn, locale)}
              </h3>
              {pick(a.subtitleFr, a.subtitleEn, locale) && (
                <p className="mt-1 line-clamp-2 text-sm text-slate-500">
                  {pick(a.subtitleFr, a.subtitleEn, locale)}
                </p>
              )}
              {(pick(a.publishedDateLabelFr, a.publishedDateLabelEn, locale)) && (
                <p className="mt-auto pt-3 text-xs text-slate-400">
                  {pick(a.publishedDateLabelFr, a.publishedDateLabelEn, locale)}
                </p>
              )}
            </div>
          </Link>
        );
      })}
    </div>
  );
}
