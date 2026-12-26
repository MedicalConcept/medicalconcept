import { useTranslations } from 'next-intl';
import { ArrowRight } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { articleCategories } from '@/lib/articles';
import { pick } from '@/lib/i18n/pick';
import { entityHref } from '@/lib/i18n/paths';
import { mediaSrcSet } from '@/lib/media';
import type { MediaVariants } from '@/lib/queries';
import type { AppLocale } from '@/i18n/routing';

const TYPES = ['article', 'event', 'congres'] as const;

/** Card grid for published articles — used by /blog and /articles. */
export function ArticleGrid({ articles, locale, variants = {}, showType = false, showFeatured = true }: {
  articles: any[];
  locale: AppLocale;
  variants?: Record<string, MediaVariants>;
  showType?: boolean;
  showFeatured?: boolean;
}) {
  const t = useTranslations();
  if (!articles.length) {
    return <p className="py-16 text-center text-ink-faint">{t('articles.noArticlesYet')}</p>;
  }
  return (
    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {articles.map((a) => {
        const href = entityHref('article', a.slugFr, a.slugEn, locale);
        const image = a.coverImageUrl || a.imageUrl;
        const type = TYPES.find((value) => value === a.type);
        return (
          <Link
            key={a.id}
            href={href}
            className="group flex flex-col overflow-hidden rounded-2xl border border-line/90 bg-surface shadow-xs transition-shadow hover:shadow-md"
          >
            <div className="aspect-[16/10] overflow-hidden bg-accent">
              {image && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={image}
                  srcSet={mediaSrcSet(image, variants)}
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                  alt={pick(a.imageAltFr, a.imageAltEn, locale) || pick(a.titleFr, a.titleEn, locale)}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                />
              )}
            </div>
            <div className="flex flex-1 flex-col p-6">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                {showFeatured && a.featured && (
                  <span className="rounded-full bg-brand/10 px-2.5 py-0.5 font-semibold text-brand">
                    {t('articles.featured')}
                  </span>
                )}
                {showType && type && (
                  <span className="rounded-full bg-muted px-2.5 py-0.5 font-medium text-ink-soft">
                    {t(`articles.types.${type}`)}
                  </span>
                )}
                {articleCategories(a, locale)[0] && (
                  <span className="font-bold uppercase tracking-wider text-brand">
                    {articleCategories(a, locale)[0].label}
                  </span>
                )}
              </div>
              <h3 className="mt-2 text-base font-bold leading-snug text-heading transition-colors group-hover:text-brand sm:text-lg">
                {pick(a.titleFr, a.titleEn, locale)}
              </h3>
              {pick(a.subtitleFr, a.subtitleEn, locale) && (
                <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-ink-soft">
                  {pick(a.subtitleFr, a.subtitleEn, locale)}
                </p>
              )}
              <div className="mt-auto flex items-center justify-between gap-3 pt-4 text-sm">
                <span className="inline-flex items-center gap-1.5 font-bold text-brand group-hover:underline">
                  {t('articles.readMore')}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="text-xs text-ink-muted">
                  {pick(a.publishedDateLabelFr, a.publishedDateLabelEn, locale)}
                </span>
              </div>
            </div>
          </Link>
        );
      })}
    </div>
  );
}
