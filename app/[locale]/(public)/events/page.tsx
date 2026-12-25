import { useTranslations } from 'next-intl';
import { getT } from '@/i18n/server';
import type { Metadata } from 'next';
import { CalendarClock, Clock, GraduationCap, MapPin, Users } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { CmsLink } from '@/components/cms-link';
import { CtaBanner } from '@/components/common/cta-banner';
import { WhatsAppLink } from '@/components/common/whatsapp-link';
import { PageHero } from '@/components/common/page-hero';
import { CmsExtraBlocks } from '@/components/entity/cms-page';
import { EventCard } from '@/components/listing/event-card';
import { getEventsTimeline, type EventItem } from '@/lib/events';
import { getContact, getMediaVariants, getPageBySystemKey } from '@/lib/queries';
import { pick } from '@/lib/i18n/pick';
import { entityHref, localizePath } from '@/lib/i18n/paths';
import type { AppLocale } from '@/i18n/routing';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const page = await getPageBySystemKey('events-overview');
  const loc = locale as AppLocale;
  return {
    title: page ? pick(page.titleFr, page.titleEn, loc) : undefined,
    description: page ? pick(page.subtitleFr, page.subtitleEn, loc) || undefined : undefined,
  };
}

export default async function EventsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const loc = locale as AppLocale;
  const t = await getT(loc);
  const [{ upcoming, past }, page, contact, variants] = await Promise.all([
    getEventsTimeline(),
    getPageBySystemKey('events-overview'),
    getContact(),
    getMediaVariants(),
  ]);

  const whatsapp = String(contact?.whatsapp || '21658866619').replace(/\D/g, '');

  const trainings = [
    {
      title: t('events.onboardingInstallation'),
      text: t('events.everyDeviceDeliveredHandsTraining'),
    },
    {
      title: t('events.brandMasterclasses'),
      text: t('events.humanTecarOmeoenergeticaInbodyHost'),
    },
    {
      title: t('events.demand'),
      text: t('events.welcomingNewStaffMemberAdopting'),
    },
  ];

  return (
    <div className="bg-white">
      <PageHero
        badge={pick(page?.heroBadgeFr, page?.heroBadgeEn, loc)}
        title={pick(page?.titleFr, page?.titleEn, loc) || t('events.eventsTrainings')}
        subtitle={pick(page?.subtitleFr, page?.subtitleEn, loc)}
        crumbs={[
          { label: t('common.home'), href: '/' },
          { label: 'Blog', href: '/blog' },
          { label: t('events.eventsTrainings') },
        ]}
      />

      {/* Upcoming */}
      <section className="mx-auto max-w-7xl space-y-6 px-4 py-12 sm:py-16 md:px-8">
        <h2 className="text-2xl font-extrabold tracking-tight text-[#102B3B] sm:text-3xl">{t('events.upcoming')}</h2>
        {upcoming.length > 0 ? (
          <div className="space-y-4">
            {upcoming.map((e) => (
              <UpcomingEvent key={e.id} event={e} locale={loc} whatsapp={whatsapp} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col gap-5 rounded-2xl border border-slate-200/90 bg-[#f8fafc] p-6 sm:p-8 md:flex-row md:items-center md:justify-between">
            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#007DA5]/10 text-[#007DA5]">
                <CalendarClock className="h-6 w-6" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-[#102B3B] sm:text-lg">
                  {t('events.newDatesComingSoon')}
                </h3>
                <p className="max-w-2xl text-sm leading-relaxed text-slate-600">
                  {t('events.messageUsHearAboutNext')}
                </p>
              </div>
            </div>
            <WhatsAppLink
              number={whatsapp}
              text={t('events.whatsappMessage')}
              label={t('events.getNotifiedWhatsapp')}
            />
          </div>
        )}
      </section>

      {/* Trainings */}
      <section className="mx-auto max-w-7xl space-y-6 px-4 pb-12 sm:pb-16 md:px-8">
        <h2 className="text-2xl font-extrabold tracking-tight text-[#102B3B] sm:text-3xl">
          {t('events.trainingSessions')}
        </h2>
        <div className="grid gap-6 md:grid-cols-3">
          {trainings.map((t) => (
            <div key={t.title} className="rounded-xl border-t-4 border-t-[#007DA5] bg-[#f8fafc] p-6 shadow-xs">
              <h3 className="text-base font-bold text-[#102B3B] sm:text-lg">{t.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{t.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Past */}
      {past.length > 0 && (
        <section className="bg-[#f0f6fa] py-12 sm:py-16">
          <div className="mx-auto max-w-7xl space-y-6 px-4 md:px-8">
            <h2 className="text-2xl font-extrabold tracking-tight text-[#102B3B] sm:text-3xl">
              {t('events.pastEvents')}
            </h2>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {past.map((e) => (
                <EventCard key={e.id} event={e} locale={loc} variants={variants} />
              ))}
            </div>
          </div>
        </section>
      )}

      {page?.blocks && <CmsExtraBlocks blocks={page.blocks} locale={loc} />}

      <CtaBanner
        locale={loc}
        title={t('events.hostLiveDemonstrationDay')}
        text={t('events.clubClinicCenterTeamBrings')}
        whatsapp={whatsapp}
        whatsappDisplay={contact?.whatsappDisplay}
        whatsappText={t('events.whatsappMessage2')}
      />
    </div>
  );
}

function UpcomingEvent({ event: e, locale, whatsapp }: { event: EventItem; locale: AppLocale; whatsapp: string }) {
  const t = useTranslations();
  const title = pick(e.titleFr, e.titleEn, locale);
  const location = pick(e.locationFr, e.locationEn, locale);
  const duration = pick(e.durationFr, e.durationEn, locale);
  const type = pick(e.typeFr, e.typeEn, locale);
  const description = pick(e.descriptionFr, e.descriptionEn, locale);
  const ctaLabel = pick(e.ctaLabelFr, e.ctaLabelEn, locale) || t('events.learnMore');
  const linkClass =
    'inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#007DA5] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#006687]';

  return (
    <article className="flex flex-col gap-6 rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs sm:p-8 md:flex-row">
      <div className="space-y-2 border-b border-slate-100 pb-4 text-sm text-slate-600 md:w-1/4 md:shrink-0 md:border-b-0 md:border-r md:pb-0 md:pr-6">
        <p className="text-xl font-extrabold text-[#007DA5] sm:text-2xl">{pick(e.dateFr, e.dateEn, locale)}</p>
        {location && (
          <p className="flex items-start gap-1.5">
            <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
            {location}
          </p>
        )}
        {duration && (
          <p className="flex items-start gap-1.5">
            <Clock className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
            {duration}
          </p>
        )}
      </div>
      <div className="flex-1 space-y-3">
        {type && <p className="text-xs font-bold uppercase tracking-wider text-[#007DA5]">{type}</p>}
        <h3 className="text-lg font-bold text-[#102B3B] sm:text-xl">{title}</h3>
        {description && <p className="text-sm leading-relaxed text-slate-600">{description}</p>}
        {(e.instructor || e.seatsLeft !== null) && (
          <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm text-slate-600">
            {e.instructor && (
              <span className="inline-flex items-center gap-1.5">
                <GraduationCap className="h-4 w-4 text-[#007DA5]" aria-hidden="true" />
                {e.instructor}
              </span>
            )}
            {e.seatsLeft !== null && (
              <span className="inline-flex items-center gap-1.5">
                <Users className="h-4 w-4 text-[#007DA5]" aria-hidden="true" />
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
