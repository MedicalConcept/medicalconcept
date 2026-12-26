import { getT } from '@/i18n/server';
import type { Metadata } from 'next';
import { CalendarClock } from 'lucide-react';
import { CtaBanner } from '@/components/common/cta-banner';
import { WhatsAppLink } from '@/components/common/whatsapp-link';
import { PageHero } from '@/components/common/page-hero';
import { CmsExtraBlocks } from '@/components/entity/cms-page';
import { EventCard } from '@/components/listing/event-card';
import { UpcomingEvent } from '@/components/listing/upcoming-event';
import { getEventsTimeline } from '@/lib/events';
import { getContact, getMediaVariants, getPageBySystemKey } from '@/lib/queries';
import { pick } from '@/lib/i18n/pick';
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
    <div className="bg-surface">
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
        <h2 className="text-2xl font-extrabold tracking-tight text-heading sm:text-3xl">{t('events.upcoming')}</h2>
        {upcoming.length > 0 ? (
          <div className="space-y-4">
            {upcoming.map((e) => (
              <UpcomingEvent key={e.id} event={e} locale={loc} whatsapp={whatsapp} variants={variants} />
            ))}
          </div>
        ) : (
          <div className="flex flex-col gap-5 rounded-2xl border border-line/90 bg-soft p-6 sm:p-8 md:flex-row md:items-center md:justify-between">
            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand/10 text-brand">
                <CalendarClock className="h-6 w-6" aria-hidden="true" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-bold text-heading sm:text-lg">
                  {t('events.newDatesComingSoon')}
                </h3>
                <p className="max-w-2xl text-sm leading-relaxed text-ink-soft">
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
        <h2 className="text-2xl font-extrabold tracking-tight text-heading sm:text-3xl">
          {t('events.trainingSessions')}
        </h2>
        <div className="grid gap-6 md:grid-cols-3">
          {trainings.map((t) => (
            <div key={t.title} className="rounded-xl border-t-4 border-t-brand bg-soft p-6 shadow-xs">
              <h3 className="text-base font-bold text-heading sm:text-lg">{t.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">{t.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Past */}
      {past.length > 0 && (
        <section className="bg-tint py-12 sm:py-16">
          <div className="mx-auto max-w-7xl space-y-6 px-4 md:px-8">
            <h2 className="text-2xl font-extrabold tracking-tight text-heading sm:text-3xl">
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
