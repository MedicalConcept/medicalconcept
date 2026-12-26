'use client';

import { useId, useLayoutEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import t from '@/locales/fr/cms.json';

/** A window to choose something from. Outside the editor's form, so that nothing here is sent with it or submits it. */
export function Picker({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  const id = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => dialog.current?.showModal(), []);
  return createPortal(
    <dialog
      ref={dialog} aria-labelledby={`${id}-title`} onChange={(event) => event.stopPropagation()} onSubmit={(event) => event.stopPropagation()}
      onClose={onClose}
      className="m-auto h-[44rem] max-h-[calc(100dvh-2rem)] w-[56rem] max-w-[calc(100vw-2rem)] rounded-2xl border border-line bg-surface text-ink shadow-2xl backdrop:bg-black/50"
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-3">
          <h2 id={`${id}-title`} className="text-lg font-bold text-heading">{title}</h2>
          <button type="button" onClick={onClose} aria-label={t.form.photo.close} className="-mr-2 flex h-11 w-11 items-center justify-center rounded-lg text-ink-soft hover:bg-soft hover:text-brand">
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
        {children}
      </div>
    </dialog>,
    document.body,
  );
}
