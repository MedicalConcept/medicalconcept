'use client';

import { useEffect, useState } from 'react';
import { ArrowUp } from 'lucide-react';

/** "Back to top" button, shown above the WhatsApp shortcut once the page is scrolled. */
export function ScrollTopButton({ label }: { label: string }) {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const update = () => setVisible(window.scrollY > Math.min(window.innerHeight * 0.6, 450));
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, []);

  const scrollToTop = () => {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' });
  };

  return (
    <button
      type="button"
      onClick={scrollToTop}
      aria-label={label}
      title={label}
      className={`fixed bottom-[88px] right-6 z-30 flex h-12 w-12 items-center justify-center rounded-full border border-slate-200 bg-white text-[#102B3B] shadow-lg transition-all duration-200 hover:border-[#007DA5]/40 hover:text-[#007DA5] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#007DA5] ${
        visible ? 'opacity-100' : 'invisible translate-y-4 opacity-0'
      }`}
    >
      <ArrowUp className="h-5 w-5" aria-hidden="true" />
    </button>
  );
}
