'use client';

import { useRef, useState } from 'react';
import { FileText, Loader2, Upload } from 'lucide-react';
import { BUTTON_SECONDARY } from '@/lib/button-styles';
import { DOCUMENT_MAX_MB } from '@/lib/cms/upload-rules';
import t from '@/locales/fr/cms.json';
import { useField } from './form';

const texts = t.articles.blocks.pdf;

/** A PDF sent from the computer as soon as it is chosen. */
export function DocumentField({ name }: { name: string }) {
  const { id, error, value, touch } = useField(name);
  const [url, setUrl] = useState(value);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');
  const file = useRef<HTMLInputElement>(null);
  const shown = problem || error;

  const upload = async (chosen?: File) => {
    if (!chosen) return;
    setProblem('');
    if (chosen.size > DOCUMENT_MAX_MB * 1024 * 1024) {
      setProblem(t.form.errors.fileTooLarge.replace('{max}', String(DOCUMENT_MAX_MB)));
      return;
    }
    setBusy(true);
    const form = new FormData();
    form.set('file', chosen);
    try {
      const answer = (await (await fetch('/api/documents', { method: 'POST', body: form })).json()) as { url?: string; error?: string };
      if (answer.url) {
        setUrl(answer.url);
        touch();
      } else setProblem(answer.error ?? texts.failed);
    } catch {
      setProblem(texts.failed);
    }
    setBusy(false);
  };

  return (
    <div>
      <p id={`${id}-label`} className="mb-1.5 text-sm font-semibold text-heading">{texts.file}</p>
      <input type="hidden" name={name} value={url} />
      <div className="flex flex-wrap items-center gap-4">
        {url && (
          <a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[44px] min-w-0 items-center gap-2 break-all text-sm font-semibold text-brand hover:underline">
            <FileText className="h-4 w-4 shrink-0" aria-hidden="true" />
            {url.split('/').pop()}
          </a>
        )}
        <input
          ref={file} type="file" accept="application/pdf" tabIndex={-1} aria-label={texts.choose} className="sr-only"
          onChange={(event) => {
            upload(event.target.files?.[0]);
            event.target.value = '';
          }}
        />
        <button
          type="button" disabled={busy} data-invalid={Boolean(shown)} onClick={() => file.current?.click()}
          aria-describedby={[`${id}-label`, shown && `${id}-error`, `${id}-help`].filter(Boolean).join(' ')}
          className={`${BUTTON_SECONDARY} !px-4 disabled:opacity-60`}
        >
          {busy ? <Loader2 className="h-4 w-4 animate-spin motion-reduce:hidden" aria-hidden="true" /> : <Upload className="h-4 w-4" aria-hidden="true" />}
          {url ? t.form.photo.change : texts.choose}
        </button>
      </div>
      {shown && <p id={`${id}-error`} role="alert" className="mt-1 text-sm font-semibold text-rose-700">{shown}</p>}
      <p id={`${id}-help`} className="mt-1 text-xs text-ink-muted">{texts.help.replace('{max}', String(DOCUMENT_MAX_MB))}</p>
    </div>
  );
}
