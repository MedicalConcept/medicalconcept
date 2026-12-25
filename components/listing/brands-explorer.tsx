'use client';

import { useTranslations } from 'next-intl';
import { ThemedLogo } from '@/components/common/themed-logo';
import { useState } from 'react';
import { ImageOff } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { CmsLink } from '@/components/cms-link';
import { CountryFlag } from '@/components/common/country-flag';
import { GRID_COLS_CLASS, GridViewToggle, useGridColumns } from '@/components/listing/grid-view';
import type { AppLocale } from '@/i18n/routing';

export interface BrandCardData {
  id: string;
  name: string;
  href: string | { pathname: string; params?: Record<string, string> };
  image: string;
  srcSet?: string;
  logo: string;
  category: string;
  categoryLabel: string;
  country: string;
  summary: string;
  keyProducts: string;
  professions: { label: string; href: string | { pathname: string; params?: Record<string, string> } }[];
}

const FILTERS = ['all', 'reeducation', 'diagnostic', 'esthetique'] as const;

export function BrandsExplorer({ brands, locale }: { brands: BrandCardData[]; locale: AppLocale }) {
  const t = useTranslations();
  const [filter, setFilter] = useState<string>('all');
  const [cols, setCols] = useGridColumns(2);
  const shown = filter === 'all' ? brands : brands.filter((b) => b.category === filter);

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 border-b border-line/80 pb-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex w-full flex-wrap items-center gap-1.5 rounded-xl bg-muted p-1.5 sm:w-fit">
          {FILTERS.map((id) => {
            const count = id === 'all' ? brands.length : brands.filter((b) => b.category === id).length;
            const activeTab = filter === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => setFilter(id)}
                className={`min-h-[40px] shrink-0 whitespace-nowrap rounded-lg px-3.5 py-2 text-[13px] font-semibold transition-colors sm:text-sm ${
                  activeTab ? 'bg-surface text-heading shadow-sm' : 'text-ink-soft hover:text-heading'
                }`}
              >
                {t(`brands.filters.${id}`)}
                {id === 'all' ? ` (${count})` : ''}
              </button>
            );
          })}
        </div>
        <div className="flex items-center gap-3">
          <span className="text-[13px] font-medium tabular-nums text-ink-soft">
            {t('brands.shown', { count: shown.length })}
          </span>
          <GridViewToggle value={cols} onChange={setCols} labels={{ 1: t('common.columns.1'), 2: t('common.columns.2'), 3: t('common.columns.3') }} />
        </div>
      </div>

      <div className={`grid gap-6 lg:gap-8 ${GRID_COLS_CLASS[cols]}`}>
        {shown.map((b) => (
          <article
            key={b.id}
            className={`group flex overflow-hidden rounded-2xl border border-line/90 bg-surface shadow-sm transition duration-200 hover:border-[#007DA5]/40 hover:shadow-md ${
              cols === 1 ? 'flex-col md:flex-row' : 'flex-col'
            }`}
          >
            <Link
              href={b.href as never}
              className={`relative block aspect-[16/9] overflow-hidden bg-muted ${
                cols === 1 ? 'md:aspect-auto md:w-2/5 md:self-stretch' : ''
              }`}
            >
              {b.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={b.image}
                  srcSet={b.srcSet}
                  sizes={
                    cols === 1
                      ? '(max-width: 768px) 100vw, 40vw'
                      : cols === 2
                        ? '(max-width: 768px) 100vw, 50vw'
                        : '(max-width: 768px) 100vw, 33vw'
                  }
                  alt={`${b.name} — ${b.categoryLabel}`}
                  className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
                  loading="lazy"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-slate-300">
                  <ImageOff className="h-10 w-10" aria-hidden="true" />
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/50 via-transparent to-transparent" />
              <div
                className={`absolute left-4 top-4 ${
                  cols === 1 ? 'md:left-1/2 md:top-1/2 md:-translate-x-1/2 md:-translate-y-1/2' : ''
                }`}
              >
                {b.logo ? (
                  <ThemedLogo
                    src={b.logo}
                    alt={`Logo ${b.name}`}
                    boxClassName="flex h-11 items-center justify-center rounded-xl border px-3.5 py-2 shadow-sm"
                    className="max-h-7 w-auto object-contain"
                  />
                ) : (
                  <span className="flex h-11 items-center rounded-xl border border-line bg-surface px-3.5 text-xs font-extrabold text-heading shadow-sm">
                    {b.name}
                  </span>
                )}
              </div>
            </Link>

            <div className="flex flex-1 flex-col justify-between space-y-5 p-6">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2 text-xs text-ink-muted">
                  <span className="font-semibold text-brand">{b.categoryLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1.5 font-medium text-ink-soft">
                    <CountryFlag
                      country={b.country}
                      className="inline-flex h-4 w-4 shrink-0 overflow-hidden rounded-full border border-line"
                    />
                    <span>{b.country}</span>
                  </span>
                </div>

                <h2 className="text-2xl font-extrabold text-heading transition-colors group-hover:text-brand">
                  <Link href={b.href as never}>{b.name}</Link>
                </h2>

                <p className="text-sm leading-relaxed text-ink-soft">{b.summary}</p>

                {b.keyProducts && (
                  <div className="border-t border-line-soft pt-2 text-[13px] text-ink-soft">
                    <span className="font-semibold text-ink-strong">
                      {t('brands.flagshipDevices')}
                    </span>
                    <span>{b.keyProducts}</span>
                  </div>
                )}
              </div>

              <div className="flex flex-col justify-between gap-3 border-t border-line-soft pt-3 sm:flex-row sm:items-center">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-ink-soft">
                  {b.professions.map((prof, idx) => (
                    <span key={prof.label} className="inline-flex items-center gap-x-2">
                      {idx > 0 && <span aria-hidden="true">·</span>}
                      <CmsLink href={prof.href} className="py-0.5 transition-colors hover:text-brand hover:underline">
                        {prof.label}
                      </CmsLink>
                    </span>
                  ))}
                </div>

                <Link
                  href={b.href as never}
                  className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-sm font-bold text-brand transition-colors hover:text-brand-strong"
                >
                  <span>{t('brands.exploreRange')}</span>
                  <span aria-hidden="true">→</span>
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
