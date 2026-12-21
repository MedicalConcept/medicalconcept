import fr from '@/locales/fr/validation.json';
import en from '@/locales/en/validation.json';
import type { AppLocale } from '@/i18n/routing';

export type ValidationMessages = typeof fr;
export type ValidationKey = keyof ValidationMessages;

const MESSAGES: Record<AppLocale, ValidationMessages> = { fr, en };

/**
 * Server-side access to the shared `validation` message namespace — the same
 * JSON next-intl exposes to client components via useTranslations('validation').
 */
export function getValidationMessages(locale: AppLocale | string): ValidationMessages {
  return MESSAGES[locale === 'en' ? 'en' : 'fr'];
}

/**
 * ICU-style `{name}` interpolation — mirrors what next-intl does for
 * t('key', { name: value }) on the client.
 */
export function formatValidationMessage(
  template: string,
  params?: Record<string, string | number>
): string {
  if (!params) return template;
  return template.replace(/\{(\w+)\}/g, (match, key: string) =>
    key in params ? String(params[key]) : match
  );
}
