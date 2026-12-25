import { getRequestConfig } from 'next-intl/server';
import { hasLocale } from 'next-intl';
import { routing } from './routing';

/** One file per page or area in locales/fr and locales/en. Add new files here. */
export const NAMESPACES = [
  'common',
  'forms',
  'navigation',
  'validation',
  'about',
  'articles',
  'blog',
  'brands',
  'contact',
  'events',
  'legal',
  'privacy',
  'solutions',
  'testimonials',
  'thankYou',
  'warranty',
  'whyUs',
  'notFound',
  'home',
  'footer',
  'article',
  'brand',
  'profession',
] as const;

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale;

  const messages = Object.fromEntries(
    await Promise.all(
      NAMESPACES.map(async (name) => [name, (await import(`../locales/${locale}/${name}.json`)).default] as const),
    ),
  );

  return { locale, messages };
});
