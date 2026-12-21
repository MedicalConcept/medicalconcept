import { getRequestConfig } from 'next-intl/server';
import { hasLocale } from 'next-intl';
import { routing } from './routing';

export default getRequestConfig(async ({ requestLocale }) => {
  const requested = await requestLocale;
  const locale = hasLocale(routing.locales, requested) ? requested : routing.defaultLocale;

  const [common, navigation, forms, validation] = await Promise.all([
    import(`../locales/${locale}/common.json`).then((m) => m.default),
    import(`../locales/${locale}/navigation.json`).then((m) => m.default),
    import(`../locales/${locale}/forms.json`).then((m) => m.default),
    import(`../locales/${locale}/validation.json`).then((m) => m.default),
  ]);

  return {
    locale,
    messages: { common, navigation, forms, validation },
  };
});
