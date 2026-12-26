import type { Metadata } from 'next';
import { BackLink } from '@/components/cms/back-link';
import { BilingualField, CmsForm } from '@/components/cms/form';
import { PageHeader, Panel } from '@/components/cms/parts';
import { requireUser } from '@/lib/auth/session';
import { EVENTS_PATH } from '@/lib/cms/events';
import t from '@/locales/fr/cms.json';
import { createEvent } from '../actions';

export const metadata: Metadata = { title: t.events.new };
export const instant = false;

export default async function NewEventPage() {
  await requireUser('editor');
  return (
    <>
      <BackLink href={EVENTS_PATH}>{t.events.back}</BackLink>
      <PageHeader title={t.events.new} intro={t.events.newIntro} />
      <Panel>
        <CmsForm action={createEvent} values={{}} saveText={t.events.create} inline>
          <BilingualField name="title" label={t.events.fields.title} />
        </CmsForm>
      </Panel>
    </>
  );
}
