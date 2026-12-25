'use client';

import { useRef } from 'react';
import { Menu, X } from 'lucide-react';

/** The side menu on small screens. A native dialog keeps the keyboard inside and closes with Escape. */
export function PhoneMenu({ labels, children }: { labels: { label: string; open: string; close: string }; children: React.ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const button = 'flex h-11 w-11 items-center justify-center rounded-lg text-ink transition-colors hover:bg-soft hover:text-brand';
  return (
    <div className="lg:hidden">
      <button type="button" aria-label={labels.open} onClick={() => dialog.current?.showModal()} className={`${button} -ml-2`}>
        <Menu className="h-6 w-6" aria-hidden="true" />
      </button>
      <dialog
        ref={dialog} aria-label={labels.label}
        onClick={(event) => {
          // Outside the panel, or on a link.
          const target = event.target as HTMLElement;
          if (target === dialog.current || target.closest('a')) dialog.current?.close();
        }}
        className="m-0 h-dvh max-h-none w-72 max-w-[85vw] bg-surface text-ink-strong shadow-2xl backdrop:bg-black/50"
      >
        <div className="flex h-full flex-col">
          <div className="flex justify-end px-2 pt-2">
            <button type="button" aria-label={labels.close} onClick={() => dialog.current?.close()} className={button}>
              <X className="h-6 w-6" aria-hidden="true" />
            </button>
          </div>
          {children}
        </div>
      </dialog>
    </div>
  );
}
