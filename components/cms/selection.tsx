'use client';

import { createContext, useContext, useState } from 'react';
import { BUTTON_SECONDARY } from '@/lib/button-styles';
import t from '@/locales/fr/cms.json';
import { DeleteButton } from './delete-button';

const SelectionContext = createContext<{ chosen: string[]; toggle: (id: string) => void }>({ chosen: [], toggle: () => {} });

const box = 'h-5 w-5 shrink-0 cursor-pointer accent-[#007DA5]';

/** Several photos of a list at once: publish or delete. `ids` are the ones on this page. */
export function Selection({ ids, publish, remove, children }: {
  ids: string[];
  publish: (form: FormData) => Promise<void>;
  remove: (form: FormData) => Promise<void>;
  children: React.ReactNode;
}) {
  const [picked, setPicked] = useState<string[]>([]);
  // Whatever left the page, moved or deleted, is no longer chosen.
  const chosen = picked.filter((id) => ids.includes(id));
  const toggle = (id: string) => setPicked(chosen.includes(id) ? chosen.filter((other) => other !== id) : [...chosen, id]);
  const all = chosen.length === ids.length;
  return (
    <SelectionContext value={{ chosen, toggle }}>
      <div className="mb-4 flex flex-col gap-3 rounded-xl bg-soft p-3 sm:min-h-[70px] sm:flex-row sm:items-center">
        <label className="flex min-h-[44px] flex-1 cursor-pointer items-center gap-3 text-sm font-semibold text-ink">
          <input
            type="checkbox" checked={all} onChange={() => setPicked(all ? [] : ids)} className={box}
            ref={(element) => {
              if (element) element.indeterminate = chosen.length > 0 && !all;
            }}
          />
          {t.media.selectAll}
        </label>
        {chosen.length > 0 && (
          <>
            <p role="status" className="text-sm tabular-nums text-ink-muted">{chosen.length === 1 ? t.media.selectedOne : t.media.selected.replace('{count}', String(chosen.length))}</p>
            <form action={publish} className="flex">
              <input type="hidden" name="ids" value={chosen.join(',')} />
              <button type="submit" className={`${BUTTON_SECONDARY} flex-1 !px-4`}>{t.media.publish}</button>
            </form>
            <DeleteButton
              action={remove} fields={{ ids: chosen.join(','), stay: '1' }} className={`${BUTTON_SECONDARY} !px-4`} text={t.media.deleteManyText}
              title={chosen.length === 1 ? t.media.deleteManyOne : t.media.deleteManyTitle.replace('{count}', String(chosen.length))}
            >
              {t.form.delete}
            </DeleteButton>
          </>
        )}
      </div>
      {children}
    </SelectionContext>
  );
}

export function SelectBox({ id, name }: { id: string; name: string }) {
  const { chosen, toggle } = useContext(SelectionContext);
  return (
    <label className="absolute left-0 top-0 z-[1] flex h-11 w-11 cursor-pointer items-center justify-center">
      <input type="checkbox" checked={chosen.includes(id)} onChange={() => toggle(id)} aria-label={`${t.media.select} : ${name}`} className={box} />
    </label>
  );
}
