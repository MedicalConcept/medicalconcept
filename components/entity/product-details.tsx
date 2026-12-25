'use client';

import { useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';

interface ProductDetailsProps {
  name: string;
  sheetLabel: string;
  category?: string;
  buttonLabel: string;
  closeLabel: string;
  /** Buttons kept visible at the bottom of the window. */
  actions: ReactNode;
  children: ReactNode;
}

/** "More details" button opening the product sheet in a native dialog. */
export function ProductDetails({ name, sheetLabel, category, buttonLabel, closeLabel, actions, children }: ProductDetailsProps) {
  const ref = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button
        type="button"
        onClick={() => ref.current?.showModal()}
        className="inline-flex min-h-[44px] items-center gap-1 px-2 text-sm font-medium text-brand hover:underline"
      >
        {buttonLabel}
        <span className="sr-only"> : {name}</span>
        <span aria-hidden="true">→</span>
      </button>
      <dialog
        ref={ref}
        aria-label={name}
        // A click on the dialog element itself is a click on the backdrop.
        onClick={(e) => e.target === e.currentTarget && ref.current?.close()}
        className="m-auto max-h-[90vh] w-[calc(100%-2rem)] max-w-2xl flex-col overflow-hidden rounded-2xl bg-surface p-0 text-left shadow-2xl backdrop:bg-slate-950/70 open:flex"
      >
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-line-soft bg-surface px-6 py-4">
          <div>
            <p className="text-xs text-ink-muted">
              <span className="font-bold uppercase tracking-wider text-brand">{sheetLabel}</span>
              {category && <> · {category}</>}
            </p>
            <h3 className="text-xl font-bold text-heading">{name}</h3>
          </div>
          <button
            type="button"
            onClick={() => ref.current?.close()}
            aria-label={closeLabel}
            className="rounded-lg p-2 text-ink-muted transition-colors hover:bg-muted hover:text-ink"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
        {/* Only this part scrolls, so the scrollbar stays between the header and the buttons. */}
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">{children}</div>
        <div className="flex shrink-0 flex-wrap gap-3 border-t border-line bg-soft px-6 py-4 sm:justify-end">{actions}</div>
      </dialog>
    </>
  );
}
