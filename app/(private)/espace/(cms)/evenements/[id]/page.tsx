import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { BackLink } from '@/components/cms/back-link';
import { EventForm } from '@/components/cms/event-form';
import { Badge, PageHeader } from '@/components/cms/parts';
import { requireUser } from '@/lib/auth/session';
import { PREVIEW_PATH } from '@/lib/cms/articles';
import { EDIT_TONES, editStatus, linkSuggestions, versionOf, withDraft } from '@/lib/cms/content';
import { EVENTS_PATH, eventValues } from '@/lib/cms/events';
import { getPrisma } from '@/lib/db';
import t from '@/locales/fr/cms.json';
import { saveEvent } from '../actions';
import { EventMenu } from '../menu';

export const metadata: Metadata = { title: t.events.one };
export const instant = false;

export default async function EventEditorPage({ params }: { params: Promise<{ id: string }> }) {
  await requireUser('editor');
  const { id } = await params;
  const { event, brand } = getPrisma();
  const row = await event.findUnique({ where: { id } });
  if (!row) redirect(EVENTS_PATH);
  const [brands, links] = await Promise.all([brand.findMany({ orderBy: { order: 'asc' }, select: { name: true } }), linkSuggestions()]);
  const current = withDraft(row);
  const values = eventValues(current);
  const status = editStatus(row);
  return (
    <>
      <BackLink href={EVENTS_PATH}>{t.events.back}</BackLink>
      <PageHeader title={current.titleFr}>
        <div className="flex shrink-0 flex-wrap items-center gap-3">
          <Badge tone={EDIT_TONES[status]}>{t.events.statuses[status]}</Badge>
          <EventMenu event={row} inEditor />
        </div>
      </PageHeader>
      <EventForm
        action={saveEvent.bind(null, id)} values={{ ...values, version: versionOf(values) }} links={links} preview={`${PREVIEW_PATH}/evenements/${id}/direct`}
        brands={[...new Set([...brands.map(({ name }) => name), ...(values.brandRelated ? [values.brandRelated] : [])])]}
      />
    </>
  );
}
