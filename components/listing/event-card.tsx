import { useTranslations } from 'next-intl';
import { ArrowRight, CalendarDays } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { entityHref } from '@/lib/i18n/paths';
import { pick } from '@/lib/i18n/pick';
import { mediaSrcSet } from '@/lib/media';
import type { EventItem } from '@/lib/events';
import type { MediaVariants } from '@/lib/queries';
import type { AppLocale } from '@/i18n/routing';

/** Image card for an event; links to its article when it has one. */
export function EventCard({
  event: e,
  locale,
  variants,
}: {
  event: EventItem;
  locale: AppLocale;
  variants: Record<string, MediaVariants>;
}) {
  const t = useTranslations();
  const title = pick(e.titleFr, e.titleEn, locale);
  const date = pick(e.dateFr, e.dateEn, locale);
  const type = pick(e.typeFr, e.typeEn, locale);
  const description = pick(e.descriptionFr, e.descriptionEn, locale);
  const className =
    'group flex flex-col overflow-hidden rounded-2xl border border-slate-200/90 bg-white shadow-xs transition-shadow';

  const content = (
    <>
      <div className="aspect-[16/10] overflow-hidden bg-[#e2edf4]">
        {e.imageUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={e.imageUrl}
            srcSet={mediaSrcSet(e.imageUrl, variants)}
            sizes="(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw"
            alt={pick(e.imageAltFr, e.imageAltEn, locale) || title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-[#007DA5]/30">
            <CalendarDays className="h-12 w-12" aria-hidden="true" />
          </div>
        )}
      </div>
      <div className="flex flex-1 flex-col p-6">
        <p className="text-xs font-bold uppercase tracking-wider text-[#007DA5]">
          {[date, type].filter(Boolean).join(' · ')}
        </p>
        <h3 className="mt-2 text-base font-bold leading-snug text-[#102B3B] sm:text-lg">{title}</h3>
        {description && <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-slate-600">{description}</p>}
        {e.article && (
          <span className="mt-auto inline-flex items-center gap-1.5 pt-4 text-sm font-bold text-[#007DA5] group-hover:underline">
            {t('events.learnMore')}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </span>
        )}
      </div>
    </>
  );

  return e.article ? (
    <Link href={entityHref('article', e.article.slugFr, e.article.slugEn, locale)} className={`${className} hover:shadow-md`}>
      {content}
    </Link>
  ) : (
    <div className={className}>{content}</div>
  );
}
