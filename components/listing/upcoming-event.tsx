import { useTranslations } from 'next-intl';
import { Clock, GraduationCap, MapPin, Users } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { CmsLink } from '@/components/cms-link';
import { WhatsAppLink } from '@/components/common/whatsapp-link';
import type { EventItem } from '@/lib/events';
import { pick } from '@/lib/i18n/pick';
import { entityHref, localizePath } from '@/lib/i18n/paths';
import { mediaSrcSet } from '@/lib/media';
import type { MediaVariants } from '@/lib/queries';
import type { AppLocale } from '@/i18n/routing';

/** An event to come, with its registration button. Its photo, if it has one, sits behind the date and place. */
export function UpcomingEvent({ event: e, locale, whatsapp, variants }: {
  event: EventItem;
  locale: AppLocale;
  whatsapp: string;
  variants: Record<string, MediaVariants>;
}) {
  const t = useTranslations();
  const title = pick(e.titleFr, e.titleEn, locale);
  const location = pick(e.locationFr, e.locationEn, locale);
  const duration = pick(e.durationFr, e.durationEn, locale);
  const type = pick(e.typeFr, e.typeEn, locale);
  const description = pick(e.descriptionFr, e.descriptionEn, locale);
  const ctaLabel = pick(e.ctaLabelFr, e.ctaLabelEn, locale) || t('events.learnMore');
  const linkClass =
    'inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#007DA5] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#006687]';

  const iconClass = `mt-0.5 h-4 w-4 shrink-0 ${e.hasOwnPhoto ? 'text-white' : 'text-ink-faint'}`;
  const when = (
    <>
      <p className={`text-xl font-extrabold sm:text-2xl ${e.hasOwnPhoto ? 'text-white' : 'text-brand'}`}>
        {pick(e.dateFr, e.dateEn, locale)}
      </p>
      {location && (
        <p className="flex items-start gap-1.5">
          <MapPin className={iconClass} aria-hidden="true" />
          {location}
        </p>
      )}
      {duration && (
        <p className="flex items-start gap-1.5">
          <Clock className={iconClass} aria-hidden="true" />
          {duration}
        </p>
      )}
    </>
  );

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-line/90 bg-surface shadow-xs md:flex-row">
      {e.hasOwnPhoto ? (
        <div className="relative flex min-h-72 flex-col justify-end md:w-1/3 md:shrink-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={e.imageUrl} srcSet={mediaSrcSet(e.imageUrl, variants)} sizes="(max-width: 768px) 100vw, 400px"
            alt={pick(e.imageAltFr, e.imageAltEn, locale) || title} loading="lazy"
            className="absolute inset-0 h-full w-full bg-accent object-cover"
          />
          {/* Dark enough for white text to stay readable, even on a white photo. */}
          <div className="relative space-y-2 bg-black/60 p-6 text-sm text-white backdrop-blur-md">{when}</div>
        </div>
      ) : (
        <div className="mx-6 space-y-2 border-b border-line-soft pb-4 pt-6 text-sm text-ink-soft sm:mx-8 sm:pt-8 md:my-8 md:mr-0 md:w-1/4 md:shrink-0 md:border-b-0 md:border-r md:py-0 md:pr-6">
          {when}
        </div>
      )}
      <div className="min-w-0 flex-1 space-y-3 p-6 sm:p-8">
        {type && <p className="text-xs font-bold uppercase tracking-wider text-brand">{type}</p>}
        <h3 className="text-lg font-bold text-heading sm:text-xl">{title}</h3>
        {description && <p className="text-sm leading-relaxed text-ink-soft">{description}</p>}
        {(e.instructor || e.seatsLeft !== null) && (
          <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-ink-soft">
            {e.instructor && (
              <span className="inline-flex items-center gap-1.5">
                <GraduationCap className="h-4 w-4 text-brand" aria-hidden="true" />
                {e.instructor}
              </span>
            )}
            {e.seatsLeft !== null && (
              <span className="inline-flex items-center gap-1.5">
                <Users className="h-4 w-4 text-brand" aria-hidden="true" />
                {e.seatsLeft > 0
                  ? t('events.seatsLeft', { seatsLeft: e.seatsLeft })
                  : t('events.fullyBooked')}
              </span>
            )}
          </div>
        )}
        <div className="pt-1">
          {e.article ? (
            <Link href={entityHref('article', e.article.slugFr, e.article.slugEn, locale)} className={linkClass}>
              {ctaLabel}
            </Link>
          ) : e.ctaUrl.startsWith('/') ? (
            <CmsLink href={localizePath(e.ctaUrl, locale)} className={linkClass}>
              {ctaLabel}
            </CmsLink>
          ) : e.ctaUrl ? (
            <a href={e.ctaUrl} target="_blank" rel="noopener noreferrer" className={linkClass}>
              {ctaLabel}
            </a>
          ) : (
            <WhatsAppLink
              number={whatsapp}
              text={t('events.whatsappMessage3', { title })}
              label={t('events.registerWhatsapp')}
            />
          )}
        </div>
      </div>
    </article>
  );
}
