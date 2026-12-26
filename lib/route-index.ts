import { getPrisma } from './db';
import { LEGACY_SLUGS } from './legacy-slugs';
import type { EntityKind } from './i18n/paths';

export interface RouteTarget {
  kind: EntityKind | 'page';
  slugFr: string;
  slugEn: string;
}

export interface RouteIndex {
  brand: Map<string, RouteTarget>;
  profession: Map<string, RouteTarget>;
  article: Map<string, RouteTarget>;
  page: Map<string, RouteTarget>;
  redirects: Map<string, string>;
}

/** New or removed content is picked up within this delay. */
const TTL_MS = 60_000;

let cached: { index: RouteIndex; at: number } | undefined;
let loading: Promise<RouteIndex> | undefined;

async function load(): Promise<RouteIndex> {
  const prisma = getPrisma();
  const slugs = { slugFr: true, slugEn: true } as const;
  const [brands, professions, articles, pages, rules] = await Promise.all([
    prisma.brand.findMany({ where: { active: true }, select: { id: true, ...slugs } }),
    prisma.profession.findMany({ where: { active: true }, select: { id: true, ...slugs } }),
    prisma.article.findMany({ where: { status: 'published', deletedAt: null }, select: { aliases: true, ...slugs } }),
    prisma.page.findMany({ where: { systemKey: null, status: 'published', deletedAt: null }, select: slugs }),
    prisma.redirectRule.findMany({ where: { active: true }, select: { fromPath: true, toPath: true } }),
  ]);

  const build = (kind: RouteTarget['kind'], rows: { slugFr: string | null; slugEn: string | null; extra?: string[] }[]) => {
    const map = new Map<string, RouteTarget>();
    for (const row of rows) {
      const target = { kind, slugFr: row.slugFr || row.slugEn || '', slugEn: row.slugEn || row.slugFr || '' };
      for (const slug of [row.slugFr, row.slugEn, ...(row.extra ?? [])]) {
        if (slug) map.set(slug.toLowerCase(), target);
      }
    }
    // Real slugs win over old aliases.
    for (const [alias, slug] of Object.entries(LEGACY_SLUGS)) {
      const target = map.get(slug);
      if (target && !map.has(alias)) map.set(alias, target);
    }
    return map;
  };

  return {
    brand: build('brand', brands.map((b) => ({ ...b, extra: [b.id] }))),
    profession: build('profession', professions.map((p) => ({ ...p, extra: [p.id] }))),
    article: build('article', articles.map((a) => ({ ...a, extra: a.aliases }))),
    page: build('page', pages),
    redirects: new Map(rules.map((r) => [r.fromPath.replace(/\/+$/, '') || '/', r.toPath])),
  };
}

/** Every address the database knows, kept in memory so the proxy stays fast. */
export async function getRouteIndex(maxAge = TTL_MS): Promise<RouteIndex> {
  if (cached && Date.now() - cached.at < maxAge) return cached.index;
  loading ??= load()
    .then((index) => {
      cached = { index, at: Date.now() };
      return index;
    })
    .finally(() => {
      loading = undefined;
    });
  // If the database is briefly unavailable, keep using the last known list.
  return cached ? loading.catch(() => cached!.index) : loading;
}
