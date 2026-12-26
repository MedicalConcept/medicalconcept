import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { ArticleForm } from '@/components/cms/article-form';
import { BackLink } from '@/components/cms/back-link';
import { Badge, PageHeader } from '@/components/cms/parts';
import { requireUser } from '@/lib/auth/session';
import { ARTICLES_PATH, articleValues, categoryNames, PREVIEW_PATH } from '@/lib/cms/articles';
import { EDIT_TONES, editStatus, linkSuggestions, versionOf, withDraft } from '@/lib/cms/content';
import { getPrisma } from '@/lib/db';
import { getBlog } from '@/lib/queries';
import t from '@/locales/fr/cms.json';
import { saveArticle } from '../actions';
import { ArticleMenu } from '../menu';

export const metadata: Metadata = { title: t.articles.one };
export const instant = false;

export default async function ArticleEditorPage({ params }: { params: Promise<{ id: string }> }) {
  await requireUser('editor');
  const { id } = await params;
  const { article } = getPrisma();
  const row = await article.findUnique({ where: { id } });
  if (!row) redirect(ARTICLES_PATH);
  const [others, categories, links, blog] = await Promise.all([
    article.findMany({ where: { id: { not: id } }, orderBy: { publishedAt: 'desc' }, select: { slugFr: true, titleFr: true, status: true } }),
    categoryNames(), linkSuggestions(), getBlog(),
  ]);
  const current = withDraft(row);
  const values = articleValues(current);
  const status = editStatus(row);
  const isLead = row.id === blog?.leadId;
  return (
    <>
      <BackLink href={ARTICLES_PATH}>{t.articles.back}</BackLink>
      <PageHeader title={current.titleFr}>
        <div className="flex shrink-0 flex-wrap items-center gap-3">
          <Badge tone={EDIT_TONES[status]}>{t.articles.statuses[status]}</Badge>
          {isLead && <Badge tone="info">{t.articles.isLead}</Badge>}
          <ArticleMenu article={row} isLead={isLead} inEditor />
        </div>
      </PageHeader>
      <ArticleForm
        action={saveArticle.bind(null, id)} values={{ ...values, version: versionOf(values) }} categories={Object.keys(categories)} links={links}
        preview={`${PREVIEW_PATH}/articles/${id}/direct`}
        related={Object.fromEntries(others.map(({ slugFr, titleFr, status: state }) => [slugFr, state === 'published' ? titleFr : `${titleFr} (${t.articles.statuses.draft.toLowerCase()})`]))}
      />
    </>
  );
}
