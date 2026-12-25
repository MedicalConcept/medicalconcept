'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import t from '@/locales/fr/cms.json';

/** Look of each link or button placed inside an ActionMenu. */
export const MENU_ITEM = 'flex min-h-[44px] w-full items-start gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-ink transition-colors hover:bg-soft hover:text-brand';

/** The actions of one table row. `name` tells screen readers which row it is. */
export function ActionMenu({ name, children }: { name: string; children: React.ReactNode }) {
  const [side, setSide] = useState<'above' | 'below' | null>(null);
  const box = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const open = side !== null;

  // Next keeps the page just left: without this, coming back would show the menu still open.
  useLayoutEffect(() => () => setSide(null), []);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!box.current?.contains(event.target as Node)) setSide(null);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setSide(null);
      button.current?.focus();
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const toggle = () => {
    // The last rows open upwards, so the menu is never cut off by the bottom of the screen.
    const { bottom, top } = button.current!.getBoundingClientRect();
    const room = window.innerHeight - bottom;
    setSide(open ? null : room < 240 && top > room ? 'above' : 'below');
  };

  return (
    <div
      ref={box} className="relative"
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setSide(null);
      }}
      // On submit rather than on click: a form removed too early would never be sent.
      onSubmit={() => {
        setSide(null);
        button.current?.focus();
      }}
    >
      <button
        ref={button} type="button" onClick={toggle} aria-expanded={open} aria-label={`${t.table.actions} : ${name}`}
        className="inline-flex min-h-[44px] items-center gap-1.5 whitespace-nowrap rounded-lg border border-line-strong bg-surface px-3 text-sm font-semibold text-ink transition-colors hover:border-brand hover:text-brand md:min-h-[36px]"
      >
        {t.table.actions}
        <ChevronDown className={`h-4 w-4 transition-transform motion-reduce:transition-none ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>
      {open && (
        <div className={`absolute right-0 z-10 w-64 rounded-xl border border-line bg-surface p-2 text-left shadow-2xl ${side === 'above' ? 'bottom-full mb-2' : 'top-full mt-2'}`}>
          {children}
        </div>
      )}
    </div>
  );
}
