'use client';

import { useEffect, useRef, useState } from 'react';
import { CircleAlert, Loader2, Play } from 'lucide-react';
import { BUTTON_SECONDARY } from '@/lib/button-styles';
import type { LinkedPost } from '@/lib/instagram';
import t from '@/locales/fr/cms.json';
import { FIELD_BOX, useField } from './form';
import { Picker } from './picker';

const texts = t.articles.blocks.instagram;
type Post = LinkedPost & { date: string };

/** A post of the company's Instagram account: chosen among the recent ones, or by its address. */
export function PostField({ name }: { name: string }) {
  const { id, error, value, touch } = useField(name);
  const [url, setUrl] = useState(value);
  const [open, setOpen] = useState(false);
  const choose = useRef<HTMLButtonElement>(null);
  const close = () => {
    setOpen(false);
    choose.current?.focus();
  };
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-heading">{texts.url}</label>
      <div className="flex flex-col gap-3 @md:flex-row">
        <input
          id={id} name={name} type="text" value={url} autoComplete="off" aria-required="true" aria-invalid={Boolean(error)}
          aria-describedby={[error && `${id}-error`, `${id}-help`].filter(Boolean).join(' ')}
          onChange={(event) => setUrl(event.target.value)}
          className={`${FIELD_BOX} ${error ? 'border-rose-700' : 'border-line-strong'}`}
        />
        <button ref={choose} type="button" aria-haspopup="dialog" onClick={() => setOpen(true)} className={`${BUTTON_SECONDARY} shrink-0 !px-4`}>{texts.choose}</button>
      </div>
      {error && <p id={`${id}-error`} className="mt-1 text-sm font-semibold text-rose-700">{error}</p>}
      <p id={`${id}-help`} className="mt-1 text-xs text-ink-muted">{texts.help}</p>
      {open && (
        <Picker title={texts.choose} onClose={close}>
          <Posts
            onChoose={(next) => {
              setUrl(next);
              touch();
              close();
            }}
          />
        </Picker>
      )}
    </div>
  );
}

function Posts({ onChoose }: { onChoose: (url: string) => void }) {
  const [{ posts, problem }, setFound] = useState<{ posts?: Post[]; problem?: string }>({});
  useEffect(() => {
    let isGone = false;
    fetch('/api/posts')
      .then((answer) => answer.json())
      .then((found: { posts?: Post[]; error?: string }) => !isGone && setFound({ posts: found.posts ?? [], problem: found.error }))
      .catch(() => !isGone && setFound({ posts: [], problem: texts.failed }));
    return () => {
      isGone = true;
    };
  }, []);
  return (
    <div className="min-h-0 flex-1 overflow-y-auto p-5">
      <div role="status">
        {!posts && <p className="flex items-center justify-center gap-2 py-10 text-sm text-ink-muted"><Loader2 className="h-4 w-4 animate-spin motion-reduce:hidden" aria-hidden="true" />{texts.loading}</p>}
        {problem && <p className="flex items-start gap-2 text-sm font-semibold text-rose-700"><CircleAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />{problem}</p>}
      </div>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
        {posts?.map((post) => (
          <li key={post.id}>
            <button type="button" onClick={() => onChoose(post.permalink)} className="group h-full w-full rounded-xl border border-line p-2 text-left transition-colors hover:border-brand focus-visible:border-brand">
              <span className="relative block">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={`/api/instagram/${post.id}`} alt="" loading="lazy" className="aspect-[4/5] w-full rounded-lg bg-muted object-cover" />
                {post.isVideo && <span className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-slate-900/70 text-white"><Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" /><span className="sr-only">{texts.video}</span></span>}
              </span>
              <span className="mt-1.5 block text-xs text-ink-muted">{post.date}</span>
              <span className="line-clamp-2 text-xs font-semibold text-ink group-hover:text-brand">{post.caption}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
