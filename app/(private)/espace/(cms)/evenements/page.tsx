import type { Metadata } from 'next';
import Link from 'next/link';
import { Plus } from 'lucide-react';
import { DataTable, Pagination } from '@/components/cms/data-table';
import { Filters } from '@/components/cms/filters';
import { Badge, PageHeader, Panel } from '@/components/cms/parts';
import { matchesSearch } from '@/lib/articles';
import { requireUser } from '@/lib/auth/session';
import { BUTTON_PRIMARY } from '@/lib/button-styles';
import { EDIT_TONES, editStatus, withDraft, type EditStatus } from '@/lib/cms/content';
import { eventMissingEnglish, EVENTS_PATH } from '@/lib/cms/events';
import { readList, type SearchParams } from '@/lib/cms/list';
import { getPrisma } from '@/lib/db';
import { eventDateLabel, eventEnd } from '@/lib/event-dates';
import { isPastEvent } from '@/lib/events';
import t from '@/locales/fr/cms.json';
import { EventMenu } from './menu';

export const metadata: Metadata = { title: t.events.title };
export const instant = false;

export default async function EventsPage({ searchParams }: { searchParams: SearchParams }) {
  await requireUser('editor');
  const { text, perPage, pageOf } = await readList(searchParams);
  const q = text('q');
  const when = (Object.keys(t.events.times) as (keyof typeof t.events.times)[]).find((value) => value === text('moment'));
  const status = (Object.keys(t.events.statuses) as EditStatus[]).find((value) => value === text('etat'));
  // Drafts are read over the published versions, so sorting is done here. There are few events.
  const found = (await getPrisma().event.findMany({ orderBy: { id: 'asc' } }))
    .map((row) => ({ ...withDraft(row), draft: row.draft, state: editStatus(row) }))
    .map((row) => ({ ...row, time: eventEnd(row) ?? Infinity, moment: isPastEvent(row) ? ('past' as const) : ('upcoming' as const) }))
    .filter((row) => (!when || row.moment === when) && (!status || row.state === status) && matchesSearch([row.titleFr, row.titleEn, row.locationFr, row.brandRelated ?? '', row.instructor ?? ''], q))
    .sort((a, b) => (a.time === b.time ? 0 : b.time - a.time));
  const { page, skip, take } = pageOf(found.length);
  const { columns } = t.events;

  return (
    <>
      <PageHeader title={t.events.title} intro={`${t.events.intro} ${t.events.articlesNote}`}>
        <Link href={`${EVENTS_PATH}/nouveau`} className={`${BUTTON_PRIMARY} shrink-0`}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          {t.events.new}
        </Link>
      </PageHeader>
      <Panel>
        <Filters
          action={EVENTS_PATH} perPage={perPage}
          search={{ label: t.events.search, value: q }}
          choices={[
            { name: 'moment', label: t.events.when, all: t.events.allTimes, value: when ?? '', options: t.events.times },
            { name: 'etat', label: columns.status, all: t.events.allStatuses, value: status ?? '', options: t.events.statuses },
          ]}
        />
        <DataTable
          caption={t.events.title} rows={found.slice(skip, skip + take)} empty={q || when || status ? t.events.noMatch : t.events.empty}
          columns={[
            { id: 'title', label: columns.title, render: (row) => <Link href={`${EVENTS_PATH}/${row.id}`} className="font-medium text-brand hover:underline">{row.titleFr}</Link> },
            { id: 'date', label: columns.date, render: (row) => eventDateLabel(row, 'fr') || '–' },
            { id: 'when', label: columns.when, className: 'md:whitespace-nowrap', render: (row) => t.events.times[row.moment] },
            {
              id: 'status', label: columns.status,
              render: (row) => (
                <span className="flex flex-wrap justify-end gap-1.5 md:justify-start">
                  <Badge tone={EDIT_TONES[row.state]}>{t.events.statuses[row.state]}</Badge>
                  {eventMissingEnglish(row) && <Badge tone="warning">{t.events.noEnglish}</Badge>}
                </span>
              ),
            },
            { id: 'actions', label: t.table.actions, hideLabel: true, className: 'justify-end md:w-px', render: (row) => <EventMenu event={row} /> },
          ]}
        />
        <Pagination path={EVENTS_PATH} filters={{ q, moment: when, etat: status }} page={page} perPage={perPage} total={found.length} />
      </Panel>
    </>
  );
}
