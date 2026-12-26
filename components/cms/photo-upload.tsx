'use client';

import { useId, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { CircleAlert, CircleCheck, ImagePlus, Loader2 } from 'lucide-react';
import { BUTTON_SECONDARY } from '@/lib/button-styles';
import { PHOTO_MAX_MB, PHOTO_TYPES } from '@/lib/cms/upload-rules';
import t from '@/locales/fr/cms.json';

const texts = t.media.upload;
interface Result { name: string; id?: string; url?: string; error?: string }

export async function sendPhoto(file: File, folder: string): Promise<Result> {
  const { name } = file;
  if (file.size > PHOTO_MAX_MB * 1024 * 1024) return { name, error: t.form.errors.fileTooLarge.replace('{max}', String(PHOTO_MAX_MB)) };
  const form = new FormData();
  form.set('folder', folder);
  form.set('file', file);
  try {
    const answer = await fetch('/api/photos', { method: 'POST', body: form });
    return { name, ...(await answer.json()) };
  } catch {
    return { name, error: texts.failed };
  }
}

/** Photos are sent one after the other: a slow connection or one bad file never loses the rest. */
export function PhotoUpload({ path }: { path: string }) {
  const router = useRouter();
  const id = useId();
  const input = useRef<HTMLInputElement>(null);
  const [folder, setFolder] = useState('general');
  const [over, setOver] = useState(false);
  const [progress, setProgress] = useState<{ index: number; total: number } | null>(null);
  const [results, setResults] = useState<Result[]>([]);

  const upload = async (files: File[]) => {
    if (!files.length || progress) return;
    setResults([]);
    for (const [index, file] of files.entries()) {
      setProgress({ index: index + 1, total: files.length });
      const result = await sendPhoto(file, folder);
      setResults((before) => [...before, result]);
    }
    setProgress(null);
    if (input.current) input.current.value = '';
    router.refresh();
  };

  return (
    <div
      onDragOver={(event) => {
        event.preventDefault();
        setOver(true);
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOver(false);
      }}
      onDrop={(event) => {
        event.preventDefault();
        setOver(false);
        upload([...event.dataTransfer.files]);
      }}
      className={`rounded-xl border-2 border-dashed p-5 transition-colors ${over ? 'border-brand bg-accent' : 'border-line-strong'}`}
    >
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-ink">{texts.drop}</p>
          <p id={`${id}-help`} className="mt-1 text-xs text-ink-muted">{texts.help.replace('{max}', String(PHOTO_MAX_MB))}</p>
        </div>
        <div className="flex shrink-0 flex-col gap-3 sm:flex-row sm:items-end">
          <div>
            <label htmlFor={`${id}-folder`} className="mb-1.5 block text-sm font-semibold text-heading">{t.media.folder}</label>
            <select
              id={`${id}-folder`} value={folder} onChange={(event) => setFolder(event.target.value)}
              className="min-h-[46px] w-full rounded-lg border border-line-strong bg-surface px-3 text-sm text-ink-strong focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20 sm:w-52"
            >
              {Object.entries(t.media.folders).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </div>
          <input
            ref={input} type="file" multiple accept={PHOTO_TYPES} tabIndex={-1} aria-label={texts.choose} className="sr-only"
            onChange={(event) => upload([...(event.target.files ?? [])])}
          />
          <button
            type="button" disabled={Boolean(progress)} onClick={() => input.current?.click()} aria-describedby={`${id}-help`}
            className={`${BUTTON_SECONDARY} whitespace-nowrap !px-4 disabled:opacity-60`}
          >
            {progress ? <Loader2 className="h-4 w-4 animate-spin motion-reduce:hidden" aria-hidden="true" /> : <ImagePlus className="h-4 w-4" aria-hidden="true" />}
            {texts.choose}
          </button>
        </div>
      </div>
      <div role="status">
        {progress && (
          <p className="mt-4 text-sm font-semibold text-ink-soft">
            {texts.sending.replace('{index}', String(progress.index)).replace('{total}', String(progress.total))}
          </p>
        )}
        {results.length > 0 && (
          <ul className="mt-4 max-h-60 space-y-1.5 overflow-y-auto text-sm">
            {results.map(({ name, id: photo, error }, index) => (
              <li key={index} className={`flex items-start gap-2 ${error ? 'text-rose-700' : 'text-ink'}`}>
                {error
                  ? <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  : <CircleCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" aria-hidden="true" />}
                <span className="min-w-0 break-words">
                  <span className="font-semibold">{name}</span> : {error ?? texts.done}
                  {photo && <> · <Link href={`${path}/${photo}`} className="font-semibold text-brand hover:underline">{texts.describe}</Link></>}
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
