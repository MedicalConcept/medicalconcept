import { routing, type AppLocale } from '@/i18n/routing';

/**
 * Pick the localized string for a locale. Falls back to French, then English,
 * then whatever non-empty value exists.
 */
export function pick(
  fr: string | null | undefined,
  en: string | null | undefined,
  locale: AppLocale | string,
): string {
  if (locale === 'en') return en || fr || '';
  return fr || en || '';
}
