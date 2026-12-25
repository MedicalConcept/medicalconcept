import Link from 'next/link';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { listHref, type ListFilters } from '@/lib/cms/list';
import t from '@/locales/fr/cms.json';
import { PerPage } from './per-page';

export interface Column<Row> {
  id: string;
  label: string;
  /** Still read by screen readers. */
  hideLabel?: boolean;
  render: (row: Row) => React.ReactNode;
  className?: string;
}

/** A table on wide screens; on phones, each row becomes a small card with its labels. */
export function DataTable<Row extends { id: string }>({ caption, columns, rows, empty }: {
  /** Read by screen readers only. */
  caption: string;
  columns: Column<Row>[];
  rows: Row[];
  empty: string;
}) {
  if (!rows.length) return <p className="py-10 text-center text-sm text-ink-muted">{empty}</p>;
  return (
    <table className="block w-full text-left text-sm md:table">
      <caption className="sr-only">{caption}</caption>
      <thead className="hidden md:table-header-group">
        <tr className="border-b border-line">
          {columns.map(({ id, label, hideLabel }) => (
            <th key={id} scope="col" className="px-3 pb-2.5 text-xs font-bold text-ink-muted first:pl-0 last:pr-0">{hideLabel ? <span className="sr-only">{label}</span> : label}</th>
          ))}
        </tr>
      </thead>
      <tbody className="block md:table-row-group">
        {rows.map((row) => (
          <tr key={row.id} className="block border-b border-line-soft py-3 last:border-0 md:table-row md:py-0">
            {columns.map(({ id, label, hideLabel, render, className = '' }) => (
              <td key={id} className={`flex justify-between gap-4 py-1 text-right text-ink md:table-cell md:px-3 md:py-3 md:text-left md:first:pl-0 md:last:pr-0 ${className}`}>
                {!hideLabel && <span className="shrink-0 text-ink-muted md:hidden">{label}</span>}
                <span className="min-w-0 break-words">{render(row)}</span>
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Always under a list: which rows are shown, how many per page, and which page this is. */
export function Pagination({ path, filters, page, perPage, total }: { path: string; filters: ListFilters; page: number; perPage: number; total: number }) {
  if (!total) return null;
  const pages = Math.ceil(total / perPage);
  const link = 'inline-flex min-h-[44px] items-center gap-1 rounded-lg px-3 text-sm font-semibold md:min-h-[36px]';
  const step = (to: number, label: React.ReactNode) =>
    to >= 1 && to <= pages
      ? <Link href={listHref(path, filters, perPage, to)} className={`${link} text-brand hover:bg-soft`}>{label}</Link>
      : <span className={`${link} text-ink-faint`} aria-hidden="true">{label}</span>;
  return (
    <div className="mt-4 flex flex-col gap-3 border-t border-line-soft pt-4 md:flex-row md:items-center md:justify-between">
      <div className="flex items-center justify-between gap-6">
        <p role="status" className="text-sm tabular-nums text-ink-muted">
          <span className="font-semibold text-ink">{(page - 1) * perPage + 1}–{Math.min(page * perPage, total)}</span> {t.table.of} {total}
        </p>
        <PerPage path={path} filters={filters} value={perPage} />
      </div>
      <nav aria-label={t.table.pages} className="flex items-center justify-between gap-2">
        {step(page - 1, <><ChevronLeft className="h-4 w-4" aria-hidden="true" />{t.table.previous}</>)}
        <span className="text-sm tabular-nums text-ink-muted">{t.table.page} {page} {t.table.of} {pages}</span>
        {step(page + 1, <>{t.table.next}<ChevronRight className="h-4 w-4" aria-hidden="true" /></>)}
      </nav>
    </div>
  );
}
