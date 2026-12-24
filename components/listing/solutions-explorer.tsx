'use client';

import { useState } from 'react';
import { ArrowRight, CheckCircle2, ImageOff } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { SECTOR_TABS, type ProfessionSector } from '@/lib/professions-meta';
import { GRID_COLS_CLASS, GridViewToggle, useGridColumns } from '@/components/listing/grid-view';
import type { entityHref } from '@/lib/i18n/paths';

type EntityHref = ReturnType<typeof entityHref>;

export interface SolutionCardItem {
  id: string;
  href: EntityHref;
  image: string;
  srcSet?: string;
  sector: ProfessionSector;
  sectorLabel: string;
  title: string;
  summary: string;
  highlights: string[];
  recommendedBrands: { id: string; name: string; href: EntityHref }[];
  ctaLabel: string;
  brandsLabel: string;
}

interface Props {
  items: SolutionCardItem[];
  isEn: boolean;
  recommendedPrefix: string;
}

type Filter = 'all' | ProfessionSector;

export function SolutionsExplorer({ items, isEn, recommendedPrefix }: Props) {
  const [filter, setFilter] = useState<Filter>('all');
  const [cols, setCols] = useGridColumns(3);
  const filtered = filter === 'all' ? items : items.filter((i) => i.sector === filter);

  return (
    <>
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200/80 pb-2 sm:flex-row sm:items-center">
        <div className="flex w-full flex-wrap items-center gap-1.5 rounded-xl bg-slate-100 p-1.5 sm:w-fit">
          {SECTOR_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`min-h-[40px] shrink-0 whitespace-nowrap rounded-lg px-3.5 py-2 text-[13px] font-semibold transition-colors sm:flex-none sm:text-sm ${
                filter === tab.id
                  ? 'bg-white text-[#102B3B] shadow-xs'
                  : 'text-slate-600 hover:text-[#102B3B]'
              }`}
            >
              {tab.id === 'all'
                ? `${isEn ? tab.labelEn : tab.labelFr} (${items.length})`
                : isEn
                  ? tab.labelEn
                  : tab.labelFr}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <span className="text-[13px] font-medium tabular-nums text-slate-600">
            {isEn
              ? filtered.length > 1
                ? `${filtered.length} specialties shown`
                : `${filtered.length} specialty shown`
              : filtered.length > 1
                ? `${filtered.length} métiers affichés`
                : `${filtered.length} métier affiché`}
          </span>
          <GridViewToggle value={cols} onChange={setCols} />
        </div>
      </div>

      <div className={`grid gap-6 lg:gap-7 ${GRID_COLS_CLASS[cols]}`}>
        {filtered.map((item) => (
          <article
            key={item.id}
            className={`group flex overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs transition-all duration-200 hover:border-[#007DA5]/40 hover:shadow-md ${
              cols === 1 ? 'flex-col md:flex-row' : 'flex-col'
            }`}
          >
            <Link
              href={item.href}
              className={`relative block aspect-[16/10] overflow-hidden bg-slate-100 ${
                cols === 1 ? 'md:aspect-auto md:w-2/5 md:self-stretch' : ''
              }`}
            >
              {item.image ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={item.image}
                  srcSet={item.srcSet}
                  sizes={
                    cols === 1
                      ? '(max-width: 768px) 100vw, 40vw'
                      : cols === 2
                        ? '(max-width: 768px) 100vw, 50vw'
                        : '(max-width: 768px) 100vw, 33vw'
                  }
                  alt={item.title}
                  className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
                  loading="lazy"
                  referrerPolicy="no-referrer"
                />
              ) : (
                <div className="flex h-full w-full items-center justify-center text-slate-300">
                  <ImageOff className="h-10 w-10" aria-hidden="true" />
                </div>
              )}
            </Link>

            <div className="flex flex-1 flex-col justify-between space-y-5 p-6">
              <div className="space-y-3">
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  <span className="truncate font-semibold text-[#007DA5]">{item.sectorLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span className="shrink-0 tabular-nums">{item.brandsLabel}</span>
                </div>

                <h2 className="text-xl font-extrabold text-[#102B3B] transition-colors group-hover:text-[#007DA5]">
                  <Link href={item.href}>{item.title}</Link>
                </h2>

                <p className="line-clamp-3 text-sm leading-relaxed text-slate-600">{item.summary}</p>

                <ul className="space-y-1.5 pt-1">
                  {item.highlights.map((hl, idx) => (
                    <li key={idx} className="flex items-start gap-2 text-[13px] text-slate-700">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#007DA5]" />
                      <span>{hl}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-3 border-t border-slate-100 pt-4">
                {item.recommendedBrands.length > 0 && (
                  <div className="text-[13px] text-slate-600">
                    <span className="font-semibold text-slate-800">{recommendedPrefix}</span>
                    <span>
                      {item.recommendedBrands.map((b, idx) => (
                        <span key={b.id}>
                          {idx > 0 && ' · '}
                          <Link href={b.href} className="transition-colors hover:text-[#007DA5] hover:underline">
                            {b.name}
                          </Link>
                        </span>
                      ))}
                    </span>
                  </div>
                )}

                <Link
                  href={item.href}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-[#007DA5] px-4 py-2.5 text-sm font-bold text-white shadow-xs transition-colors hover:bg-[#006687]"
                >
                  <span>{item.ctaLabel}</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
