import type { Metadata } from 'next';
import Link from 'next/link';
import { Download, Eye, Pencil, Plus, Printer, Trash2 } from 'lucide-react';
import { ActionMenu, MENU_ITEM } from '@/components/cms/action-menu';
import { DataTable, Pagination } from '@/components/cms/data-table';
import { DeleteButton } from '@/components/cms/delete-button';
import { Filters } from '@/components/cms/filters';
import { MenuText, PageHeader, Panel } from '@/components/cms/parts';
import { PreviewPdf, PrintPdf } from '@/components/cms/pdf-actions';
import { requireUser } from '@/lib/auth/session';
import { BUTTON_PRIMARY } from '@/lib/button-styles';
import { BROCHURE_NAMES, BROCHURES_PATH } from '@/lib/cms/brochures';
import { formatDateTime, formatSize, labelOf } from '@/lib/cms/format';
import { readList, type SearchParams } from '@/lib/cms/list';
import { getPrisma } from '@/lib/db';
import t from '@/locales/fr/cms.json';
import { deleteBrochure } from './actions';

export const metadata: Metadata = { title: t.brochures.title };
export const instant = false;

export default async function BrochuresPage({ searchParams }: { searchParams: SearchParams }) {
  await requireUser('admin');
  const { text, perPage, pageOf } = await readList(searchParams);
  const { brand, brochure } = getPrisma();
  const brands = Object.fromEntries((await brand.findMany({ orderBy: { order: 'asc' }, select: { id: true, name: true } })).map(({ id, name }) => [id, name]));
  const q = text('q');
  const brandId = Object.hasOwn(brands, text('marque')) ? text('marque') : undefined;
  const locale = Object.keys(t.requests.languages).find((value) => value === text('langue'));
  const contains = { contains: q, mode: 'insensitive' as const };
  const where = {
    ...(brandId && { brandId }), ...(locale && { locale }),
    ...(q && { OR: [{ label: contains }, { brand: { name: contains } }, { product: { nameFr: contains } }] }),
  };
  const total = await brochure.count({ where });
  const { page, skip, take } = pageOf(total);
  const rows = await brochure.findMany({
    where, skip, take, include: BROCHURE_NAMES, orderBy: [{ brand: { order: 'asc' } }, { label: 'asc' }, { locale: 'desc' }, { id: 'asc' }],
  });
  const { columns } = t.brochures;

  return (
    <>
      <PageHeader title={t.brochures.title} intro={t.brochures.intro}>
        <Link href={`${BROCHURES_PATH}/nouvelle`} className={`${BUTTON_PRIMARY} shrink-0`}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          {t.brochures.new}
        </Link>
      </PageHeader>
      <Panel>
        <Filters
          action={BROCHURES_PATH} perPage={perPage}
          search={{ label: t.brochures.search, value: q }}
          choices={[
            { name: 'marque', label: t.media.places.brand, all: t.brochures.allBrands, value: brandId ?? '', options: brands },
            { name: 'langue', label: columns.locale, all: t.brochures.allLanguages, value: locale ?? '', options: { fr: t.form.french, en: t.form.english } },
          ]}
        />
        <DataTable
          caption={t.brochures.title} rows={rows} empty={q || brandId || locale ? t.brochures.noMatch : t.brochures.empty}
          columns={[
            {
              id: 'label', label: columns.label,
              render: (row) => <Link href={`${BROCHURES_PATH}/${row.id}`} className="font-medium text-brand hover:underline">{row.label}</Link>,
            },
            {
              id: 'subject', label: columns.subject,
              render: (row) => <>{row.product?.nameFr ?? t.brochures.wholeBrand}<span className="block text-xs text-ink-muted">{row.brand.name}</span></>,
            },
            { id: 'locale', label: columns.locale, render: (row) => labelOf({ fr: t.form.french, en: t.form.english }, row.locale) },
            { id: 'size', label: columns.size, className: 'whitespace-nowrap tabular-nums', render: (row) => formatSize(row.sizeBytes) },
            { id: 'updated', label: columns.updated, className: 'whitespace-nowrap', render: (row) => formatDateTime(row.updatedAt) },
            {
              id: 'actions', label: t.table.actions, hideLabel: true, className: 'justify-end md:w-px',
              render: ({ id, label, locale: language }) => (
                <ActionMenu name={`${label} (${labelOf(t.requests.languages, language)})`}>
                  <PreviewPdf url={`/api/brochures/${id}`} name={`${label} (${labelOf(t.requests.languages, language)})`} className={MENU_ITEM}>
                    <MenuText icon={Eye} label={t.brochures.preview} help={t.brochures.previewHelp} />
                  </PreviewPdf>
                  <a href={`/api/brochures/${id}`} download className={MENU_ITEM}>
                    <MenuText icon={Download} label={t.brochures.download} help={t.brochures.downloadHelp} />
                  </a>
                  <PrintPdf url={`/api/brochures/${id}`} className={MENU_ITEM}>
                    <MenuText icon={Printer} label={t.brochures.print} help={t.brochures.printHelp} />
                  </PrintPdf>
                  <Link href={`${BROCHURES_PATH}/${id}`} className={MENU_ITEM}><MenuText icon={Pencil} label={t.brochures.edit} help={t.brochures.editHelp} /></Link>
                  <DeleteButton
                    action={deleteBrochure} fields={{ id }} className={MENU_ITEM} text={t.brochures.deleteText}
                    title={t.brochures.deleteTitle.replace('{name}', () => `${label} (${labelOf(t.requests.languages, language)})`)}
                  >
                    <MenuText icon={Trash2} label={t.form.delete} help={t.brochures.deleteHelp} />
                  </DeleteButton>
                </ActionMenu>
              ),
            },
          ]}
        />
        <Pagination path={BROCHURES_PATH} filters={{ q, marque: brandId, langue: locale }} page={page} perPage={perPage} total={total} />
      </Panel>
    </>
  );
}
