'use client';

import { createContext, useActionState, useContext, useEffect, useRef, useState } from 'react';
import { CircleAlert, CircleCheck, Loader2 } from 'lucide-react';
import type { FormState } from '@/lib/cms/form';
import { BUTTON_PRIMARY } from '@/lib/button-styles';
import t from '@/locales/fr/cms.json';

const FormContext = createContext<Pick<FormState, 'errors' | 'values'>>({});

/**
 * Every CMS form. It keeps what was typed when saving fails, shows the errors next to their fields,
 * and warns before leaving with unsaved changes. `values` are the texts stored now, by field name.
 */
export function CmsForm({ action, values, savedText = t.form.saved, inline = false, children }: {
  action: (state: FormState, form: FormData) => Promise<FormState>;
  values: Record<string, string>;
  /** For what visitors never see, instead of "the site is up to date". */
  savedText?: string;
  /** A small form inside a panel: the save button stays under the fields instead of following the scroll. */
  inline?: boolean;
  children: React.ReactNode;
}) {
  const [state, submit, pending] = useActionState<FormState, FormData>(action, {});
  const [dirty, setDirty] = useState(false);
  const [seen, setSeen] = useState(state);
  const form = useRef<HTMLFormElement>(null);

  if (seen !== state) {
    setSeen(state);
    setDirty(state.status !== 'saved' && state.status !== 'unchanged');
  }

  useEffect(() => {
    if (state.status === 'invalid') form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [state]);

  useEffect(() => {
    if (!dirty) return;
    const onUnload = (event: BeforeUnloadEvent) => event.preventDefault();
    const onClick = (event: MouseEvent) => {
      const link = (event.target as HTMLElement).closest?.<HTMLAnchorElement>('a[href]');
      if (!link?.protocol.startsWith('http') || link.target === '_blank' || link.hasAttribute('download') || event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (!window.confirm(t.form.leave)) {
        event.preventDefault();
        event.stopPropagation();
      }
    };
    // Another form of the page, such as "Archive", would leave too.
    const onSubmit = (event: SubmitEvent) => {
      if (event.target === form.current || window.confirm(t.form.leave)) return;
      event.preventDefault();
      event.stopPropagation();
    };
    window.addEventListener('beforeunload', onUnload);
    document.addEventListener('click', onClick, true);
    document.addEventListener('submit', onSubmit, true);
    return () => {
      window.removeEventListener('beforeunload', onUnload);
      document.removeEventListener('click', onClick, true);
      document.removeEventListener('submit', onSubmit, true);
    };
  }, [dirty]);

  const good = state.status === 'saved' || state.status === 'unchanged';
  const message = dirty && good ? null : state.status && (state.status === 'saved' ? savedText : t.form[state.status]);
  return (
    <FormContext value={{ errors: state.errors, values: state.values ?? values }}>
      <form ref={form} action={submit} onChange={() => setDirty(true)} noValidate>
        <div className="space-y-5">{children}</div>
        <div className={`flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-end ${inline ? 'mt-4' : 'sticky bottom-0 z-10 -mx-4 mt-6 border-t border-line bg-soft px-4 py-4 sm:mx-0 sm:px-0'}`}>
          <div role="status" className="text-sm font-semibold sm:mr-auto">
            {message ? (
              <p className={`flex items-start gap-2 ${good ? 'text-emerald-700' : 'text-rose-700'}`}>
                {good
                  ? <CircleCheck className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  : <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />}
                {message}
              </p>
            ) : dirty && <p className="text-ink-muted">{t.form.unsaved}</p>}
          </div>
          <button type="submit" disabled={pending} className={`${BUTTON_PRIMARY} disabled:opacity-60`}>
            {pending && <Loader2 className="h-4 w-4 animate-spin motion-reduce:hidden" aria-hidden="true" />}
            {pending ? t.form.saving : t.form.save}
          </button>
        </div>
      </form>
    </FormContext>
  );
}

const box = 'w-full rounded-lg border bg-surface px-3.5 py-2.5 text-base text-ink-strong transition-colors focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand';

export function Field({ name, label, help, type = 'text', rows, lang, optional = false }: {
  name: string;
  label: string;
  help?: string;
  type?: 'text' | 'email' | 'tel' | 'url';
  /** Several lines. */
  rows?: number;
  lang?: 'fr' | 'en';
  optional?: boolean;
}) {
  const { errors, values } = useContext(FormContext);
  const error = errors?.[name];
  const props = {
    id: name, name, lang, defaultValue: values?.[name] ?? '',
    'aria-required': !optional, 'aria-invalid': Boolean(error),
    'aria-describedby': [error && `${name}-error`, help && `${name}-help`].filter(Boolean).join(' ') || undefined,
    className: `${box} ${error ? 'border-rose-700' : 'border-line-strong'}`,
  };
  return (
    <div>
      <label htmlFor={name} className="mb-1.5 block text-sm font-semibold text-heading">{label}</label>
      {rows ? <textarea rows={rows} {...props} /> : <input type={type} autoComplete="off" {...props} />}
      {error && <p id={`${name}-error`} className="mt-1 text-sm font-semibold text-rose-700">{error}</p>}
      {help && <p id={`${name}-help`} className="mt-1 text-xs text-ink-muted">{help}</p>}
    </div>
  );
}

/** The same text in both languages, side by side. The fields are `<name>Fr` and `<name>En`. */
export function BilingualField({ name, label, ...rest }: Omit<React.ComponentProps<typeof Field>, 'lang'>) {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      <Field {...rest} name={`${name}Fr`} label={`${label} (${t.form.french})`} lang="fr" />
      <Field {...rest} name={`${name}En`} label={`${label} (${t.form.english})`} lang="en" />
    </div>
  );
}
