'use client';

import { useEffect, useRef, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Loader2, Search } from 'lucide-react';
import { listHref } from '@/lib/cms/list';
import t from '@/locales/fr/cms.json';

const DEBOUNCE_MS = 350;
const control = 'min-h-[44px] w-full rounded-lg border border-line-strong bg-surface px-3 text-sm text-ink-strong focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20';

/**
 * Search and choices, applied without a button: shortly after the last key, at once for a choice.
 * They are kept in the address, so a filtered list can be reloaded or shared.
 */
export function Filters({ action, perPage, search, choices }: {
  action: string;
  perPage: number;
  search: { label: string; value: string };
  choices: { name: string; label: string; all: string; value: string; options: Record<string, string> }[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const form = useRef<HTMLFormElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  /** Addresses asked for by this form and not displayed yet. */
  const asked = useRef<string[]>([]);

  const applied = { q: search.value, ...Object.fromEntries(choices.map(({ name, value }) => [name, value])) };
  const current = listHref(action, applied, perPage);

  useEffect(() => {
    const index = asked.current.indexOf(current);
    asked.current = asked.current.slice(index + 1);
    if (index >= 0) return;
    // The list changed from outside, with the Back button or a link: show its filters. Otherwise, never touch what is being typed.
    clearTimeout(timer.current);
    const params = new URL(current, location.origin).searchParams;
    for (const field of form.current?.elements ?? []) {
      if (field instanceof HTMLInputElement || field instanceof HTMLSelectElement) field.value = params.get(field.name) ?? '';
    }
  }, [current]);

  useEffect(() => () => clearTimeout(timer.current), []);

  const apply = () => {
    clearTimeout(timer.current);
    if (!form.current) return;
    const values = Object.fromEntries([...new FormData(form.current)].map(([name, value]) => [name, String(value).trim()]));
    const href = listHref(action, values, perPage);
    if (href === (asked.current.at(-1) ?? current)) return;
    asked.current.push(href);
    startTransition(() => router.replace(href, { scroll: false }));
  };

  const Icon = pending ? Loader2 : Search;
  return (
    <form
      ref={form} role="search" className="mb-5 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center"
      onSubmit={(event) => {
        event.preventDefault();
        apply();
      }}
    >
      <div className="relative flex-1 sm:min-w-56">
        <input
          type="search" name="q" defaultValue={search.value} maxLength={80} autoComplete="off" aria-label={search.label} placeholder={search.label}
          className={`${control} pl-10`}
          onChange={() => {
            clearTimeout(timer.current);
            timer.current = setTimeout(apply, DEBOUNCE_MS);
          }}
        />
        <Icon className={`pointer-events-none absolute left-3 top-[13px] h-[18px] w-[18px] text-ink-muted ${pending ? 'animate-spin motion-reduce:animate-none' : ''}`} aria-hidden="true" />
      </div>
      {choices.map((choice) => (
        <select key={choice.name} name={choice.name} defaultValue={choice.value} aria-label={choice.label} onChange={apply} className={`${control} sm:w-52`}>
          <option value="">{choice.all}</option>
          {Object.entries(choice.options).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
        </select>
      ))}
      {Object.values(applied).some(Boolean) && (
        <Link href={listHref(action, {}, perPage)} className="py-2 text-center text-sm font-semibold text-brand hover:underline">{t.table.reset}</Link>
      )}
    </form>
  );
}
