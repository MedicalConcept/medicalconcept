'use client';

import { useTranslations } from 'next-intl';
import { useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Expand, Images, X } from 'lucide-react';

export interface ArticlePhoto {
  url: string;
  alt: string;
  caption?: string;
}

/** Article photos: main preview, thumbnails and a full-screen viewer. */
export function ArticleGallery({ photos, isMain = true }: { photos: ArticlePhoto[]; isMain?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState(0);
  // One may have been removed since, in the live preview of the CMS.
  const photo = photos[index] ?? photos[0];
  const t = useTranslations();
  const move = (step: number) => setIndex((i) => (i + step + photos.length) % photos.length);

  const arrows = photos.length > 1 && (
    <>
      <button
        type="button"
        onClick={() => move(-1)}
        aria-label={t('article.previousPhoto')}
        className="absolute left-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-xl bg-slate-900/70 text-white hover:bg-slate-900"
      >
        <ChevronLeft className="h-5 w-5" aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={() => move(1)}
        aria-label={t('article.nextPhoto')}
        className="absolute right-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-xl bg-slate-900/70 text-white hover:bg-slate-900"
      >
        <ChevronRight className="h-5 w-5" aria-hidden="true" />
      </button>
    </>
  );

  return (
    <div id={isMain ? 'galerie-photos' : undefined} className="scroll-mt-28 space-y-4">
      {isMain && <h2 className="flex items-center gap-2 text-xl font-extrabold tracking-tight text-heading sm:text-2xl">
        <Images className="h-5 w-5 shrink-0 text-brand" aria-hidden="true" />
        {t('article.photoGallery')}
      </h2>}
      <div className="relative aspect-video overflow-hidden rounded-2xl border border-line bg-accent">
        <button
          type="button"
          onClick={() => dialog.current?.showModal()}
          aria-label={t('article.enlargePhoto')}
          className="block h-full w-full cursor-zoom-in"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photo.url} alt={photo.alt} className="h-full w-full object-contain" />
          <Expand className="absolute bottom-3 right-3 h-10 w-10 rounded-xl bg-slate-900/70 p-3 text-white" aria-hidden="true" />
        </button>
        {arrows}
      </div>

      {photos.length > 1 && <div className="flex gap-3 overflow-x-auto p-1">
        {photos.map((p, i) => (
          <button
            key={`${i}-${p.url}`}
            type="button"
            onClick={() => setIndex(i)}
            aria-label={`Photo ${i + 1}`}
            aria-current={i === index}
            className={`h-16 w-20 shrink-0 overflow-hidden rounded-xl border-2 sm:h-20 sm:w-24 ${
              i === index ? 'border-brand' : 'border-line hover:border-line-strong'
            }`}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={p.url} alt="" loading="lazy" className="h-full w-full object-cover" />
          </button>
        ))}
      </div>}

      <dialog
        ref={dialog}
        aria-label={t('article.photoGallery')}
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
        onKeyDown={(e) => {
          if (e.key === 'ArrowLeft') move(-1);
          if (e.key === 'ArrowRight') move(1);
        }}
        className="m-auto w-full max-w-4xl bg-transparent p-4 text-white backdrop:bg-slate-950/90"
      >
        <div className="mb-3 flex items-center justify-between">
          <span className="text-sm font-semibold tabular-nums">{index + 1} / {photos.length}</span>
          <button
            type="button"
            onClick={() => dialog.current?.close()}
            aria-label={t('article.close')}
            className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15 hover:bg-white/25"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
        <div className="relative">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photo.url} alt={photo.alt} className="max-h-[75vh] w-full rounded-xl object-contain" />
          {arrows}
        </div>
        {photo.caption && <p className="mt-3 text-center text-sm">{photo.caption}</p>}
      </dialog>
    </div>
  );
}
