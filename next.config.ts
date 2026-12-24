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
