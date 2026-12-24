import type { MetadataRoute } from 'next';
import { connection } from 'next/server';
import { routing } from '@/i18n/routing';
import { getPrisma } from '@/lib/db';
import { entityUrl, type EntityKind } from '@/lib/i18n/paths';

/** Pages visitors only reach after sending a form. */
const HIDDEN = new Set(['/thank-you']);

/** Every public page in both languages, read from the database on each request. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  const base = (process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000').replace(/\/+$/, '');
  const prisma = getPrisma();
  const select = { slugFr: true, slugEn: true, updatedAt: true } as const;
  const [brands, professions, articles, pages] = await Promise.all([
    prisma.brand.findMany({ where: { active: true, robotsIndex: true }, orderBy: { order: 'asc' }, select }),
    prisma.profession.findMany({ where: { active: true, robotsIndex: true }, orderBy: { order: 'asc' }, select }),
    prisma.article.findMany({
      where: { status: 'published', deletedAt: null, robotsIndex: true },
      orderBy: { publishedAt: 'desc' },
      select,
    }),
    prisma.page.findMany({ where: { systemKey: null, status: 'published', deletedAt: null, robotsIndex: true }, select }),
  ]);

  const both = (fr: string, en: string, lastModified?: Date): MetadataRoute.Sitemap => {
    const languages = { fr: `${base}${fr}`, en: `${base}${en}` };
    return [languages.fr, languages.en].map((url) => ({ url, lastModified, alternates: { languages } }));
  };
  const entities = (kind: EntityKind, rows: { slugFr: string | null; slugEn: string | null; updatedAt: Date }[]) =>
    rows.flatMap((r) => {
      const [fr, en] = [r.slugFr ?? '', r.slugEn ?? ''];
      return both(entityUrl(kind, fr, en, 'fr'), entityUrl(kind, fr, en, 'en'), r.updatedAt);
    });

  const fixed = Object.entries(routing.pathnames)
    .filter(([key]) => !key.includes('[') && !HIDDEN.has(key))
    .flatMap(([, path]) => {
      const { fr, en } = typeof path === 'string' ? { fr: path, en: path } : path;
      return both(fr === '/' ? '' : fr, en === '/' ? '/en' : `/en${en}`);
    });

  return [
    ...fixed,
    ...entities('brand', brands),
    ...entities('profession', professions),
    ...entities('article', articles),
    ...pages.flatMap((p) => both(`/${p.slugFr || p.slugEn}`, `/en/${p.slugEn || p.slugFr}`, p.updatedAt)),
  ];
}
