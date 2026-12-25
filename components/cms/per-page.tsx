'use client';

import { useRouter } from 'next/navigation';
import { listHref, PER_PAGE_OPTIONS, type ListFilters } from '@/lib/cms/list';
import t from '@/locales/fr/cms.json';

export function PerPage({ path, filters, value }: { path: string; filters: ListFilters; value: number }) {
  const router = useRouter();
  return (
    <label className="flex items-center gap-2 text-sm text-ink-muted">
      {t.table.perPage}
      <select
        key={value} defaultValue={value} onChange={(event) => router.push(listHref(path, filters, Number(event.target.value)), { scroll: false })}
        className="min-h-[44px] rounded-lg border border-line-strong bg-surface px-2 text-sm font-semibold text-ink-strong focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20 md:min-h-[36px]"
      >
        {PER_PAGE_OPTIONS.map((size) => <option key={size}>{size}</option>)}
      </select>
    </label>
  );
}
