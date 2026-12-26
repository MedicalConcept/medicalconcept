'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { Play } from 'lucide-react';

/** Our own picture of the video. YouTube is only contacted, and can only set its cookies, after a click. */
export function YoutubeVideo({ id, title }: { id: string; title: string }) {
  const t = useTranslations();
  const [isPlaying, setPlaying] = useState(false);
  return (
    <figure className="space-y-2">
      <div className="relative aspect-video overflow-hidden rounded-2xl border border-line bg-slate-900">
        {isPlaying ? (
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`} title={title || t('article.video')}
            allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"
            className="absolute inset-0 h-full w-full"
          />
        ) : (
          <button type="button" onClick={() => setPlaying(true)} aria-label={`${t('article.playVideo')}${title ? ` : ${title}` : ''}`} className="group absolute inset-0 h-full w-full">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/api/embeds/yt-${id}`} alt="" loading="lazy" className="h-full w-full object-cover" />
            <span className="absolute left-1/2 top-1/2 flex h-16 w-16 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#007DA5] text-white shadow-lg transition-colors group-hover:bg-[#006589]">
              <Play className="ml-1 h-7 w-7 fill-current" aria-hidden="true" />
            </span>
          </button>
        )}
      </div>
      <figcaption className="text-sm text-ink-soft">
        {title && <span className="block font-semibold text-heading">{title}</span>}
        {t('article.videoNotice')}
      </figcaption>
    </figure>
  );
}
