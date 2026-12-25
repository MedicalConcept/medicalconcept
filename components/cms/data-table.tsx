import Form from 'next/form';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, Search } from 'lucide-react';
import { BUTTON_SECONDARY } from '@/lib/button-styles';
import t from '@/locales/fr/cms.json';

export interface Column<Row> {
  id: string;
  label: string;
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
          {columns.map(({ id, label }) => (
            <th key={id} scope="col" className="px-3 pb-2.5 text-xs font-bold text-ink-muted first:pl-0 last:pr-0">{label}</th>
          ))}
        </tr>
      </thead>
      <tbody className="block md:table-row-group">
        {rows.map((row) => (
          <tr key={row.id} className="block border-b border-line-soft py-3 last:border-0 md:table-row md:py-0">
            {columns.map(({ id, label, render, className = '' }) => (
              <td key={id} className={`flex justify-between gap-4 py-1 text-right text-ink md:table-cell md:px-3 md:py-3 md:text-left md:first:pl-0 md:last:pr-0 ${className}`}>
                <span className="shrink-0 text-ink-muted md:hidden">{label}</span>
                <span className="min-w-0 break-words">{render(row)}</span>
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

const control = 'min-h-[44px] w-full rounded-lg border border-line-strong bg-surface px-3 text-sm text-ink-strong focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20';

/** Search and one choice, kept in the address so a filtered list can be reloaded or shared. */
export function Filters({ action, search, choice, active }: {
  action: string;
  search: { label: string; value: string };
  choice: { name: string; label: string; all: string; value: string; options: Record<string, string> };
  active: boolean;
}) {
  return (
    <Form action={action} className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center">
      <div className="relative flex-1">
        <input key={search.value} type="search" name="q" defaultValue={search.value} maxLength={80} aria-label={search.label} placeholder={search.label} className={`${control} pl-10`} />
        <Search className="pointer-events-none absolute left-3 top-1/2 h-[18px] w-[18px] -translate-y-1/2 text-ink-muted" aria-hidden="true" />
      </div>
      <select key={`c-${choice.value}`} name={choice.name} defaultValue={choice.value} aria-label={choice.label} className={`${control} sm:w-52`}>
        <option value="">{choice.all}</option>
        {Object.entries(choice.options).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
      </select>
      <button type="submit" className={`${BUTTON_SECONDARY} !min-h-[44px] !py-2`}>{t.table.filter}</button>
      {active && <Link href={action} className="py-2 text-center text-sm font-semibold text-brand hover:underline">{t.table.reset}</Link>}
    </Form>
  );
}

export function Pagination({ page, pages, hrefFor }: { page: number; pages: number; hrefFor: (page: number) => string }) {
  if (pages <= 1) return null;
  const link = 'inline-flex min-h-[44px] items-center gap-1 rounded-lg px-3 text-sm font-semibold';
  const step = (to: number, label: React.ReactNode) =>
    to >= 1 && to <= pages
      ? <Link href={hrefFor(to)} className={`${link} text-brand hover:bg-soft`}>{label}</Link>
      : <span className={`${link} text-ink-faint`} aria-hidden="true">{label}</span>;
  return (
    <nav aria-label={t.table.pages} className="mt-4 flex items-center justify-between gap-2 border-t border-line-soft pt-3">
      {step(page - 1, <><ChevronLeft className="h-4 w-4" aria-hidden="true" />{t.table.previous}</>)}
      <span className="text-sm text-ink-muted">{t.table.page} {page} {t.table.of} {pages}</span>
      {step(page + 1, <>{t.table.next}<ChevronRight className="h-4 w-4" aria-hidden="true" /></>)}
    </nav>
  );
}
