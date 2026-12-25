'use client';

import { useTranslations } from 'next-intl';
import { useState, type ComponentProps } from 'react';
import { ArrowRight, ArrowUpDown, RotateCcw, Search } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { GRID_COLS_CLASS, GridViewToggle, useGridColumns } from '@/components/listing/grid-view';
import { matchesSearch, type ArticleCategory } from '@/lib/articles';

export interface ArticleListItem {
  id: string;
  href: ComponentProps<typeof Link>['href'];
  title: string;
  subtitle: string;
  meta: string;
  /** ISO day (yyyy-mm-dd), used to sort and filter. */
  date: string;
  dateLabel: string;
  categories: ArticleCategory[];
  image: string;
  imageSrcSet?: string;
  imageAlt: string;
  thumbs: string[];
  searchText: string;
}

interface ArticleBrowserProps {
  items: ArticleListItem[];
  categories: ArticleCategory[];
  initialCategory?: string;
  initialQuery?: string;
}

const FIELD =
  'min-h-[44px] w-full rounded-xl border border-slate-300 bg-white py-2.5 text-base text-[#102B3B] placeholder:text-slate-500 focus:border-[#007DA5] focus:outline-none focus:ring-2 focus:ring-[#007DA5]/20 sm:text-sm';
const LABEL = 'mb-1.5 block text-[13px] font-semibold text-slate-700';

/** Full article list with search, category, period and sort controls. */
export function ArticleBrowser({ items, categories, initialCategory = '', initialQuery = '' }: ArticleBrowserProps) {
  const [category, setCategory] = useState(initialCategory);
  const [query, setQuery] = useState(initialQuery);
  const [oldestFirst, setOldestFirst] = useState(false);
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [cols, setCols] = useGridColumns(1, 'mc-article-columns');
  const wide = cols === 1;
  const t = useTranslations();

  const results = items
    .filter((a) => !category || a.categories.some((c) => c.key === category))
    .filter((a) => (!from || a.date >= from) && (!to || a.date <= to))
    .filter((a) => matchesSearch([a.searchText], query))
    .sort((a, b) => (oldestFirst ? a.date.localeCompare(b.date) : b.date.localeCompare(a.date)));

  const narrowed = Boolean(category || query.trim() || from || to);
  const filtered = narrowed || oldestFirst;

  // Keep the address shareable without reloading the page.
  function selectCategory(key: string) {
    setCategory(key);
    const url = new URL(window.location.href);
    if (key) url.searchParams.set('category', key);
    else url.searchParams.delete('category');
    window.history.replaceState(null, '', url);
  }

  function reset() {
    setCategory('');
    setQuery('');
    setOldestFirst(false);
    setFrom('');
    setTo('');
    window.history.replaceState(null, '', window.location.pathname);
  }

  const count = t('articles.shown', { count: results.length });

  return (
    <div className="space-y-8">
      <section
        aria-label={t('articles.articleSearchFilters')}
        className="space-y-5 rounded-2xl border border-slate-200/90 bg-[#f8fbfd] p-5 sm:p-6"
      >
        <div className="grid items-end gap-4 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <label htmlFor="articles-search" className={LABEL}>{t('articles.searchArticles')}</label>
            <div className="relative">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" aria-hidden="true" />
              <input
                id="articles-search"
                type="search"
                value={query}
                maxLength={100}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t('articles.titleKeywordBrandInbodyTecar')}
                className={`${FIELD} pl-10 pr-3`}
              />
            </div>
          </div>
          <div className="lg:col-span-3">
            <label htmlFor="articles-sort" className={LABEL}>{t('articles.sortDate')}</label>
            <div className="relative">
              <ArrowUpDown className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" aria-hidden="true" />
              <select
                id="articles-sort"
                value={oldestFirst ? 'oldest' : 'newest'}
                onChange={(e) => setOldestFirst(e.target.value === 'oldest')}
                className={`${FIELD} pl-10 pr-3 font-medium`}
              >
                <option value="newest">{t('articles.newestFirst')}</option>
                <option value="oldest">{t('articles.oldestFirst')}</option>
              </select>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2 lg:col-span-4">
            <div>
              <label htmlFor="articles-from" className={LABEL}>{t('articles.from')}</label>
              <input id="articles-from" type="date" value={from} max={to || undefined} onChange={(e) => setFrom(e.target.value)} className={`${FIELD} px-3`} />
            </div>
            <div>
              <label htmlFor="articles-to" className={LABEL}>{t('articles.to')}</label>
              <input id="articles-to" type="date" value={to} min={from || undefined} onChange={(e) => setTo(e.target.value)} className={`${FIELD} px-3`} />
            </div>
          </div>
        </div>

        <div className="flex flex-col justify-between gap-4 border-t border-slate-200/80 pt-4 sm:flex-row sm:items-center">
          <div role="group" aria-label={t('articles.filterCategory')} className="flex flex-wrap gap-2">
            {[{ key: '', label: t('articles.all') }, ...categories].map((c) => (
              <button
                key={c.key}
                type="button"
                aria-pressed={c.key === category}
                onClick={() => selectCategory(c.key)}
                className={`min-h-[40px] rounded-xl border px-4 py-2 text-sm font-semibold transition-colors ${
                  c.key === category
                    ? 'border-[#007DA5] bg-[#007DA5] text-white'
                    : 'border-slate-200 bg-white text-[#102B3B] hover:border-[#007DA5] hover:text-[#007DA5]'
                }`}
              >
                {c.label}
              </button>
            ))}
          </div>
          <div className="flex shrink-0 items-center gap-4 text-sm">
            <span role="status" className="font-medium tabular-nums text-slate-600">{count}</span>
            {filtered && (
              <button type="button" onClick={reset} className="inline-flex min-h-[36px] items-center gap-1.5 font-bold text-[#007DA5] hover:underline">
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                {t('articles.reset')}
              </button>
            )}
            {/* Phones always show one column. */}
            <div className="hidden md:block">
              <GridViewToggle value={cols} onChange={setCols} />
            </div>
          </div>
        </div>
      </section>

      {results.length === 0 ? (
        <div className="space-y-2 rounded-2xl border border-slate-200/90 bg-[#f8fbfd] p-10 text-center">
          <p className="text-lg font-bold text-[#102B3B]">{t('articles.noArticlesMatchTheseCriteria')}</p>
          <p className="text-sm text-slate-600">
            {t('articles.widenDatesChangeSearchReset')}
          </p>
        </div>
      ) : (
        <>
        <div className={`grid gap-6 sm:gap-7 ${GRID_COLS_CLASS[cols]}`}>
          {results.map((a) => (
            <article
              key={a.id}
              className={`group overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs transition-shadow hover:shadow-md ${
                wide ? 'grid md:grid-cols-12' : 'flex flex-col'
              }`}
            >
              <Link href={a.href} tabIndex={-1} aria-hidden="true" className={`relative block aspect-[16/10] overflow-hidden bg-[#e3f0f7] ${wide ? 'md:col-span-4 md:aspect-auto md:min-h-[240px]' : ''}`}>
                {a.image && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={a.image}
                    srcSet={a.imageSrcSet}
                    sizes={cols === 2 ? '(max-width: 768px) 100vw, 600px' : '(max-width: 768px) 100vw, 420px'}
                    alt={a.imageAlt}
                    loading="lazy"
                    className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                )}
              </Link>
              <div className={`flex flex-1 flex-col justify-between gap-5 p-6 ${wide ? 'sm:p-7 md:col-span-8' : ''}`}>
                <div className="space-y-2.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    {a.categories.map((c, i) => (
                      <span key={c.key} className="flex items-center gap-2">
                        {i > 0 && <span aria-hidden="true" className="text-slate-300">/</span>}
                        <button type="button" onClick={() => selectCategory(c.key)} className="font-bold uppercase tracking-wider text-[#007DA5] hover:underline">
                          {c.label}
                        </button>
                      </span>
                    ))}
                    <span aria-hidden="true" className="text-slate-300">·</span>
                    <time dateTime={a.date} className="font-medium text-slate-600">{a.dateLabel}</time>
                  </div>
                  <h2 className={`text-balance text-xl font-bold leading-snug text-[#102B3B] transition-colors group-hover:text-[#007DA5] ${wide ? 'md:text-2xl' : ''}`}>
                    <Link href={a.href}>{a.title}</Link>
                  </h2>
                  <p className="text-sm leading-relaxed text-slate-600">{a.subtitle}</p>
                  {a.thumbs.length > 0 && (
                    <div className="flex gap-2 pt-1">
                      {a.thumbs.map((src) => (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img key={src} src={src} alt="" loading="lazy" className="h-12 w-12 rounded-lg border border-slate-200 object-cover object-top" />
                      ))}
                    </div>
                  )}
                </div>
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
                  <span className="text-[13px] font-medium text-slate-600">{a.meta}</span>
                  <Link href={a.href} aria-label={`${t('articles.readArticle')} : ${a.title}`} className="inline-flex min-h-[36px] items-center gap-1.5 text-sm font-bold text-[#007DA5] hover:underline">
                    {t('articles.readArticle')}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
        <div className="flex flex-col items-center gap-2 pt-2 text-center text-sm text-slate-600">
          <p>
            {narrowed
              ? t('articles.endResultsTheseFilters')
              : t('articles.youHaveReachedEndArticles')}
          </p>
          {narrowed && (
            <button type="button" onClick={reset} className="min-h-[36px] font-bold text-[#007DA5] hover:underline">
              {t('articles.viewAllArticles', { count: items.length })}
            </button>
          )}
        </div>
        </>
      )}
    </div>
  );
}
