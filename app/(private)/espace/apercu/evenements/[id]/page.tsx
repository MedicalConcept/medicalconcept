import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import { EventPreview } from '@/components/cms/event-preview';
import { PreviewFrame } from '@/components/cms/preview-frame';
import { requireUser } from '@/lib/auth/session';
import { PREVIEW_PATH } from '@/lib/cms/articles';
import { editStatus, withDraft } from '@/lib/cms/content';
import { EVENTS_PATH } from '@/lib/cms/events';
import type { SearchParams } from '@/lib/cms/list';
import { getPrisma } from '@/lib/db';
import t from '@/locales/fr/cms.json';

export const metadata: Metadata = { title: t.preview.title };
export const instant = false;

export default async function EventPreviewPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: SearchParams }) {
  await requireUser('editor');
  const { id } = await params;
  const locale = (await searchParams).langue === 'en' ? 'en' : 'fr';
  setRequestLocale(locale);
  const row = await getPrisma().event.findUnique({ where: { id } });
  if (!row) redirect(EVENTS_PATH);
  return (
    <PreviewFrame path={`${PREVIEW_PATH}/evenements/${id}`} editor={`${EVENTS_PATH}/${id}`} locale={locale} isWaiting={editStatus(row) !== 'published'}>
      <EventPreview event={withDraft(row)} locale={locale} />
    </PreviewFrame>
  );
}
