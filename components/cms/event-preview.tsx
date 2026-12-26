import type { Event } from '@/generated/prisma/client';
import { EventCard } from '@/components/listing/event-card';
import { UpcomingEvent } from '@/components/listing/upcoming-event';
import type { AppLocale } from '@/i18n/routing';
import { toEventItem } from '@/lib/events';
import { getContact, getMediaVariants } from '@/lib/queries';
import t from '@/locales/fr/cms.json';

/** An event has no page of its own: this shows it both ways the site does. */
export async function EventPreview({ event: row, locale }: { event: Event; locale: AppLocale }) {
  const [contact, variants] = await Promise.all([getContact(), getMediaVariants()]);
  const event = toEventItem(row);
  const heading = 'mb-4 text-sm font-bold text-ink-soft';
  return (
    <div className="mx-auto max-w-7xl space-y-12 px-4 py-12 md:px-8">
      <section>
        <h2 lang="fr" className={heading}>{t.events.times.upcoming}</h2>
        <UpcomingEvent event={event} locale={locale} whatsapp={String(contact?.whatsapp ?? '')} variants={variants} />
      </section>
      <section>
        <h2 lang="fr" className={heading}>{t.preview.past}</h2>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3"><EventCard event={event} locale={locale} variants={variants} /></div>
      </section>
    </div>
  );
}
