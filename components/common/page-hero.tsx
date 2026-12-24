import type { ComponentProps, ReactNode } from 'react';
import { Link } from '@/i18n/navigation';

export interface HeroCrumb {
  label: string;
  href?: ComponentProps<typeof Link>['href'];
}

interface PageHeroProps {
  /** Plain text gets the standard uppercase style; pass nodes for custom chips. */
  badge?: ReactNode;
  title: string;
  subtitle?: string;
  /** Breadcrumb trail; last item is the current page (rendered as text). */
  crumbs?: HeroCrumb[];
  /** Extra content rendered inside the hero, under the subtitle. */
  children?: ReactNode;
  /** Optional visual shown beside the text on large screens, below it on mobile. */
  media?: ReactNode;
  /** Give the visual as much room as the text. */
  evenSplit?: boolean;
  /** Small link or action aligned right of the title on large screens. */
  aside?: ReactNode;
  /** Let a long title use the full page width. */
  wideTitle?: boolean;
}

/**
 * Shared inner-page hero: tinted band + breadcrumb + CMS badge/title/subtitle.
 * Used by all public inner pages (listings, system, CMS and detail pages).
 */
export function PageHero({ badge, title, subtitle, crumbs, children, media, evenSplit, aside, wideTitle }: PageHeroProps) {
  const content = (
    <>
      <div className="space-y-3">
        {badge &&
          (typeof badge === 'string' ? (
            <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#007DA5]">
              {badge}
            </div>
          ) : (
            badge
          ))}
        <h1 className={`${wideTitle ? '' : 'max-w-4xl '}text-balance text-3xl font-extrabold leading-[1.18] tracking-tight text-[#102B3B] sm:text-4xl md:text-[40px]`}>
          {title}
        </h1>
        {subtitle && (
          <p className="max-w-3xl pt-1 text-[15px] leading-relaxed text-slate-600 sm:text-base">
            {subtitle}
          </p>
        )}
      </div>

      {children}
    </>
  );

  return (
    <section className="overflow-x-clip border-b border-slate-200/60 bg-[#f0f6fa] pb-12 pt-8 sm:pb-14">
      <div className="mx-auto max-w-7xl space-y-4 px-4 sm:space-y-6 md:px-8">
        {crumbs && crumbs.length > 0 && (
          <nav className="flex flex-wrap items-center gap-2 text-xs text-slate-600" aria-label="Breadcrumb">
            {crumbs.map((crumb, i) => {
              const isLast = i === crumbs.length - 1;
              return (
                <span key={i} className="flex items-center gap-2">
                  {i > 0 && <span className="text-slate-400">›</span>}
                  {crumb.href && !isLast ? (
                    <Link href={crumb.href} className="text-[#007DA5] hover:underline">
                      {crumb.label}
                    </Link>
                  ) : (
                    <span
                      className={
                        isLast
                          ? 'inline-block max-w-[210px] truncate font-medium text-slate-700 sm:max-w-md'
                          : 'text-slate-600'
                      }
                    >
                      {crumb.label}
                    </span>
                  )}
                </span>
              );
            })}
          </nav>
        )}

        {media ? (
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
            <div className={`space-y-4 sm:space-y-6 ${evenSplit ? 'lg:col-span-6' : 'lg:col-span-7'}`}>{content}</div>
            <div className={evenSplit ? 'lg:col-span-6' : 'lg:col-span-5'}>{media}</div>
          </div>
        ) : aside ? (
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="space-y-4 sm:space-y-6">{content}</div>
            <div className="shrink-0">{aside}</div>
          </div>
        ) : (
          content
        )}
      </div>
    </section>
  );
}
