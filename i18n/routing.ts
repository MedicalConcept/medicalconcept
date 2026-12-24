import { defineRouting } from 'next-intl/routing';

export const routing = defineRouting({
  locales: ['fr', 'en'],
  defaultLocale: 'fr',
  // French lives at "/", English under "/en/..." (same as the legacy site)
  localePrefix: 'as-needed',
  localeDetection: false, // don't redirect visitors by browser language, keep URLs stable for SEO

  // Static pages only. These are real route folders in app/[locale]/..., so their
  // URLs are defined here in code (taken from the legacy STATIC_ROUTE_PAIRS).
  // Brands, professions, articles and admin-created pages are dynamic: their slugs
  // come from the database (slugFr / slugEn), not from this list.
  pathnames: {
    '/': '/',
    '/solutions': { fr: '/solutions-par-metier', en: '/solutions-by-profession' },
    '/brands': { fr: '/marques', en: '/brands' },
    '/testimonials': { fr: '/temoignages', en: '/testimonials' },
    '/blog': '/blog',
    '/articles': { fr: '/blog/articles', en: '/articles' },
    '/events': { fr: '/evenements', en: '/events' },
    '/about': { fr: '/a-propos', en: '/about' },
    '/why-us': { fr: '/pourquoi-medical-concept', en: '/why-medical-concept' },
    '/warranty': { fr: '/sav-garantie', en: '/after-sales-warranty' },
    '/contact': '/contact',
    '/legal': { fr: '/mentions-legales', en: '/legal-notice' },
    '/privacy': { fr: '/confidentialite', en: '/privacy-policy' },
    '/thank-you': { fr: '/merci', en: '/thank-you' },
    
    // Entity detail routes — section-nested, slugs come from the DB.
    // Internal file routes live at the KEY path; localized URLs are rewritten
    // by the next-intl middleware (proxy.ts).
    '/brands/[slug]': { fr: '/marques/[slug]', en: '/brands/[slug]' },
    '/solutions/[slug]': { fr: '/solutions-par-metier/[slug]', en: '/solutions-by-profession/[slug]' },
    '/articles/[slug]': { fr: '/blog/articles/[slug]', en: '/articles/[slug]' },

    // flat dynamic route: custom CMS pages + legacy flat entity URLs (301 -> nested)
    '/[slug]': '/[slug]',
  },
});

export type AppLocale = (typeof routing.locales)[number];