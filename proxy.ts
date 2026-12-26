// Next.js 16 renamed middleware.ts to proxy.ts
import createMiddleware from 'next-intl/middleware';
import { NextResponse, type NextRequest } from 'next/server';
import { routing, type AppLocale } from './i18n/routing';
import { SESSION_COOKIE } from './lib/auth/cookie';
import { privateDetour } from './lib/auth/session';
import { entityUrl, type EntityKind } from './lib/i18n/paths';
import { getRouteIndex, type RouteIndex, type RouteTarget } from './lib/route-index';

const intl = createMiddleware(routing);

const templates = Object.entries(routing.pathnames).map(([key, value]) => [
  key,
  ...(typeof value === 'string' ? [value] : Object.values(value)),
]);

/**
 * Fixed pages, in either language. next-intl sends them to the right address.
 */
const STATIC_PATHS = new Set([...templates.flat().filter((path) => !path.includes('['))]);

const SECTIONS: { kind: EntityKind; prefixes: string[] }[] = (
  [['brand', '/brands/[slug]'], ['profession', '/solutions/[slug]'], ['article', '/articles/[slug]']] as const
).map(([kind, key]) => ({
  kind,
  prefixes: templates.find(([k]) => k === key)!.map((path) => path.replace('[slug]', '')),
}));

function targetUrl(target: RouteTarget, locale: AppLocale) {
  if (target.kind !== 'page') return entityUrl(target.kind, target.slugFr, target.slugEn, locale);
  return locale === 'en' ? `/en/${target.slugEn}` : `/${target.slugFr}`;
}

function findTarget(index: RouteIndex, path: string): RouteTarget | undefined {
  const section = SECTIONS.find((s) => s.prefixes.some((p) => path.startsWith(p)));
  const slug = path.slice(path.lastIndexOf('/') + 1).toLowerCase();
  if (section) {
    const single = section.prefixes.some((p) => path.startsWith(p) && !path.slice(p.length).includes('/'));
    return single ? index[section.kind].get(slug) : undefined;
  }
  if (path.lastIndexOf('/') !== 0) return undefined;
  return index.brand.get(slug) ?? index.profession.get(slug) ?? index.article.get(slug) ?? index.page.get(slug);
}

/** Redirect rules may point to a full URL, a localized path or an internal page key. */
function ruleUrl(toPath: string, locale: AppLocale) {
  if (!toPath.startsWith('/') || toPath === '/en' || toPath.startsWith('/en/')) return toPath;
  const localized = (routing.pathnames as Record<string, string | Record<AppLocale, string>>)[toPath];
  const path = !localized ? toPath : typeof localized === 'string' ? localized : localized[locale];
  return locale === 'en' ? `/en${path === '/' ? '' : path}` : path;
}

/**
 * Pages stream, so by the time they look up a slug the "200 OK" is already sent.
 * Unknown and outdated addresses are therefore answered here, before rendering:
 * a permanent redirect when we know the new address, a real 404 otherwise.
 */
export default async function proxy(request: NextRequest) {
  // The private area. First check only: requireUser() in each page and action is what protects it.
  if (/^\/(connexion|espace)(\/|$)/.test(request.nextUrl.pathname)) {
    if (request.method !== 'GET' && request.method !== 'HEAD') return NextResponse.next();
    const detour = await privateDetour(request.nextUrl.pathname, request.cookies.get(SESSION_COOKIE)?.value);
    return detour ? NextResponse.redirect(new URL(detour, request.url)) : NextResponse.next();
  }

  let pathname: string;
  try {
    pathname = decodeURIComponent(request.nextUrl.pathname);
  } catch {
    return notFound(request, 'fr');
  }
  const [, prefix, rest] = pathname.match(/^\/(fr|en)(\/.*)?$/) ?? [];
  const locale: AppLocale = prefix === 'en' ? 'en' : 'fr';
  const path = (prefix ? rest : pathname) || '/';

  if (STATIC_PATHS.has(path)) return intl(request);

  let index;
  try {
    index = await getRouteIndex();
  } catch (error) {
    // Never block the site because this check failed: the page does its own lookup.
    console.error('Route check skipped:', error);
    return intl(request);
  }

  const rule = index.redirects.get(pathname) ?? (locale === 'en' ? index.redirects.get(path) : undefined);
  if (rule) {
    const url = ruleUrl(rule, locale);
    if (url !== pathname) return redirect(request, url);
  }

  // An unknown address may have just been published: look again, at most every two seconds.
  const target = findTarget(index, path) ?? findTarget(await getRouteIndex(2000).catch(() => index), path);
  if (!target) return notFound(request, locale);

  const url = targetUrl(target, locale);
  return url === pathname ? intl(request) : redirect(request, url);
}

function redirect(request: NextRequest, to: string) {
  const url = new URL(to, request.url);
  if (!url.search) url.search = request.nextUrl.search;
  return NextResponse.redirect(url, 308);
}

function notFound(request: NextRequest, locale: AppLocale) {
  const headers = new Headers(request.headers);
  headers.set('X-NEXT-INTL-LOCALE', locale);
  return NextResponse.rewrite(new URL(`/${locale}/missing`, request.url), { request: { headers } });
}

export const config = {
  // Skip the API, Next internals and any file with an extension
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)'],
};
