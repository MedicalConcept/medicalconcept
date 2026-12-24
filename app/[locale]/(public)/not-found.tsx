'use client';

import { useLocale } from 'next-intl';
import { Link } from '@/i18n/navigation';

/**
 * Small fallback for content removed in the last minute, before proxy.ts knows.
 * Next.js sends this file with every page, so the full version lives in /missing.
 */
export default function NotFound() {
  const isEn = useLocale() === 'en';
  return (
    <div className="mx-auto max-w-7xl space-y-4 px-4 py-20 md:px-8">
      <h1 className="text-3xl font-extrabold text-[#102B3B]">{isEn ? 'Page not found' : 'Page introuvable'}</h1>
      <Link href="/" className="font-semibold text-[#007DA5] hover:underline">
        {isEn ? 'Back to home' : 'Retour à l’accueil'}
      </Link>
    </div>
  );
}
