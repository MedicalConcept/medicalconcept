import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { setRequestLocale } from 'next-intl/server';
import { PreviewFrame } from '@/components/cms/preview-frame';
import { ArticlePage } from '@/components/entity/article-page';
import { requireUser } from '@/lib/auth/session';
import { ARTICLES_PATH, PREVIEW_PATH } from '@/lib/cms/articles';
import { editStatus, withDraft } from '@/lib/cms/content';
import type { SearchParams } from '@/lib/cms/list';
import { getPrisma } from '@/lib/db';
import t from '@/locales/fr/cms.json';

export const metadata: Metadata = { title: t.preview.title };
export const instant = false;

/** Drawn by the same component as the public page, so what is seen here is what visitors will get. */
export default async function ArticlePreviewPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: SearchParams }) {
  await requireUser('editor');
  const { id } = await params;
  const locale = (await searchParams).langue === 'en' ? 'en' : 'fr';
  setRequestLocale(locale);
  const row = await getPrisma().article.findUnique({ where: { id } });
  if (!row) redirect(ARTICLES_PATH);
  return (
    <PreviewFrame path={`${PREVIEW_PATH}/articles/${id}`} editor={`${ARTICLES_PATH}/${id}`} locale={locale} isWaiting={editStatus(row) !== 'published'}>
      <ArticlePage article={withDraft(row)} locale={locale} />
    </PreviewFrame>
  );
}
