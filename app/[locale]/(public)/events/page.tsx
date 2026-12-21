import type { Metadata } from 'next';
import { getEvents, getPageBySystemKey } from '@/lib/queries';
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
  const [events, page] = await Promise.all([getEvents(), getPageBySystemKey('events-overview')]);

  const upcoming = events.filter((e) => e.kind !== 'past');
  const past = events.filter((e) => e.kind === 'past');

  const card = (e: any) => {
    const name = pick(e.titleFr, e.titleEn, loc);
    return (
      <div
        key={e.id}
        className="flex flex-col rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <div className="flex flex-wrap items-center gap-2 text-xs">
          {pick(e.badgeFr, e.badgeEn, loc) && (
            <span className="rounded-full bg-[#007DA5]/10 px-2.5 py-0.5 font-semibold text-[#007DA5]">
              {pick(e.badgeFr, e.badgeEn, loc)}
            </span>
          )}
          {pick(e.typeFr, e.typeEn, loc) && (
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-medium text-slate-600">
              {pick(e.typeFr, e.typeEn, loc)}
            </span>
          )}
        </div>
        <h2 className="mt-3 text-lg font-bold text-[#102B3B]">{name}</h2>
        <div className="mt-2 space-y-1 text-sm text-slate-500">
          {pick(e.dateFr, e.dateEn, loc) && <p>{pick(e.dateFr, e.dateEn, loc)}</p>}
          {e.location && <p>{e.location}</p>}
          {pick(e.durationFr, e.durationEn, loc) && <p>{pick(e.durationFr, e.durationEn, loc)}</p>}
          {e.instructor && <p>{loc === 'en' ? 'With' : 'Avec'} {e.instructor}</p>}
        </div>
        {pick(e.descriptionFr, e.descriptionEn, loc) && (
          <p className="mt-3 line-clamp-3 text-sm text-slate-500">
            {pick(e.descriptionFr, e.descriptionEn, loc)}
          </p>
        )}
        {e.ctaUrl && pick(e.ctaLabelFr, e.ctaLabelEn, loc) && (
          <a
            href={e.ctaUrl}
            className="mt-4 inline-block w-fit rounded-md bg-[#007DA5] px-4 py-2 text-sm font-semibold text-white hover:bg-[#006589]"
          >
            {pick(e.ctaLabelFr, e.ctaLabelEn, loc)}
          </a>
        )}
      </div>
    );
  };

  return (
    <>
      <section className="bg-[#102B3B] text-white">
        <div className="mx-auto max-w-7xl px-4 py-14 md:px-8 md:py-16">
          <h1 className="text-3xl font-extrabold tracking-tight md:text-4xl">
            {page ? pick(page.titleFr, page.titleEn, loc) : 'Événements'}
          </h1>
          {page && pick(page.subtitleFr, page.subtitleEn, loc) && (
            <p className="mt-3 max-w-2xl text-slate-300">{pick(page.subtitleFr, page.subtitleEn, loc)}</p>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-7xl space-y-12 px-4 py-12 md:px-8">
        {upcoming.length > 0 && (
          <div>
            <h2 className="mb-6 text-xl font-bold text-[#102B3B]">
              {loc === 'en' ? 'Upcoming' : 'À venir'}
            </h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{upcoming.map(card)}</div>
          </div>
        )}
        {past.length > 0 && (
          <div>
            <h2 className="mb-6 text-xl font-bold text-[#102B3B]">
              {loc === 'en' ? 'Past events' : 'Événements passés'}
            </h2>
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">{past.map(card)}</div>
          </div>
        )}
      </section>
    </>
  );
}
