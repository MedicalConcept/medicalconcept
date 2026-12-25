import type { MetadataRoute } from 'next';
import { connection } from 'next/server';

export default async function robots(): Promise<MetadataRoute.Robots> {
  await connection();
  const base = (process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000').replace(/\/+$/, '');
  // The private area is not listed: this file is public. Those pages send their own noindex header.
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/api'] },
    sitemap: `${base}/sitemap.xml`,
  };
}
