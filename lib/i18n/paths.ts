import type { AppLocale } from '@/i18n/routing';

/**
 * Legacy content stores literal FRENCH paths (e.g. "/marques/inbody").
 * For the EN locale we map the known static FR segments to their EN
 * equivalents (mirrors i18n/routing.ts pathnames). Dynamic suffixes
 * (brand slug, article slug...) are kept as-is.
 */
const FR_TO_EN: Record<string, string> = {
  '/solutions-par-metier': '/solutions-by-profession',
  '/marques': '/brands',
  '/evenements': '/events',
  '/a-propos': '/about',
  '/pourquoi-medical-concept': '/why-medical-concept',
  '/sav-garantie': '/after-sales-warranty',
  '/temoignages': '/testimonials',
  '/references': '/testimonials',
  '/mentions-legales': '/legal-notice',
  '/confidentialite': '/privacy-policy',
  '/merci': '/thank-you',
};

/** English addresses of the profession pages, for French paths stored in the content. */
const PROFESSION_SLUGS_EN: Record<string, string> = {
  'kinesitherapeutes': 'physiotherapists',
  'medecine-du-sport': 'sports-medicine',
  'cliniques': 'clinics',
  'salles-de-sport': 'gyms',
  'nutritionnistes': 'nutritionists',
  'amincissement': 'slimming-centers',
  'esthetique': 'aesthetic-medicine',
};

export function localizePath(path: string, locale: AppLocale | string): string {
  if (locale !== 'en' || !path.startsWith('/')) return path;
  const [pathname, ...rest] = path.split('?');
  const [seg, ...tail] = pathname.split('/').filter(Boolean);
  if (seg === 'solutions-par-metier' && tail.length === 1) tail[0] = PROFESSION_SLUGS_EN[tail[0]] ?? tail[0];
  const suffix = tail.length ? `/${tail.join('/')}` : '';
  const query = rest.length ? `?${rest.join('?')}` : '';

  if (!seg) return path;
  const mapped = FR_TO_EN[`/${seg}`];
  if (mapped) return `${mapped}${suffix}${query}`;
  // Unmapped static segments keep their FR form under /en — acceptable until
  // each route is ported; dynamic routes resolve via slugEn anyway.
  return path;
}

export type EntityKind = 'brand' | 'profession' | 'article';

const ENTITY_PATHNAMES = {
  brand: '/brands/[slug]',
  profession: '/solutions/[slug]',
  article: '/articles/[slug]',
} as const;

function entitySlug(kind: EntityKind, slugFr: string, slugEn: string, locale: AppLocale | string) {
  return locale === 'en' ? slugEn || slugFr : slugFr || slugEn;
}

/**
 * Typed href for next-intl Link/redirect — next-intl localizes the pathname
 * key and prefixes the locale automatically.
 */
export function entityHref(
  kind: EntityKind,
  slugFr: string,
  slugEn: string,
  locale: AppLocale | string,
) {
  return {
    pathname: ENTITY_PATHNAMES[kind],
    params: { slug: entitySlug(kind, slugFr, slugEn, locale) },
  } as const;
}

/**
 * External URL string (locale prefix included) — for metadata canonical /
 * hreflang and plain <a> links. NOT for next-intl Link.
 */
export function entityUrl(
  kind: EntityKind,
  slugFr: string,
  slugEn: string,
  locale: AppLocale | string,
): string {
  const slug = entitySlug(kind, slugFr, slugEn, locale);
  const base =
    kind === 'brand'
      ? locale === 'en' ? '/brands' : '/marques'
      : kind === 'profession'
        ? locale === 'en' ? '/solutions-by-profession' : '/solutions-par-metier'
        : locale === 'en' ? '/articles' : '/blog/articles';
  return `${locale === 'en' ? '/en' : ''}${base}/${slug}`;
}
