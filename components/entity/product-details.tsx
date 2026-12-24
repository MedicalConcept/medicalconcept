'use client';

import { useRef, type ReactNode } from 'react';
import { X } from 'lucide-react';

interface ProductDetailsProps {
  name: string;
  category?: string;
  buttonLabel: string;
  closeLabel: string;
  children: ReactNode;
}

/** "More details" button opening the product sheet in a native dialog. */
export function ProductDetails({ name, category, buttonLabel, closeLabel, children }: ProductDetailsProps) {
  const ref = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button
        type="button"
        onClick={() => ref.current?.showModal()}
        className="inline-flex min-h-[44px] items-center gap-1 px-2 text-sm font-medium text-[#007DA5] hover:underline"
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
        className="m-auto max-h-[90vh] w-[calc(100%-2rem)] max-w-2xl overflow-y-auto overscroll-contain rounded-2xl bg-white p-0 text-left shadow-2xl backdrop:bg-slate-950/70"
      >
        <div className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-slate-100 bg-white px-6 py-4">
          <div>
            {category && <p className="text-xs font-bold uppercase tracking-wider text-[#007DA5]">{category}</p>}
            <h3 className="text-xl font-bold text-[#102B3B]">{name}</h3>
          </div>
          <button
            type="button"
            onClick={() => ref.current?.close()}
            aria-label={closeLabel}
            className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
        {children}
      </dialog>
    </>
  );
}
