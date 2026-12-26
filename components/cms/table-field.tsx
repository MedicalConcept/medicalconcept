'use client';

import { useRef, useState } from 'react';
import { Plus, X } from 'lucide-react';
import { BUTTON_SECONDARY } from '@/lib/button-styles';
import { readRows } from '@/lib/blocks';
import t from '@/locales/fr/cms.json';
import { useField } from './form';

const texts = t.articles.blocks.table;
const MAX = { rows: 40, columns: 8 };
type Grid = string[][];

/** Both languages always have the same lines and columns. */
const fit = (grid: Grid, rows: number, columns: number) => Array.from({ length: rows }, (_, line) => Array.from({ length: columns }, (__, column) => grid[line]?.[column] ?? ''));
const stored = (grid: Grid) => (grid.some((row) => row.some((cell) => cell.trim())) ? JSON.stringify(grid) : '');
const small = 'flex h-11 w-11 items-center justify-center rounded-lg text-ink-soft hover:bg-surface hover:text-brand disabled:pointer-events-none disabled:opacity-30';

/** The cells of a table. The first line holds the titles of the columns. The fields are `<name>Fr` and `<name>En`. */
export function TableField({ name }: { name: string }) {
  const { id, error, value: french, touch } = useField(`${name}Fr`);
  const { value: english } = useField(`${name}En`);
  const root = useRef<HTMLDivElement>(null);
  const [{ fr, en }, setGrids] = useState(() => {
    const [first, second] = [readRows(french) ?? [], readRows(english) ?? []];
    const [rows, columns] = first.length ? [first.length, Math.max(...first.map((row) => row.length), 1)] : [3, 2];
    return { fr: fit(first, rows, columns), en: fit(second, rows, columns) };
  });
  const [rows, columns] = [fr.length, fr[0].length];

  const change = (edit: (grid: Grid) => Grid) => {
    setGrids({ fr: edit(fr), en: edit(en) });
    touch();
  };
  const isEmpty = (cells: string[]) => !cells.some((cell) => cell.trim());
  const removeRow = (line: number) => {
    if ((isEmpty(fr[line]) && isEmpty(en[line])) || window.confirm(texts.removeRowConfirm)) change((grid) => grid.filter((_, index) => index !== line));
  };
  const removeColumn = (column: number) => {
    const cells = [...fr, ...en].map((row) => row[column]);
    if (isEmpty(cells) || window.confirm(texts.removeColumnConfirm)) change((grid) => grid.map((row) => row.filter((_, index) => index !== column)));
  };

  return (
    <div ref={root} className="space-y-4">
      <input type="hidden" name={`${name}Fr`} value={stored(fr)} />
      <input type="hidden" name={`${name}En`} value={stored(en)} />
      {([['fr', fr, t.form.french], ['en', en, t.form.english]] as const).map(([language, grid, label]) => (
        <div key={language}>
          <p className="mb-1.5 text-sm font-semibold text-heading">{texts.cells} ({label})</p>
          <div className="overflow-x-auto pb-1">
            <table className="w-full border-separate border-spacing-1">
              <tbody>
                {language === 'fr' && (
                  <tr>
                    {fr[0].map((_, column) => (
                      <td key={column} className="min-w-32">
                        <button type="button" disabled={columns === 1} onClick={() => removeColumn(column)} aria-label={`${texts.removeColumn} ${column + 1}`} title={texts.removeColumn} className={`${small} mx-auto`}><X className="h-4 w-4" aria-hidden="true" /></button>
                      </td>
                    ))}
                    <td />
                  </tr>
                )}
                {grid.map((row, line) => (
                  <tr key={line}>
                    {row.map((cell, column) => (
                      <td key={column} className="min-w-32">
                        <input
                          type="text" value={cell} lang={language} maxLength={400} autoComplete="off"
                          aria-label={`${label}, ${texts.line} ${line + 1}, ${texts.column} ${column + 1}`}
                          data-invalid={language === 'fr' && !line && !column && Boolean(error)}
                          placeholder={line ? undefined : texts.columnTitle}
                          onChange={(event) => {
                            const next = grid.map((cells, index) => (index === line ? cells.map((text, place) => (place === column ? event.target.value : text)) : cells));
                            setGrids({ fr, en, [language]: next });
                            touch();
                          }}
                          className={`min-h-[44px] w-full rounded-lg border bg-surface px-3 text-sm text-ink-strong focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20 ${line ? '' : 'font-bold'} ${error && language === 'fr' ? 'border-rose-700' : 'border-line-strong'}`}
                        />
                      </td>
                    ))}
                    <td className="w-11">
                      {language === 'fr' && (
                        <button type="button" disabled={rows === 1} onClick={() => removeRow(line)} aria-label={`${texts.removeRow} ${line + 1}`} title={texts.removeRow} className={small}><X className="h-4 w-4" aria-hidden="true" /></button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}
      {error && <p id={`${id}-error`} className="text-sm font-semibold text-rose-700">{error}</p>}
      <p className="text-xs text-ink-muted">{texts.help}</p>
      <div className="flex flex-wrap gap-3">
        <button type="button" disabled={rows >= MAX.rows} onClick={() => change((grid) => [...grid, Array(columns).fill('')])} className={`${BUTTON_SECONDARY} !px-4 disabled:opacity-60`}><Plus className="h-4 w-4" aria-hidden="true" />{texts.addRow}</button>
        <button type="button" disabled={columns >= MAX.columns} onClick={() => change((grid) => grid.map((row) => [...row, '']))} className={`${BUTTON_SECONDARY} !px-4 disabled:opacity-60`}><Plus className="h-4 w-4" aria-hidden="true" />{texts.addColumn}</button>
      </div>
    </div>
  );
}
