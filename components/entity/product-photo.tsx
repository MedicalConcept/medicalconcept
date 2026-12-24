'use client';

import { useState } from 'react';

interface ProductPhotoProps {
  views: { label: string; src: string; srcSet?: string; alt: string }[];
  groupLabel: string;
}

/** Product photo with buttons to switch between two views (e.g. face / body). */
export function ProductPhoto({ views, groupLabel }: ProductPhotoProps) {
  const [active, setActive] = useState(0);
  const view = views[active];
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={view.src}
        srcSet={view.srcSet}
        sizes="(min-width: 768px) 520px, 100vw"
        alt={view.alt}
        className="absolute inset-0 h-full w-full object-cover"
      />
      <div role="group" aria-label={groupLabel} className="absolute bottom-3 left-3 flex gap-1 rounded-lg bg-slate-900/75 p-1">
        {views.map((v, i) => (
          <button
            key={v.label}
            type="button"
            aria-pressed={i === active}
            onClick={() => setActive(i)}
            className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
              i === active ? 'bg-white text-[#102B3B]' : 'text-white hover:bg-white/15'
            }`}
          >
            {v.label}
          </button>
        ))}
      </div>
    </>
  );
}
