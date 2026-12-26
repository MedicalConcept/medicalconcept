'use client';

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from 'react';
import { CircleAlert, ExternalLink, Loader2, Monitor, Smartphone } from 'lucide-react';
import type { FromPreview, ToPreview } from '@/lib/cms/live';
import t from '@/locales/fr/cms.json';

const STORAGE_KEY = 'mc-live-preview';
/** There is room for the form and the preview side by side. Same width as `xl:` in the classes. */
const WIDE = '(min-width: 80rem)';
const DELAY_MS = 350;
/** Widths the page is drawn at, before being reduced to fit the panel. */
const WIDTHS = { computer: 1024, phone: 390 };

const listeners = new Set<() => void>();
const onSaved = (listener: () => void) => {
  listeners.add(listener);
  return () => void listeners.delete(listener);
};
const onWidth = (listener: () => void) => {
  const media = matchMedia(WIDE);
  media.addEventListener('change', listener);
  return () => media.removeEventListener('change', listener);
};

export const useIsWide = () => useSyncExternalStore(onWidth, () => matchMedia(WIDE).matches, () => false);

/** Open beside the form unless someone closed it. On smaller screens it takes the place of the form, only when asked. */
export function useLivePanel() {
  const isWide = useIsWide();
  const isWanted = useSyncExternalStore(onSaved, () => localStorage.getItem(STORAGE_KEY) !== 'off', () => false);
  const [isOver, setOver] = useState(false);
  return {
    isWide,
    isOpen: isWide ? isWanted : isOver,
    toggle: () => {
      if (!isWide) return setOver(!isOver);
      localStorage.setItem(STORAGE_KEY, isWanted ? 'off' : 'on');
      listeners.forEach((listener) => listener());
    },
    /** The form must be visible: one of its fields has an error. */
    showForm: () => setOver(false),
  };
}

const PARTS: [RegExp, string][] = [
  [/^(title|subtitle|badge|meta|mainCategory|newCategory)/, 'top'], [/^(photo|imageAlt)/, 'start'], [/^banner/, 'banner'],
];

/** The part of the page a field belongs to, so the preview can show it. */
function partOf(target: HTMLElement, form: HTMLFormElement) {
  const block = target.closest<HTMLElement>('[data-item^="blocks."]')?.dataset.item?.split('.')[1];
  if (block) return `block-${String(new FormData(form).get('blocks')).split(',').indexOf(block)}`;
  const name = target.getAttribute('name') ?? target.closest('div')?.parentElement?.querySelector('[name]')?.getAttribute('name') ?? '';
  return PARTS.find(([pattern]) => pattern.test(name))?.[1] ?? '';
}

const tool = (isOn: boolean) =>
  `inline-flex h-9 min-w-9 items-center justify-center rounded-md px-2.5 text-sm font-semibold transition-colors ${isOn ? 'bg-[#007DA5] text-white' : 'text-ink-soft hover:bg-soft hover:text-brand'}`;

/**
 * The page as it will look, redrawn while typing. It lives in a frame, so that it has the width of a real screen.
 * It only receives the texts of the form: nothing is saved.
 */
export function LivePanel({ path, form, edits, isWide, pending, onOpenTab }: {
  path: string;
  form: React.RefObject<HTMLFormElement | null>;
  /** Grows with the changes that aren't typed, such as moving a part. */
  edits: number;
  isWide: boolean;
  pending: boolean;
  onOpenTab: () => void;
}) {
  const panel = useRef<HTMLElement>(null);
  const box = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLIFrameElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const part = useRef('');
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [language, setLanguage] = useState<'fr' | 'en'>('fr');
  const [chosen, setDevice] = useState<keyof typeof WIDTHS | null>(null);
  const [state, setState] = useState<{ busy: boolean; problem?: string }>({ busy: true });
  const device = chosen ?? (isWide ? 'computer' : 'phone');

  // The CMS page takes the whole width while this is on screen. Undone when the page is left: Next keeps it, hidden.
  useLayoutEffect(() => {
    const main = panel.current?.closest('main');
    main?.setAttribute('data-live', '');
    if (!matchMedia(WIDE).matches) panel.current?.scrollIntoView({ block: 'start' });
    return () => main?.removeAttribute('data-live');
  }, []);

  useLayoutEffect(() => {
    const observer = new ResizeObserver(([entry]) => setSize({ width: entry.contentRect.width, height: entry.contentRect.height }));
    observer.observe(box.current!);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const fields = form.current!;
    const post = (message: ToPreview) => frame.current?.contentWindow?.postMessage(message, location.origin);
    const send = () => {
      setState({ busy: true });
      post({ kind: 'content', entries: [...new FormData(fields)].filter((entry): entry is [string, string] => typeof entry[1] === 'string') });
    };
    const later = () => {
      clearTimeout(timer.current);
      timer.current = setTimeout(send, DELAY_MS);
    };
    const follow = (event: Event) => {
      const next = partOf(event.target as HTMLElement, fields);
      if (!next || next === part.current) return;
      part.current = next;
      post({ kind: 'show', part: next });
    };
    const onMessage = (event: MessageEvent<FromPreview>) => {
      if (event.origin !== location.origin || !frame.current || event.source !== frame.current.contentWindow) return;
      if (event.data.kind === 'ready') {
        send();
        if (part.current) post({ kind: 'show', part: part.current });
      } else if (event.data.kind === 'drawn') setState({ busy: false });
      else if (event.data.kind === 'problem') setState({ busy: false, problem: event.data.text });
    };
    const onInput = (event: Event) => {
      follow(event);
      later();
    };
    fields.addEventListener('input', onInput);
    fields.addEventListener('focusin', follow);
    window.addEventListener('message', onMessage);
    // For the changes that aren't typed. The first time, the frame isn't ready yet and will ask by itself.
    later();
    return () => {
      clearTimeout(timer.current);
      fields.removeEventListener('input', onInput);
      fields.removeEventListener('focusin', follow);
      window.removeEventListener('message', onMessage);
    };
  }, [form, edits]);

  const width = device === 'phone' ? Math.min(WIDTHS.phone, size.width) : Math.max(WIDTHS.computer, size.width);
  // Not measured yet, or hidden: there is no width to fit.
  const scale = size.width ? Math.min(1, size.width / width) : 1;
  return (
    <section
      ref={panel} aria-label={t.live.title}
      className="flex h-[calc(100dvh-15rem)] min-h-96 min-w-0 scroll-mt-20 flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-xs xl:sticky xl:top-20 xl:h-[calc(100dvh-13.5rem)] xl:self-start"
    >
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-b border-line px-3 py-2">
        <div role="group" aria-label={t.preview.language} className="flex gap-1">
          {(['fr', 'en'] as const).map((code) => (
            <button
              key={code} type="button" lang={code} aria-pressed={language === code} aria-label={code === 'fr' ? t.form.french : t.form.english} className={tool(language === code)}
              onClick={() => {
                if (language === code) return;
                setLanguage(code);
                setState({ busy: true });
              }}
            >
              {code.toUpperCase()}
            </button>
          ))}
        </div>
        <div role="group" aria-label={t.live.device} className="flex gap-1">
          {([['computer', Monitor], ['phone', Smartphone]] as const).map(([name, Icon]) => (
            <button key={name} type="button" aria-pressed={device === name} aria-label={t.live[name]} title={t.live[name]} onClick={() => setDevice(name)} className={tool(device === name)}>
              <Icon className="h-4 w-4" aria-hidden="true" />
            </button>
          ))}
        </div>
        {state.busy && <Loader2 className="h-4 w-4 animate-spin text-ink-muted motion-reduce:animate-none" aria-hidden="true" />}
        <button
          type="submit" name="intent" value="preview" disabled={pending} onClick={onOpenTab} title={t.live.tabHelp}
          className="ml-auto inline-flex min-h-9 items-center gap-2 rounded-md px-2 text-sm font-semibold text-brand hover:underline disabled:opacity-60"
        >
          {t.live.tab}
          <ExternalLink className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
      <div role="status">
        {state.problem && (
          <p className="flex items-start gap-2 border-b border-line px-4 py-2 text-sm font-semibold text-rose-700">
            <CircleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            {state.problem}
          </p>
        )}
      </div>
      <div ref={box} className="relative min-h-0 flex-1 overflow-hidden bg-muted">
        <iframe
          key={language} ref={frame} src={language === 'en' ? `${path}?langue=en` : path} title={t.live.title}
          style={{ width, height: size.height / scale, transform: `scale(${scale})`, left: Math.max(0, (size.width - width * scale) / 2) }}
          className="absolute top-0 origin-top-left bg-surface"
        />
      </div>
    </section>
  );
}
