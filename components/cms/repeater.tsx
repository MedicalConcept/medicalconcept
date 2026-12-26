'use client';

import { Fragment, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { BUTTON_SECONDARY } from '@/lib/button-styles';
import t from '@/locales/fr/cms.json';
import { useField, useValues } from './form';

const tool = 'flex h-11 w-11 items-center justify-center rounded-lg text-ink-soft transition-colors hover:bg-surface hover:text-brand disabled:pointer-events-none disabled:opacity-30';
const FIRST_FIELD = 'input:not([type=hidden]):not([type=file]), textarea, [contenteditable=true], button[aria-haspopup]';

export type ItemIcon = React.ComponentType<{ className?: string; 'aria-hidden'?: 'true' }>;
export type ItemTypes = Record<string, { label: string; help: string; Icon: ItemIcon }>;

/**
 * A list of groups of fields that can be added, moved and removed. `name` holds the keys of the items in order;
 * the fields of an item are called `<name>.<key>.<field>`, so a text follows its item wherever it goes.
 * With `types`, each item is of the kind chosen when adding it, sent as `<name>.<key>.type`.
 */
export function Repeater({ name, item, add, max, types, children }: {
  name: string;
  item: string;
  add: string;
  max: number;
  types?: ItemTypes;
  children: (prefix: string, type: string) => React.ReactNode;
}) {
  const { id, error, value, touch } = useField(name);
  const values = useValues();
  const [items, setItems] = useState(() => value.split(',').filter(Boolean).map((key) => ({ key, type: values[`${name}.${key}.type`] ?? '' })));
  /** Where the next item goes, while its kind is being chosen. */
  const [place, setPlace] = useState<number | null>(null);
  const count = useRef(0);
  const list = useRef<HTMLOListElement>(null);

  const change = (next: typeof items) => {
    setItems(next);
    setPlace(null);
    touch();
  };
  /** Once the list is drawn again. The page follows the focus. */
  const focusIn = (key: string, selector: string) =>
    setTimeout(() => {
      const target = list.current?.querySelector(`[data-item="${name}.${key}"]`);
      target?.scrollIntoView({ block: 'nearest' });
      target?.querySelector<HTMLElement>(selector)?.focus();
    });
  const move = (index: number, step: number) => {
    const next = [...items];
    [next[index], next[index + step]] = [next[index + step], next[index]];
    change(next);
    focusIn(items[index].key, `[data-move="${index + step === 0 ? 1 : index + step === items.length - 1 ? -1 : step}"]`);
  };
  const insert = (index: number, type = '') => {
    let key = '';
    do key = `n${++count.current}`; while (items.some((other) => other.key === key));
    change([...items.slice(0, index), { key, type }, ...items.slice(index)]);
    // Ready to type in the new item.
    focusIn(key, FIRST_FIELD);
  };
  const ask = (index: number) => {
    if (!types) return insert(index);
    setPlace(place === index ? null : index);
    setTimeout(() => list.current?.parentElement?.querySelector<HTMLElement>('[data-kinds] button')?.focus());
  };

  const kinds = types && (
    <div
      data-kinds role="group" aria-label={add} className="grid gap-2 rounded-xl border border-brand bg-surface p-3 @md:grid-cols-2 @3xl:grid-cols-3"
      onKeyDown={(event) => event.key === 'Escape' && setPlace(null)}
    >
      {Object.entries(types).map(([type, { label, help, Icon }]) => (
        <button key={type} type="button" onClick={() => insert(place!, type)} className="flex items-start gap-3 rounded-lg p-3 text-left transition-colors hover:bg-soft focus-visible:bg-soft">
          <Icon className="mt-0.5 h-5 w-5 shrink-0 text-brand" aria-hidden="true" />
          <span><span className="block text-sm font-bold text-heading">{label}</span><span className="block text-xs text-ink-muted">{help}</span></span>
        </button>
      ))}
    </div>
  );

  return (
    <div>
      <input type="hidden" name={name} value={items.map(({ key }) => key).join(',')} />
      <ol ref={list} className="space-y-4">
        {items.map(({ key, type }, index) => {
          const title = types ? `${index + 1}. ${types[type]?.label ?? ''}` : `${item} ${index + 1}`;
          return (
            <Fragment key={key}>
              <li data-item={`${name}.${key}`} className="scroll-mt-20 rounded-xl border border-line bg-soft p-4">
                {types && <input type="hidden" name={`${name}.${key}.type`} value={type} />}
                <div className="mb-3 flex items-center justify-between gap-3">
                  <h3 id={`${id}-${key}`} className="text-sm font-bold text-heading">{title}</h3>
                  <div className="-my-2 -mr-2 flex">
                    <button type="button" data-move="-1" onClick={() => move(index, -1)} disabled={!index} aria-label={`${t.form.moveUp} : ${title}`} title={t.form.moveUp} className={tool}><ArrowUp className="h-4 w-4" aria-hidden="true" /></button>
                    <button type="button" data-move="1" onClick={() => move(index, 1)} disabled={index === items.length - 1} aria-label={`${t.form.moveDown} : ${title}`} title={t.form.moveDown} className={tool}><ArrowDown className="h-4 w-4" aria-hidden="true" /></button>
                    {types && items.length < max && (
                      <button type="button" onClick={() => ask(index + 1)} aria-expanded={place === index + 1} aria-label={`${t.form.insertBelow} : ${title}`} title={t.form.insertBelow} className={tool}><Plus className="h-4 w-4" aria-hidden="true" /></button>
                    )}
                    <button
                      type="button" aria-label={`${t.form.remove} : ${title}`} title={t.form.remove} className={tool}
                      onClick={(event) => {
                        const fields = event.currentTarget.closest('[data-item]')!.querySelectorAll<HTMLInputElement>('input[name], textarea[name]');
                        if ([...fields].some((field) => field.value && !/\.(type|anchor)$/.test(field.name)) && !window.confirm(t.form.removeConfirm)) return;
                        change(items.filter((other) => other.key !== key));
                      }}
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>
                <div className="space-y-4">{children(`${name}.${key}.`, type)}</div>
              </li>
              {place === index + 1 && index + 1 < items.length && <li>{kinds}</li>}
            </Fragment>
          );
        })}
      </ol>
      {error && <p className="mt-3 text-sm font-semibold text-rose-700">{error}</p>}
      {place === items.length && <div className="mt-4">{kinds}</div>}
      {items.length < max && (
        <button type="button" onClick={() => ask(items.length)} data-invalid={Boolean(error)} aria-expanded={types ? place === items.length : undefined} className={`${BUTTON_SECONDARY} !px-4 ${items.length || place !== null ? 'mt-4' : ''}`}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          {add}
        </button>
      )}
    </div>
  );
}
