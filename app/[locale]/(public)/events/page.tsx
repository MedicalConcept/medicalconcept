import type { Metadata } from 'next';
import { CalendarClock, Clock, GraduationCap, MapPin, Users } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { CmsLink } from '@/components/cms-link';
import { CtaBanner } from '@/components/common/cta-banner';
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
  const tt = (fr: string, en: string) => (loc === 'en' ? en : fr);
  const [{ upcoming, past }, page, contact, variants] = await Promise.all([
    getEventsTimeline(),
    getPageBySystemKey('events-overview'),
    getContact(),
    getMediaVariants(),
  ]);

  const whatsapp = String(contact?.whatsapp || '21658866619').replace(/\D/g, '');

  const trainings = [
    {
      title: tt("Prise en main à l'installation", 'Onboarding at installation'),
      text: tt(
        'Chaque équipement est livré avec une formation de votre équipe, dans votre établissement.',
        'Every device is delivered with hands-on training for your team, right at your facility.'
      ),
    },
    {
      title: tt('Formations de marque', 'Brand masterclasses'),
      text: tt(
        'Humantecar, Omeoenergetica et InBody proposent des formations sur les protocoles. Dates annoncées ici.',
        'Humantecar, Omeoenergetica, and InBody host protocol-specific trainings. Upcoming dates are published here.'
      ),
    },
    {
      title: tt('Sur demande', 'On demand'),
      text: tt(
        'Une nouvelle recrue, un nouveau protocole ? Demandez une session de formation à notre équipe.',
        'Welcoming a new staff member or adopting a new protocol? Request a training session with our team.'
      ),
    },
  ];

  return (
    <div className="bg-white">
      <PageHero
        badge={pick(page?.heroBadgeFr, page?.heroBadgeEn, loc)}
        title={pick(page?.titleFr, page?.titleEn, loc) || tt('Événements et formations', 'Events & trainings')}
        subtitle={pick(page?.subtitleFr, page?.subtitleEn, loc)}
        crumbs={[
          { label: tt('Accueil', 'Home'), href: '/' },
          { label: 'Blog', href: '/blog' },
          { label: tt('Événements et formations', 'Events & trainings') },
        ]}
      />

      {/* Upcoming */}
      <section className="mx-auto max-w-7xl space-y-6 px-4 py-12 sm:py-16 md:px-8">
        <h2 className="text-2xl font-extrabold tracking-tight text-[#102B3B] sm:text-3xl">{tt('À venir', 'Upcoming')}</h2>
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
                  {tt('Les prochaines dates arrivent bientôt', 'New dates are coming soon')}
                </h3>
                <p className="max-w-2xl text-sm leading-relaxed text-slate-600">
                  {tt(
                    'Écrivez-nous pour être informé du prochain événement, ou venez tester nos équipements au showroom de La Soukra.',
                    'Message us to hear about the next event, or come and test our equipment at our La Soukra showroom.'
                  )}
                </p>
              </div>
            </div>
            <a
              href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(
                tt(
                  'Bonjour Medical Concept, je souhaite être informé de vos prochains événements.',
                  'Hello Medical Concept, please keep me informed about your upcoming events.'
                )
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-lg bg-[#25D366] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1eb856]"
            >
              {tt('Être informé sur WhatsApp', 'Get notified on WhatsApp')}
            </a>
          </div>
        )}
      </section>

      {/* Trainings */}
      <section className="mx-auto max-w-7xl space-y-6 px-4 pb-12 sm:pb-16 md:px-8">
        <h2 className="text-2xl font-extrabold tracking-tight text-[#102B3B] sm:text-3xl">
          {tt('Formations', 'Training sessions')}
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
              {tt('Événements passés', 'Past events')}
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
        title={tt('Organisez une journée de démonstration', 'Host a live demonstration day')}
        text={tt(
          'Dans votre club, votre clinique ou votre centre : nous venons avec les appareils.',
          'At your club, clinic, or center: our team brings the equipment directly to you.'
        )}
        whatsapp={whatsapp}
        whatsappDisplay={contact?.whatsappDisplay}
        whatsappText={tt(
          'Bonjour Medical Concept, je souhaite organiser une journée de démonstration.',
          'Hello Medical Concept, I would like to host a demonstration day.'
        )}
      />
    </div>
  );
}

function UpcomingEvent({ event: e, locale, whatsapp }: { event: EventItem; locale: AppLocale; whatsapp: string }) {
  const tt = (fr: string, en: string) => (locale === 'en' ? en : fr);
  const title = pick(e.titleFr, e.titleEn, locale);
  const location = pick(e.locationFr, e.locationEn, locale);
  const duration = pick(e.durationFr, e.durationEn, locale);
  const price = pick(e.priceFr, e.priceEn, locale);
  const type = pick(e.typeFr, e.typeEn, locale);
  const description = pick(e.descriptionFr, e.descriptionEn, locale);
  const ctaLabel = pick(e.ctaLabelFr, e.ctaLabelEn, locale) || tt('En savoir plus', 'Learn more');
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
        {price && <p className="font-semibold text-emerald-700">{price}</p>}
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
                  ? tt(`${e.seatsLeft} places disponibles`, `${e.seatsLeft} seats left`)
                  : tt('Complet', 'Fully booked')}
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
          ) : (
            <a
              href={
                e.ctaUrl ||
                `https://wa.me/${whatsapp}?text=${encodeURIComponent(
                  tt(`Bonjour Medical Concept, je souhaite participer à : ${title}`, `Hello Medical Concept, I would like to attend: ${title}`)
                )}`
              }
              target="_blank"
              rel="noopener noreferrer"
              className={linkClass}
            >
              {e.ctaUrl ? ctaLabel : tt("S'inscrire sur WhatsApp", 'Register on WhatsApp')}
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
