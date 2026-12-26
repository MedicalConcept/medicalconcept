'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import { CircleAlert, ImageOff, ImagePlus, Loader2 } from 'lucide-react';
import { BUTTON_SECONDARY } from '@/lib/button-styles';
import { PHOTO_TYPES } from '@/lib/cms/upload-rules';
import t from '@/locales/fr/cms.json';
import { useField } from './form';
import { sendPhoto } from './photo-upload';
import { Picker } from './picker';

const texts = t.form.photo;
interface Photo { id: string; url: string; thumb: string; name: string }

/** A photo of the library, chosen in a window where new ones can also be added. */
export function PhotoField({ name, label, help, required = false }: { name: string; label: string; help?: string; required?: boolean }) {
  const { id, error, value, touch } = useField(name);
  const [url, setUrl] = useState(value);
  const [open, setOpen] = useState(false);
  const choose = useRef<HTMLButtonElement>(null);
  const change = (next: string) => {
    setUrl(next);
    touch();
  };
  const close = () => {
    setOpen(false);
    choose.current?.focus();
  };
  return (
    <div>
      <p id={`${id}-label`} className="mb-1.5 text-sm font-semibold text-heading">{label}</p>
      <input type="hidden" name={name} value={url} />
      <div className="flex flex-wrap items-center gap-4">
        <div className={`flex h-28 w-44 shrink-0 items-center justify-center overflow-hidden rounded-lg border bg-muted ${error ? 'border-rose-700' : 'border-line'}`}>
          {url
            // eslint-disable-next-line @next/next/no-img-element
            ? <img src={url} alt="" loading="lazy" className="h-full w-full object-contain" />
            : <span className="flex flex-col items-center gap-1 text-xs text-ink-muted"><ImageOff className="h-5 w-5" aria-hidden="true" />{texts.none}</span>}
        </div>
        <div className="flex flex-wrap gap-3">
          <button
            ref={choose} type="button" aria-haspopup="dialog" onClick={() => setOpen(true)}
            data-invalid={Boolean(error)} aria-describedby={[`${id}-label`, error && `${id}-error`].filter(Boolean).join(' ')}
            className={`${BUTTON_SECONDARY} !px-4`}
          >
            {url ? texts.change : texts.choose}
          </button>
          {url && !required && (
            <button type="button" onClick={() => change('')} className="min-h-[44px] px-2 text-sm font-semibold text-ink-soft hover:text-brand hover:underline">{texts.remove}</button>
          )}
        </div>
      </div>
      {error && <p id={`${id}-error`} className="mt-1 text-sm font-semibold text-rose-700">{error}</p>}
      {help && <p className="mt-1 text-xs text-ink-muted">{help}</p>}
      {open && (
        <Picker title={texts.title} onClose={close}>
          <Photos
            onChoose={(next) => {
              change(next);
              close();
            }}
          />
        </Picker>
      )}
    </div>
  );
}

function Photos({ onChoose }: { onChoose: (url: string) => void }) {
  const search = useRef<HTMLInputElement>(null);
  const file = useRef<HTMLInputElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  /** Only the answer to the last search counts, whatever order they arrive in. */
  const last = useRef(0);
  const query = useRef('');
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [next, setNext] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [problem, setProblem] = useState('');

  const load = async (page: number) => {
    const turn = ++last.current;
    setLoading(true);
    setProblem('');
    try {
      const answer = await fetch(`/api/photos?${new URLSearchParams({ q: query.current, page: String(page) })}`);
      const found = (await answer.json()) as { photos?: Photo[]; more?: boolean; error?: string };
      if (turn !== last.current) return;
      setPhotos((before) => [...(page > 1 ? before : []), ...(found.photos ?? [])]);
      setNext(found.more ? page + 1 : null);
      setProblem(found.error ?? '');
    } catch {
      if (turn === last.current) setProblem(texts.failed);
    }
    if (turn === last.current) setLoading(false);
  };

  useLayoutEffect(() => {
    timer.current = setTimeout(() => {
      search.current?.focus();
      load(1);
    });
    return () => clearTimeout(timer.current);
  }, []);

  const upload = async (chosen?: File) => {
    if (!chosen) return;
    setLoading(true);
    setProblem('');
    const { url, error } = await sendPhoto(chosen, 'news');
    if (url) onChoose(url);
    else {
      setProblem(error ?? texts.failed);
      setLoading(false);
    }
  };

  return (
    <>
      <div className="flex flex-col gap-3 px-5 py-4 sm:flex-row">
        <input
          ref={search} type="search" autoComplete="off" maxLength={80} aria-label={texts.search} placeholder={texts.search}
          onChange={(event) => {
            query.current = event.target.value;
            clearTimeout(timer.current);
            timer.current = setTimeout(() => load(1), 350);
          }}
          className="min-h-[46px] flex-1 rounded-lg border border-line-strong bg-surface px-3 text-sm text-ink-strong focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
        />
        <input ref={file} type="file" accept={PHOTO_TYPES} tabIndex={-1} aria-label={texts.upload} className="sr-only" onChange={(event) => upload(event.target.files?.[0])} />
        <button type="button" onClick={() => file.current?.click()} disabled={loading} className={`${BUTTON_SECONDARY} !px-4 disabled:opacity-60`}>
          {loading ? <Loader2 className="h-4 w-4 animate-spin motion-reduce:hidden" aria-hidden="true" /> : <ImagePlus className="h-4 w-4" aria-hidden="true" />}
          {texts.upload}
        </button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-5 pb-5">
        <div role="status">
          {problem
            ? <p className="mb-4 flex items-start gap-2 text-sm font-semibold text-rose-700"><CircleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />{problem}</p>
            : !loading && !photos.length && <p className="py-10 text-center text-sm text-ink-muted">{texts.empty}</p>}
        </div>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
          {photos.map((photo) => (
            <li key={photo.id}>
              <button type="button" onClick={() => onChoose(photo.url)} className="group w-full rounded-xl border border-line p-2 text-left transition-colors hover:border-brand focus-visible:border-brand">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={photo.thumb} alt="" loading="lazy" className="aspect-[4/3] w-full rounded-lg bg-muted object-contain" />
                <span className="mt-1.5 block truncate text-xs font-semibold text-ink group-hover:text-brand">{photo.name}</span>
              </button>
            </li>
          ))}
        </ul>
        {next && (
          <div className="mt-5 text-center">
            <button type="button" onClick={() => load(next)} disabled={loading} className={`${BUTTON_SECONDARY} !px-4 disabled:opacity-60`}>{texts.more}</button>
          </div>
        )}
      </div>
    </>
  );
}
