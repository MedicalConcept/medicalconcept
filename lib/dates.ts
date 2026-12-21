import { cacheLife } from 'next/cache';

/** Current year, cached — safe under Cache Components prerendering. */
export async function copyrightYear(): Promise<number> {
  'use cache';
  cacheLife('max');
  return new Date().getFullYear();
}
