'use client';

import { useEffect, useState } from 'react';
import { Columns2, Columns3, LayoutList } from 'lucide-react';

export type GridColumns = 1 | 2 | 3;

const STORAGE_KEY = 'mc-grid-columns';

/**
 * Grid density preference, persisted across listing pages. `defaultValue` is
 * only used until the visitor picks a layout (stored in localStorage). Pass a
 * `storageKey` for a list that should remember its own layout.
 */
export function useGridColumns(defaultValue: GridColumns, storageKey = STORAGE_KEY) {
  const [cols, setCols] = useState<GridColumns>(defaultValue);

  useEffect(() => {
    const saved = window.localStorage.getItem(storageKey);
    if (saved === '1' || saved === '2' || saved === '3') {
      setCols(Number(saved) as GridColumns);
    }
  }, [storageKey]);

  const update = (next: GridColumns) => {
    setCols(next);
    window.localStorage.setItem(storageKey, String(next));
  };

  return [cols, update] as const;
}

// Literal class strings so Tailwind generates them all.
export const GRID_COLS_CLASS: Record<GridColumns, string> = {
  1: 'grid-cols-1',
  2: 'grid-cols-1 md:grid-cols-2',
  3: 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3',
};

const OPTIONS: { cols: GridColumns; Icon: typeof Columns2; label: string }[] = [
  { cols: 1, Icon: LayoutList, label: '1 column' },
  { cols: 2, Icon: Columns2, label: '2 columns' },
  { cols: 3, Icon: Columns3, label: '3 columns' },
];

export function GridViewToggle({
  value,
  onChange,
}: {
  value: GridColumns;
  onChange: (cols: GridColumns) => void;
}) {
  return (
    <div className="flex overflow-hidden rounded-lg border border-slate-200 bg-white">
      {OPTIONS.map(({ cols, Icon, label }) => (
        <button
          key={cols}
          type="button"
          title={label}
          aria-label={label}
          aria-pressed={value === cols}
          onClick={() => onChange(cols)}
          className={`flex h-8 w-9 items-center justify-center transition-colors ${
            value === cols
              ? 'bg-[#007DA5] text-white'
              : 'text-slate-500 hover:bg-slate-50 hover:text-[#007DA5]'
          }`}
        >
          <Icon className="h-4 w-4" />
        </button>
      ))}
    </div>
  );
}
