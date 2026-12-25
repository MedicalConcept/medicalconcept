import { getTranslations } from 'next-intl/server';
import type { Locale } from 'next-intl';

/** Translations for async pages and metadata. Components use useTranslations(). */
export const getT = (locale: string) => getTranslations<never>({ locale: locale as Locale });
