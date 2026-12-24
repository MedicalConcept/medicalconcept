'use client';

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

const FILTERS = [
  { id: 'all', fr: 'Toutes les marques', en: 'All brands' },
  { id: 'reeducation', fr: 'Rééducation & Sport', en: 'Rehab & Sports' },
  { id: 'diagnostic', fr: 'Diagnostic & Mesure', en: 'Diagnostics & Measurement' },
  { id: 'esthetique', fr: 'Esthétique & EMS', en: 'Aesthetics & EMS' },
] as const;

export function BrandsExplorer({ brands, locale }: { brands: BrandCardData[]; locale: AppLocale }) {
  const [filter, setFilter] = useState<string>('all');
  const [cols, setCols] = useGridColumns(2);
  const isEn = locale === 'en';
  const shown = filter === 'all' ? brands : brands.filter((b) => b.category === filter);

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 border-b border-slate-200/80 pb-2 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex w-full flex-wrap items-center gap-1.5 rounded-xl bg-slate-100 p-1.5 sm:w-fit">
          {FILTERS.map((tab) => {
            const count = tab.id === 'all' ? brands.length : brands.filter((b) => b.category === tab.id).length;
            const activeTab = filter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`min-h-[40px] shrink-0 whitespace-nowrap rounded-lg px-3.5 py-2 text-[13px] font-semibold transition-colors sm:text-sm ${
                  activeTab ? 'bg-white text-[#102B3B] shadow-sm' : 'text-slate-600 hover:text-[#102B3B]'
                }`}
              >
                {isEn ? tab.en : tab.fr}
                {tab.id === 'all' ? ` (${count})` : ''}
              </button>
            );
          })}
        </div>
        <div className="flex items-center gap-3">
          <span className="text-[13px] font-medium tabular-nums text-slate-600">
            {shown.length} {isEn ? (shown.length > 1 ? 'brands shown' : 'brand shown') : shown.length > 1 ? 'marques affichées' : 'marque affichée'}
          </span>
          <GridViewToggle value={cols} onChange={setCols} />
        </div>
      </div>

      <div className={`grid gap-6 lg:gap-8 ${GRID_COLS_CLASS[cols]}`}>
        {shown.map((b) => (
          <article
            key={b.id}
            className={`group flex overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-sm transition duration-200 hover:border-[#007DA5]/40 hover:shadow-md ${
              cols === 1 ? 'flex-col md:flex-row' : 'flex-col'
            }`}
          >
            <Link
              href={b.href as never}
              className={`relative block aspect-[16/9] overflow-hidden bg-slate-100 ${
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
                className={`absolute left-4 top-4 flex h-11 items-center justify-center rounded-xl border border-slate-200/80 bg-white/95 px-3.5 py-2 shadow-sm ${
                  cols === 1 ? 'md:left-1/2 md:top-1/2 md:-translate-x-1/2 md:-translate-y-1/2' : ''
                }`}
              >
                {b.logo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={b.logo} alt={`Logo ${b.name}`} className="max-h-7 w-auto object-contain" />
                ) : (
                  <span className="text-xs font-extrabold text-[#102B3B]">{b.name}</span>
                )}
              </div>
            </Link>

            <div className="flex flex-1 flex-col justify-between space-y-5 p-6">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className="font-semibold text-[#007DA5]">{b.categoryLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1.5 font-medium text-slate-600">
                    <CountryFlag
                      country={b.country}
                      className="inline-flex h-4 w-4 shrink-0 overflow-hidden rounded-full border border-slate-200"
                    />
                    <span>{b.country}</span>
                  </span>
                </div>

                <h2 className="text-2xl font-extrabold text-[#102B3B] transition-colors group-hover:text-[#007DA5]">
                  <Link href={b.href as never}>{b.name}</Link>
                </h2>

                <p className="text-sm leading-relaxed text-slate-600">{b.summary}</p>

                {b.keyProducts && (
                  <div className="border-t border-slate-100 pt-2 text-[13px] text-slate-600">
                    <span className="font-semibold text-slate-800">
                      {isEn ? 'Flagship devices: ' : 'Appareils phares : '}
                    </span>
                    <span>{b.keyProducts}</span>
                  </div>
                )}
              </div>

              <div className="flex flex-col justify-between gap-3 border-t border-slate-100 pt-3 sm:flex-row sm:items-center">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-slate-600">
                  {b.professions.map((prof, idx) => (
                    <span key={prof.label} className="inline-flex items-center gap-x-2">
                      {idx > 0 && <span aria-hidden="true">·</span>}
                      <CmsLink href={prof.href} className="py-0.5 transition-colors hover:text-[#007DA5] hover:underline">
                        {prof.label}
                      </CmsLink>
                    </span>
                  ))}
                </div>

                <Link
                  href={b.href as never}
                  className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-sm font-bold text-[#007DA5] transition-colors hover:text-[#005f7e]"
                >
                  <span>{isEn ? 'Explore range' : 'Découvrir la gamme'}</span>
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
