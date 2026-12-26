import type { Metadata } from 'next';
import Link from 'next/link';
import { ImageOff, Plus } from 'lucide-react';
import { Prisma } from '@/generated/prisma/client';
import { DataTable, Pagination } from '@/components/cms/data-table';
import { Filters } from '@/components/cms/filters';
import { Badge, PageHeader, Panel } from '@/components/cms/parts';
import { requireUser } from '@/lib/auth/session';
import { BUTTON_PRIMARY } from '@/lib/button-styles';
import { ARTICLES_PATH, missingEnglish } from '@/lib/cms/articles';
import { EDIT_TONES, editStatus, withDraft, type EditStatus } from '@/lib/cms/content';
import { readList, type SearchParams } from '@/lib/cms/list';
import { getPrisma } from '@/lib/db';
import { mediaSrcSet } from '@/lib/media';
import { getBlog, getMediaVariants } from '@/lib/queries';
import t from '@/locales/fr/cms.json';
import { ArticleMenu } from './menu';

export const metadata: Metadata = { title: t.articles.title };
export const instant = false;

const STATUSES: Record<EditStatus, Prisma.ArticleWhereInput> = {
  published: { status: 'published', draft: { equals: Prisma.DbNull } },
  changed: { status: 'published', draft: { not: Prisma.DbNull } },
  draft: { status: { not: 'published' } },
};

export default async function ArticlesPage({ searchParams }: { searchParams: SearchParams }) {
  await requireUser('editor');
  const { text, perPage, pageOf } = await readList(searchParams);
  const { article } = getPrisma();
  const q = text('q');
  const type = (Object.keys(t.articles.types) as (keyof typeof t.articles.types)[]).find((value) => value === text('type'));
  const status = (Object.keys(STATUSES) as EditStatus[]).find((value) => value === text('etat'));
  const contains = { contains: q, mode: 'insensitive' as const };
  const where: Prisma.ArticleWhereInput = {
    ...(type && { type }), ...(status && STATUSES[status]),
    ...(q && { OR: [{ titleFr: contains }, { titleEn: contains }, { subtitleFr: contains }, { tagsFr: { has: q } }, { categoriesFr: { has: q } }] }),
  };
  const [total, blog, variants] = await Promise.all([article.count({ where }), getBlog(), getMediaVariants()]);
  const { page, skip, take } = pageOf(total);
  const rows = await article.findMany({ where, skip, take, orderBy: [{ publishedAt: { sort: 'desc', nulls: 'first' } }, { id: 'asc' }] });
  const { columns } = t.articles;

  return (
    <>
      <PageHeader title={t.articles.title} intro={t.articles.intro}>
        <Link href={`${ARTICLES_PATH}/nouveau`} className={`${BUTTON_PRIMARY} shrink-0`}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          {t.articles.new}
        </Link>
      </PageHeader>
      <Panel>
        <Filters
          action={ARTICLES_PATH} perPage={perPage}
          search={{ label: t.articles.search, value: q }}
          choices={[
            { name: 'type', label: columns.type, all: t.articles.allTypes, value: type ?? '', options: t.articles.types },
            { name: 'etat', label: columns.status, all: t.articles.allStatuses, value: status ?? '', options: t.articles.statuses },
          ]}
        />
        <DataTable
          caption={t.articles.title} rows={rows} empty={q || type || status ? t.articles.noMatch : t.articles.empty}
          columns={[
            {
              id: 'title', label: columns.title,
              render: (row) => {
                const { titleFr, imageUrl } = withDraft(row);
                return (
                  <span className="flex items-center gap-3 text-left">
                    <span className="flex h-12 w-[4.5rem] shrink-0 items-center justify-center overflow-hidden rounded-lg border border-line bg-muted">
                      {imageUrl
                        // eslint-disable-next-line @next/next/no-img-element
                        ? <img src={imageUrl} srcSet={mediaSrcSet(imageUrl, variants)} sizes="72px" alt="" loading="lazy" className="h-full w-full object-cover" />
                        : <ImageOff className="h-4 w-4 text-ink-muted" aria-hidden="true" />}
                    </span>
                    <Link href={`${ARTICLES_PATH}/${row.id}`} className="min-w-0 font-medium text-brand hover:underline">{titleFr}</Link>
                  </span>
                );
              },
            },
            { id: 'type', label: columns.type, render: (row) => labelOfType(row.type) },
            { id: 'date', label: columns.date, className: 'xl:whitespace-nowrap', render: (row) => withDraft(row).publishedDateLabelFr || '–' },
            {
              id: 'status', label: columns.status,
              render: (row) => (
                <span className="flex flex-wrap justify-end gap-1.5 md:justify-start">
                  <Badge tone={EDIT_TONES[editStatus(row)]}>{t.articles.statuses[editStatus(row)]}</Badge>
                  {row.id === blog?.leadId && <Badge tone="info">{t.articles.isLead}</Badge>}
                  {missingEnglish(withDraft(row)) && <Badge tone="warning">{t.articles.noEnglish}</Badge>}
                </span>
              ),
            },
            {
              id: 'actions', label: t.table.actions, hideLabel: true, className: 'justify-end md:w-px',
              render: (row) => <ArticleMenu article={row} isLead={row.id === blog?.leadId} />,
            },
          ]}
        />
        <Pagination path={ARTICLES_PATH} filters={{ q, type, etat: status }} page={page} perPage={perPage} total={total} />
      </Panel>
    </>
  );
}

const labelOfType = (type: keyof typeof t.articles.types) => t.articles.types[type];
