import type { NextConfig } from "next";
import createNextIntlPlugin from 'next-intl/plugin';

const nextConfig: NextConfig = {
  /* config options here */
  // Legacy media URLs (/api/media/file/{variant}/{file}) are served statically
  // from public/media/{variant}/{file} — no DB or route-handler changes needed.
  async rewrites() {
    return [
      {
        source: '/api/media/file/:path*',
        destination: '/media/:path*',
      },
    ];
  },
  // Section addresses of the old site. Article addresses are handled by the
  // [slug] route, which also knows their former slugs.
  async redirects() {
    return [
      ['/actualites', '/blog'],
      ['/actualites/:slug', '/blog/articles/:slug'],
      ['/blog/:slug((?!articles$)[^/]+)', '/blog/articles/:slug'],
      ['/tous-les-articles', '/blog/articles'],
      ['/articles', '/blog/articles'],
      ['/articles/:slug', '/blog/articles/:slug'],
      ['/references', '/temoignages'],
      ['/formations', '/evenements'],
      ['/en/news', '/en/blog'],
      ['/en/news/:slug', '/en/articles/:slug'],
      ['/en/blog/:slug', '/en/articles/:slug'],
      ['/en/all-articles', '/en/articles'],
      ['/en/references', '/en/testimonials'],
      ['/en/trainings', '/en/events'],
      ['/en/events-and-trainings', '/en/events'],
      ['/metiers', '/solutions-par-metier'],
      ['/metiers/:slug', '/solutions-par-metier/:slug'],
      ['/en/professions', '/en/solutions-by-profession'],
      ['/en/professions/:slug', '/en/solutions-by-profession/:slug'],
      ['/sav', '/sav-garantie'],
      ['/support-technique', '/sav-garantie'],
      ['/en/sav', '/en/after-sales-warranty'],
      ['/en/support', '/en/after-sales-warranty'],
      ['/en/why-us', '/en/why-medical-concept'],
      ['/en/legal', '/en/legal-notice'],
      ['/en/privacy', '/en/privacy-policy'],
    ].map(([source, destination]) => ({ source, destination, permanent: true }));
  },
  // The private area is never framed by another site, indexed or kept in a cache.
  async headers() {
    const rules = (source: string, framedBy: "'none'" | "'self'") => ({
      source,
      headers: [
        { key: 'Content-Security-Policy', value: `frame-ancestors ${framedBy}; base-uri 'self'; form-action 'self'; object-src 'none'` },
        { key: 'X-Frame-Options', value: framedBy === "'self'" ? 'SAMEORIGIN' : 'DENY' },
        { key: 'X-Content-Type-Options', value: 'nosniff' },
        { key: 'Referrer-Policy', value: 'same-origin' },
        { key: 'X-Robots-Tag', value: 'noindex, nofollow' },
        { key: 'Cache-Control', value: 'private, no-store' },
      ],
    });
    return [
      ...['/connexion', '/espace', '/espace/:path*'].map((source) => rules(source, "'none'")),
      // The editors show their live preview in a frame. The last rule that matches wins.
      rules('/espace/apercu/:type/:id/direct', "'self'"),
    ];
  },
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

const withNextIntl = createNextIntlPlugin(); // reads ./i18n/request.ts

export default withNextIntl(nextConfig);
