import { useTranslations } from 'next-intl';
import { ArrowRight } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { articleCategories } from '@/lib/articles';
import { pick } from '@/lib/i18n/pick';
import { entityHref } from '@/lib/i18n/paths';
import { mediaSrcSet } from '@/lib/media';
import type { getAllArticles, MediaVariants } from '@/lib/queries';
import type { AppLocale } from '@/i18n/routing';

type Article = Awaited<ReturnType<typeof getAllArticles>>[number];

/** One large article with up to three smaller ones stacked beside it. */
export function FeaturedArticles({ articles, locale, variants }: {
  articles: Article[];
  locale: AppLocale;
  variants: Record<string, MediaVariants>;
}) {
  const t = useTranslations();
  const [lead, ...others] = articles;
  if (!lead) return null;
  const side = others.slice(0, 3);

  const card =
    'group overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs transition-shadow hover:shadow-md';
  const photo = 'h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]';
  const category = (a: Article) => (
    <p className="text-xs font-bold uppercase tracking-wider text-[#007DA5]">{articleCategories(a, locale)[0]?.label}</p>
  );
  const date = (a: Article) => (
    <span className="text-xs text-slate-600">{pick(a.publishedDateLabelFr, a.publishedDateLabelEn, locale)}</span>
  );
  const image = (a: Article, sizes: string) => {
    const src = a.coverImageUrl || a.imageUrl;
    return (
      src && (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={src}
          srcSet={mediaSrcSet(src, variants)}
          sizes={sizes}
          alt={pick(a.imageAltFr, a.imageAltEn, locale) || pick(a.titleFr, a.titleEn, locale)}
          className={`absolute inset-0 ${photo}`}
        />
      )
    );
  };

  return (
    <div className={`grid gap-6 ${side.length ? 'lg:grid-cols-2' : ''}`}>
      <Link href={entityHref('article', lead.slugFr, lead.slugEn, locale)} className={`${card} flex flex-col`}>
        <div className="relative aspect-[16/10] overflow-hidden bg-[#e3f0f7] lg:aspect-auto lg:min-h-[320px] lg:flex-1">
          {image(lead, '(max-width: 1024px) 100vw, 600px')}
        </div>
        <div className="space-y-3 p-6 sm:p-7">
          {category(lead)}
          <h3 className="text-balance text-xl font-bold leading-snug text-[#102B3B] transition-colors group-hover:text-[#007DA5] sm:text-2xl">
            {pick(lead.titleFr, lead.titleEn, locale)}
          </h3>
          <p className="text-sm leading-relaxed text-slate-600 sm:text-base">{pick(lead.subtitleFr, lead.subtitleEn, locale)}</p>
          <div className="flex items-center justify-between gap-3 pt-2">
            <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#007DA5] group-hover:underline">
              {t('articles.readMore')}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </span>
            {date(lead)}
          </div>
        </div>
      </Link>

      {side.length > 0 && (
        <div className="flex flex-col gap-6">
          {side.map((a) => (
            <Link key={a.id} href={entityHref('article', a.slugFr, a.slugEn, locale)} className={`${card} flex flex-1 flex-col sm:flex-row`}>
              <div className="relative aspect-[16/10] shrink-0 overflow-hidden bg-[#e3f0f7] sm:aspect-auto sm:w-48">
                {image(a, '(max-width: 640px) 100vw, 200px')}
              </div>
              <div className="flex min-w-0 flex-1 flex-col justify-center gap-2 p-5">
                {category(a)}
                <h3 className="text-base font-bold leading-snug text-[#102B3B] transition-colors group-hover:text-[#007DA5] sm:text-lg">
                  {pick(a.titleFr, a.titleEn, locale)}
                </h3>
                <p className="line-clamp-2 text-sm leading-relaxed text-slate-600">{pick(a.subtitleFr, a.subtitleEn, locale)}</p>
                {date(a)}
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
