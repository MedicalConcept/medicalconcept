'use client';

import { type GridColumns, GridViewToggle, useGridColumns } from '@/components/listing/grid-view';
import t from '@/locales/fr/cms.json';

const COLUMNS: Record<GridColumns, string> = { 1: '', 2: 'sm:grid-cols-2', 3: 'sm:grid-cols-2 xl:grid-cols-3' };

/** The photos in 1, 2 or 3 columns, as each person prefers. `data-cards` tells the items to stand up instead of lying in a row. */
export function PhotoGrid({ total, children }: { total: number; children: React.ReactNode }) {
  const [cols, setCols] = useGridColumns(3, 'mc-photo-columns');
  return (
    <>
      <div className="mb-3 flex min-h-8 items-center justify-between gap-4">
        <p className="text-sm tabular-nums text-ink-muted">{total === 1 ? t.media.totalOne : t.media.total.replace('{count}', String(total))}</p>
        {/* Phones always show one column. */}
        <div className="hidden sm:block"><GridViewToggle value={cols} onChange={setCols} labels={t.media.columns} /></div>
      </div>
      <ul data-cards={cols > 1 || undefined} className={`group/grid grid gap-4 ${COLUMNS[cols]}`}>{children}</ul>
    </>
  );
}
