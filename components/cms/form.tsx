'use client';

import { createContext, useActionState, useContext, useEffect, useId, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronDown, CircleAlert, CircleCheck, Loader2 } from 'lucide-react';
import type { FormState } from '@/lib/cms/form';
import { BUTTON_PRIMARY, BUTTON_SECONDARY } from '@/lib/button-styles';
import t from '@/locales/fr/cms.json';
import { LivePanel, useLivePanel } from './live-panel';

/** `id` makes the fields' ids unique: Next keeps the pages just left in the document, hidden, with their own forms. */
const FormContext = createContext<Pick<FormState, 'errors' | 'values'> & { id: string; touch: () => void }>({ id: '', touch: () => {} });

/** For fields that aren't a plain input. `touch` tells the form that something changed. */
export function useField(name: string) {
  const { id, errors, values, touch } = useContext(FormContext);
  return { id: `${id}-${name}`, error: errors?.[name], value: values?.[name] ?? '', touch };
}

/** All the stored texts, for a list whose items have their own fields. */
export const useValues = () => useContext(FormContext).values ?? {};

interface CmsFormProps {
  action: (state: FormState, form: FormData) => Promise<FormState>;
  values: Record<string, string>;
  /** For what visitors never see, instead of "the site is up to date". */
  savedText?: string;
  saveText?: string;
  /** A small form inside a panel: the save button stays under the fields instead of following the scroll. */
  inline?: boolean;
  /** For content with a draft: save it or publish it, next to a live preview found at this address. */
  preview?: string;
  children: React.ReactNode;
}

/**
 * Every CMS form. It keeps what was typed when saving fails, shows the errors next to their fields,
 * and warns before leaving with unsaved changes. `values` are the texts stored now, by field name:
 * following a link to a form always shows those, never an earlier draft.
 */
export function CmsForm(props: CmsFormProps) {
  return <FormBody key={useRouter().bfcacheId} {...props} />;
}

/** A field with an error, or the button of one that isn't an input. */
const INVALID = '[aria-invalid="true"], [data-invalid="true"]';

function FormBody({ action, values, savedText = t.form.saved, saveText = t.form.save, inline = false, preview: previewPath, children }: CmsFormProps) {
  const id = useId();
  const [state, submit, pending] = useActionState<FormState, FormData>(action, {});
  const [dirty, setDirty] = useState(false);
  const [seen, setSeen] = useState(state);
  const form = useRef<HTMLFormElement>(null);
  const preview = useRef<Window | null>(null);
  const live = useLivePanel();
  const [edits, setEdits] = useState(0);
  const isLive = Boolean(previewPath) && live.isOpen;

  if (seen !== state) {
    setSeen(state);
    setDirty(state.status !== 'saved' && state.status !== 'unchanged');
    if (state.status === 'invalid') live.showForm();
  }

  useEffect(() => {
    if (state.status === 'invalid') {
      const field = form.current?.querySelector<HTMLElement>(INVALID);
      // A closed group would hide the error.
      for (const group of form.current?.querySelectorAll('details') ?? []) if (group.querySelector(INVALID)) group.open = true;
      field?.focus();
    }
    // The tab was opened by the click itself: browsers block one opened later.
    if (state.status && preview.current) {
      if (state.preview) preview.current.location.replace(state.preview);
      else preview.current.close();
      preview.current = null;
    }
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
  const message = dirty && good ? null : state.status && (state.message ?? (state.status === 'saved' ? savedText : t.form[state.status]));
  return (
    <FormContext value={{ id, errors: state.errors, values: state.values ?? values, touch: () => { setDirty(true); setEdits((count) => count + 1); } }}>
      <form ref={form} action={submit} onChange={() => setDirty(true)} noValidate>
        <div className={isLive ? 'xl:grid xl:grid-cols-2 xl:gap-6' : ''}>
          {/* Its fields follow the width it has, not the one of the screen. */}
          <div className={`@container min-w-0 space-y-5 ${isLive ? 'max-xl:hidden' : ''}`}>{children}</div>
          {isLive && (
            <LivePanel
              path={previewPath!} form={form} edits={edits} isWide={live.isWide} pending={pending}
              onOpenTab={() => {
                preview.current = window.open('', '_blank');
              }}
            />
          )}
        </div>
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
          {previewPath ? (
            <div className="grid grid-cols-2 gap-3 sm:flex">
              {/* First, so that the Enter key saves a draft and never publishes. */}
              <button type="submit" name="intent" value="draft" disabled={pending} className={`${BUTTON_SECONDARY} !px-4 max-sm:col-span-2 disabled:opacity-60`}>{t.form.saveDraft}</button>
              <button type="button" aria-pressed={isLive} onClick={live.toggle} className={`${BUTTON_SECONDARY} !px-4`}>
                {!isLive ? t.form.preview : live.isWide ? t.live.hide : t.live.back}
              </button>
              <button type="submit" name="intent" value="publish" disabled={pending} className={`${BUTTON_PRIMARY} !px-5 disabled:opacity-60`}>
                {pending && <Loader2 className="h-4 w-4 animate-spin motion-reduce:hidden" aria-hidden="true" />}
                {t.form.publish}
              </button>
            </div>
          ) : (
            <button type="submit" disabled={pending} className={`${BUTTON_PRIMARY} disabled:opacity-60`}>
              {pending && <Loader2 className="h-4 w-4 animate-spin motion-reduce:hidden" aria-hidden="true" />}
              {pending ? t.form.saving : saveText}
            </button>
          )}
        </div>
      </form>
    </FormContext>
  );
}

export const FIELD_BOX = 'w-full rounded-lg border bg-surface px-3.5 py-2.5 text-base text-ink-strong transition-colors focus:outline-none focus:ring-2 focus:ring-brand/20 focus:border-brand';

export function Field({ name, label, help, type = 'text', rows, lang, suggestions, optional = false }: {
  name: string;
  label: string;
  help?: string;
  type?: 'text' | 'email' | 'tel' | 'url' | 'date' | 'time';
  /** Several lines. */
  rows?: number;
  lang?: 'fr' | 'en';
  /** Offered while typing; anything else is accepted too. */
  suggestions?: string[];
  optional?: boolean;
}) {
  const { id: formId, errors, values } = useContext(FormContext);
  const id = `${formId}-${name}`;
  const error = errors?.[name];
  const props = {
    id, name, lang, defaultValue: values?.[name] ?? '',
    'aria-required': !optional, 'aria-invalid': Boolean(error),
    'aria-describedby': [error && `${id}-error`, help && `${id}-help`].filter(Boolean).join(' ') || undefined,
    className: `${FIELD_BOX} ${error ? 'border-rose-700' : 'border-line-strong'}`,
  };
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-heading">{label}</label>
      {rows ? <textarea rows={rows} {...props} /> : <input type={type} autoComplete="off" list={suggestions && `${id}-list`} {...props} />}
      {suggestions && <datalist id={`${id}-list`}>{suggestions.map((value) => <option key={value} value={value} />)}</datalist>}
      {error && <p id={`${id}-error`} className="mt-1 text-sm font-semibold text-rose-700">{error}</p>}
      {help && <p id={`${id}-help`} className="mt-1 text-xs text-ink-muted">{help}</p>}
    </div>
  );
}

/** A choice in a list. `options` are the labels by stored value. */
export function SelectField({ name, label, options, onValue }: {
  name: string;
  label: string;
  options: Record<string, string>;
  onValue?: (value: string) => void;
}) {
  const { id: formId, errors, values } = useContext(FormContext);
  const id = `${formId}-${name}`;
  const error = errors?.[name];
  const value = values?.[name] ?? '';
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-heading">{label}</label>
      <select
        // Remounted when the answer comes back: React would otherwise reset it to the first value.
        key={value} id={id} name={name} defaultValue={value} onChange={(event) => onValue?.(event.target.value)}
        aria-invalid={Boolean(error)} aria-describedby={error ? `${id}-error` : undefined}
        className={`${FIELD_BOX} min-h-[46px] ${error ? 'border-rose-700' : 'border-line-strong'}`}
      >
        {Object.entries(options).map(([code, text]) => <option key={code} value={code}>{text}</option>)}
      </select>
      {error && <p id={`${id}-error`} className="mt-1 text-sm font-semibold text-rose-700">{error}</p>}
    </div>
  );
}

/** The same text in both languages, side by side. The fields are `<name>Fr` and `<name>En`. */
export function BilingualField({ name, label, ...rest }: Omit<React.ComponentProps<typeof Field>, 'lang'>) {
  return (
    <div className="grid gap-4 @2xl:grid-cols-2">
      <Field {...rest} name={`${name}Fr`} label={`${label} (${t.form.french})`} lang="fr" />
      <Field {...rest} name={`${name}En`} label={`${label} (${t.form.english})`} lang="en" />
    </div>
  );
}

/** The browser empties a file field after sending, so the form keeps the file through `onFile` and its name stays shown. */
export function FileField({ name, label, help, accept, onFile }: { name: string; label: string; help: string; accept: string; onFile: (file: File | null) => void }) {
  const { id: formId, errors } = useContext(FormContext);
  const [chosen, setChosen] = useState('');
  const id = `${formId}-${name}`;
  const error = errors?.[name];
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-heading">{label}</label>
      <input
        id={id} type="file" name={name} accept={accept} aria-invalid={Boolean(error)}
        aria-describedby={[error && `${id}-error`, `${id}-help`].filter(Boolean).join(' ')}
        onChange={(event) => {
          const file = event.target.files?.[0] ?? null;
          setChosen(file?.name ?? '');
          onFile(file);
        }}
        className={`${FIELD_BOX} file:mr-3 file:cursor-pointer file:rounded-md file:border-0 file:bg-accent file:px-3 file:py-1.5 file:text-sm file:font-semibold file:text-brand ${error ? 'border-rose-700' : 'border-line-strong'}`}
      />
      {chosen && <p className="mt-1 break-words text-sm font-semibold text-ink">{t.form.chosenFile} {chosen}</p>}
      {error && <p id={`${id}-error`} className="mt-1 text-sm font-semibold text-rose-700">{error}</p>}
      <p id={`${id}-help`} className="mt-1 text-xs text-ink-muted">{help}</p>
    </div>
  );
}

/** Sent with the form, never shown. */
export function HiddenField({ name }: { name: string }) {
  return <input type="hidden" name={name} value={useField(name).value} />;
}

/** Fields of a form that most people can leave alone: closed until asked for. */
export function FieldGroup({ title, intro, children }: { title: string; intro: string; children: React.ReactNode }) {
  return (
    <details className="group rounded-2xl border border-line bg-surface shadow-xs">
      <summary className="flex min-h-[44px] cursor-pointer list-none items-start justify-between gap-4 rounded-2xl p-5 sm:p-6 [&::-webkit-details-marker]:hidden">
        <span>
          <span className="block text-lg font-bold text-heading">{title}</span>
          <span className="mt-1 block text-sm text-ink-soft">{intro}</span>
        </span>
        <ChevronDown className="mt-1 h-5 w-5 shrink-0 text-ink-muted transition-transform group-open:rotate-180 motion-reduce:transition-none" aria-hidden="true" />
      </summary>
      <div className="space-y-5 px-5 pb-5 sm:px-6 sm:pb-6">{children}</div>
    </details>
  );
}
