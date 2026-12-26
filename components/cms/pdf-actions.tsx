'use client';

import { useId, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Download, Loader2, Printer, X } from 'lucide-react';
import t from '@/locales/fr/cms.json';

const texts = t.brochures;
const never = () => () => {};
/** Phones and tablets show a PDF inside a page badly or not at all: they open it in a tab of its own instead. */
const canEmbed = () => navigator.pdfViewerEnabled !== false && !window.matchMedia('(hover: none) and (pointer: coarse)').matches;
export const useCanEmbed = () => useSyncExternalStore(never, canEmbed, () => true);

const iconButton = 'flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-ink-soft transition-colors hover:bg-soft hover:text-brand';

function printFrame(frame: HTMLIFrameElement, url: string) {
  try {
    frame.contentWindow!.focus();
    frame.contentWindow!.print();
  } catch {
    // This browser's PDF reader doesn't let a page print: it has its own print button.
    window.open(url, '_blank', 'noopener');
  }
}

let hidden: HTMLIFrameElement | null = null;

/** Prints without showing the PDF first. Not offered where the browser can't. */
export function PrintPdf({ url, className, label, children }: { url: string; className: string; label?: string; children: React.ReactNode }) {
  const [busy, setBusy] = useState(false);
  if (!useCanEmbed()) return null;
  const print = () => {
    // The previous one stays until now: removing it sooner would close its print window.
    hidden?.remove();
    const frame = document.createElement('iframe');
    hidden = frame;
    frame.title = texts.print;
    frame.setAttribute('aria-hidden', 'true');
    frame.tabIndex = -1;
    frame.style.cssText = 'position:fixed;right:0;bottom:0;width:1px;height:1px;border:0;visibility:hidden';
    frame.onload = () => {
      setBusy(false);
      printFrame(frame, url);
    };
    frame.src = url;
    setBusy(true);
    document.body.append(frame);
  };
  return (
    <button type="button" disabled={busy} onClick={print} aria-label={label} aria-busy={busy} className={`${className} disabled:opacity-60`}>
      {children}
    </button>
  );
}

/** Shows the PDF in a window over the page. `children` is what the button says. */
export function PreviewPdf({ url, name, className, children }: { url: string; name: string; className: string; children: React.ReactNode }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const [open, setOpen] = useState(false);
  const [ready, setReady] = useState(false);
  const id = useId();
  const embed = useCanEmbed();

  // Next keeps the page just left: without this, coming back would show the window again.
  useLayoutEffect(() => {
    const element = dialog.current;
    return () => element?.close();
  }, []);

  if (!embed) return <a href={url} target="_blank" rel="noopener" className={className}>{children}</a>;
  return (
    <>
      <button
        type="button" aria-haspopup="dialog" className={className}
        onClick={() => {
          setReady(false);
          setOpen(true);
          dialog.current?.showModal();
        }}
      >
        {children}
      </button>
      <dialog
        ref={dialog} aria-labelledby={`${id}-title`} onClose={() => setOpen(false)}
        className="m-auto h-[calc(100dvh-2rem)] max-h-none w-[64rem] max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-line bg-surface p-0 text-left text-ink shadow-2xl backdrop:bg-black/50"
      >
        <div className="flex h-full flex-col">
          <div className="flex items-center gap-1 border-b border-line py-2 pl-5 pr-2">
            <h2 id={`${id}-title`} className="mr-auto min-w-0 truncate text-lg font-bold text-heading">{name}</h2>
            <a href={url} download title={texts.download} aria-label={texts.download} className={iconButton}><Download className="h-[18px] w-[18px]" aria-hidden="true" /></a>
            <button
              type="button" disabled={!ready} title={texts.print} aria-label={texts.print} className={`${iconButton} disabled:opacity-40`}
              onClick={() => frame.current && printFrame(frame.current, url)}
            >
              <Printer className="h-[18px] w-[18px]" aria-hidden="true" />
            </button>
            <button type="button" title={texts.close} aria-label={texts.close} onClick={() => dialog.current?.close()} className={iconButton}>
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
          <div className="relative flex-1 bg-muted">
            {!ready && (
              <p role="status" className="absolute inset-0 flex items-center justify-center gap-2 text-sm text-ink-muted">
                <Loader2 className="h-4 w-4 animate-spin motion-reduce:hidden" aria-hidden="true" />
                {texts.loading}
              </p>
            )}
            {open && <iframe ref={frame} src={url} title={name} onLoad={() => setReady(true)} className="relative h-full w-full border-0" />}
          </div>
        </div>
      </dialog>
    </>
  );
}
