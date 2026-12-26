'use client';

import { startTransition, useEffect, useRef, useState } from 'react';
import type { Drawing, FromPreview, ToPreview } from '@/lib/cms/live';
import t from '@/locales/fr/cms.json';

/** Inside the frame of LivePanel: shows what the server draws from the texts of the form. */
export function LivePreview({ draw }: { draw: (form: FormData) => Promise<Drawing> }) {
  const [view, setView] = useState<React.ReactNode>(null);
  /** The part being written. It may only exist after the next drawing. */
  const wanted = useRef('');

  const show = () => {
    const name = wanted.current;
    if (!name) return;
    const target = name === 'top' ? document.body : document.querySelector(`[data-part="${name}"]`);
    // A block without text yet is there, but hidden.
    if (!target?.getClientRects().length) return;
    wanted.current = '';
    const { top } = target.getBoundingClientRect();
    if (name !== 'top' && top >= 0 && top < innerHeight / 2) return;
    target.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  };

  useEffect(show, [view]);

  useEffect(() => {
    const tell = (message: FromPreview) => window.parent.postMessage(message, location.origin);
    let next: [string, string][] | null = null;
    let busy = false;
    // One drawing at a time, always with the latest texts: the ones typed in between are skipped.
    const run = async () => {
      if (busy) return;
      busy = true;
      while (next) {
        const form = new FormData();
        for (const [name, value] of next) form.append(name, value);
        next = null;
        try {
          const answer = await draw(form);
          if ('view' in answer) startTransition(() => setView(answer.view));
          if (!next) tell('view' in answer ? { kind: 'drawn' } : { kind: 'problem', text: answer.problem });
        } catch {
          if (!next) tell({ kind: 'problem', text: t.live.failed });
        }
      }
      busy = false;
    };
    const onMessage = (event: MessageEvent<ToPreview>) => {
      if (event.origin !== location.origin || event.source !== window.parent) return;
      if (event.data.kind === 'content') {
        next = event.data.entries;
        run();
      } else if (event.data.kind === 'show') {
        wanted.current = event.data.part;
        show();
      }
    };
    window.addEventListener('message', onMessage);
    tell({ kind: 'ready' });
    return () => window.removeEventListener('message', onMessage);
  }, [draw]);

  return (
    <div
      // The links of the page would replace the preview. Only those to its own parts work.
      onClickCapture={(event) => {
        const link = (event.target as HTMLElement).closest('a');
        if (!link || link.getAttribute('href')?.startsWith('#')) return;
        event.preventDefault();
        event.stopPropagation();
      }}
    >
      {view ?? <p lang="fr" className="p-10 text-center text-sm text-ink-muted">{t.live.loading}</p>}
    </div>
  );
}
