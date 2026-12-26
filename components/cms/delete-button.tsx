'use client';

import { useId, useLayoutEffect, useRef } from 'react';
import { BUTTON_DANGER, BUTTON_SECONDARY } from '@/lib/button-styles';
import t from '@/locales/fr/cms.json';

/** Asks before a permanent deletion. `action` receives the hidden `fields`. */
export function DeleteButton({ action, fields, title, text, className, confirm = t.form.delete, children }: {
  action: (form: FormData) => Promise<void>;
  fields: Record<string, string>;
  title: string;
  text: string;
  className: string;
  /** What the confirmation button says, for something other than a deletion. */
  confirm?: string;
  children: React.ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const id = useId();

  // Next keeps the page just left: without this, coming back would show the question again.
  useLayoutEffect(() => {
    const element = dialog.current;
    return () => element?.close();
  }, []);

  return (
    <>
      <button type="button" aria-haspopup="dialog" onClick={() => dialog.current?.showModal()} className={className}>{children}</button>
      <dialog
        ref={dialog} aria-labelledby={`${id}-title`} aria-describedby={`${id}-text`}
        className="m-auto w-[26rem] max-w-[calc(100vw-2rem)] whitespace-normal rounded-2xl border border-line bg-surface p-6 text-left text-ink shadow-2xl backdrop:bg-black/50"
      >
        <h2 id={`${id}-title`} className="break-words text-lg font-bold text-heading">{title}</h2>
        <p id={`${id}-text`} className="mt-2 text-sm font-normal text-ink-soft">{text}</p>
        <form action={action} className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          {Object.entries(fields).map(([name, value]) => <input key={name} type="hidden" name={name} value={value} />)}
          <button type="button" onClick={() => dialog.current?.close()} className={`${BUTTON_SECONDARY} !px-4`}>{t.form.cancel}</button>
          <button type="submit" className={`${BUTTON_DANGER} !px-4`}>{confirm}</button>
        </form>
      </dialog>
    </>
  );
}
