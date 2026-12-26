'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import { CircleAlert, FileText, Loader2 } from 'lucide-react';
import t from '@/locales/fr/cms.json';

/** What the panel shows: the stored PDF, one just chosen on this computer, or why that one can't be shown. */
export type ShownPdf = { url: string; isNew: boolean } | { problem: string } | null;

const texts = t.brochures;

/** Reads a chosen file without sending it. Always as a PDF: a web page renamed ".pdf" must not run here. */
export async function readPdf(file: File): Promise<ShownPdf> {
  if (!(await file.slice(0, 1024).text()).includes('%PDF-')) return { problem: t.form.errors.notPdf };
  return { url: URL.createObjectURL(new Blob([file], { type: 'application/pdf' })), isNew: true };
}

/** The PDF beside its form, like the live preview of articles. */
export function PdfPanel({ pdf }: { pdf: ShownPdf }) {
  const panel = useRef<HTMLElement>(null);
  const url = pdf && 'url' in pdf ? pdf.url : '';
  const [loaded, setLoaded] = useState('');

  // As in LivePanel: the CMS page takes the whole width meanwhile.
  useLayoutEffect(() => {
    const main = panel.current?.closest('main');
    main?.setAttribute('data-live', '');
    return () => main?.removeAttribute('data-live');
  }, []);

  const message = 'flex h-full flex-col items-center justify-center gap-3 p-8 text-center text-sm';
  return (
    <section
      ref={panel} aria-label={texts.panel}
      className="sticky top-20 flex h-[calc(100dvh-7rem)] min-h-96 min-w-0 flex-col self-start overflow-hidden rounded-2xl border border-line bg-surface shadow-xs"
    >
      <div role="status" className="flex min-h-13 items-center gap-3 border-b border-line px-4 py-2 text-sm font-semibold text-heading">
        {!url ? texts.panel : pdf && 'isNew' in pdf && pdf.isNew ? texts.panelNew : texts.panelCurrent}
        {url && loaded !== url && <Loader2 className="h-4 w-4 animate-spin text-ink-muted motion-reduce:animate-none" aria-hidden="true" />}
      </div>
      <div className="min-h-0 flex-1 bg-muted">
        {url ? (
          // A new frame each time: changing its address would add a step to the Back button.
          <iframe key={url} src={`${url}#navpanes=0&view=FitH`} title={texts.panel} onLoad={() => setLoaded(url)} className="h-full w-full border-0" />
        ) : pdf && 'problem' in pdf ? (
          <p className={`${message} font-semibold text-rose-700`}><CircleAlert className="h-8 w-8" aria-hidden="true" />{pdf.problem}</p>
        ) : (
          <p className={`${message} text-ink-muted`}><FileText className="h-8 w-8" aria-hidden="true" />{texts.panelEmpty}</p>
        )}
      </div>
    </section>
  );
}
