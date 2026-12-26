import type { Metadata } from 'next';
import { LiveFrame } from '@/components/cms/live-frame';
import { requireUser } from '@/lib/auth/session';
import type { SearchParams } from '@/lib/cms/list';
import t from '@/locales/fr/cms.json';
import { drawArticle } from '../../../actions';

export const metadata: Metadata = { title: t.preview.title };
export const instant = false;

/** Shown inside the editor, which sends it the texts being written. */
export default async function LiveArticlePage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: SearchParams }) {
  await requireUser('editor');
  const { id } = await params;
  const locale = (await searchParams).langue === 'en' ? 'en' : 'fr';
  return <LiveFrame locale={locale} draw={drawArticle.bind(null, id, locale)} />;
}
