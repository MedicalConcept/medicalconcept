'use client';

import { Suspense, useEffect, useState } from 'react';
import { useParams, useSelectedLayoutSegments } from 'next/navigation';
import {
  Activity,
  Apple,
  ArrowRight,
  Building2,
  Calendar,
  ChevronDown,
  Dumbbell,
  Flower2,
  MapPin,
  Menu,
  MessageCircle,
  Phone,
  Smile,
  Stethoscope,
  Trophy,
  X,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Link, getPathname } from '@/i18n/navigation';
import { CmsLink } from '@/components/cms-link';
import { CountryFlag } from '@/components/common/country-flag';
import { localizePath, entityHref } from '@/lib/i18n/paths';
import type { AppLocale } from '@/i18n/routing';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Json = Record<string, any>;

export interface HeaderNavLink {
  id: string;
  labelFr?: string;
  labelEn?: string;
  url?: string;
  type?: string;
  subItems?: { id: string; labelFr?: string; labelEn?: string; url?: string; visible?: boolean; order?: number; openInNewTab?: boolean }[];
  visibleDesktop?: boolean;
  visibleMobile?: boolean;
  order?: number;
  openInNewTab?: boolean;
}

export interface HeaderProfessionItem {
  id: string;
  name: string;
  subtitle: string;
  href: ReturnType<typeof entityHref>;
}

export interface HeaderBrandItem {
  id: string;
  name: string;
  country: string;
  tagline: string;
  logoUrl: string;
  href: ReturnType<typeof entityHref>;
}

interface Props {
  locale: AppLocale;
  header: Json | null;
  contact: Json | null;
  mainLinks: HeaderNavLink[];
  extraLinks: HeaderNavLink[];
  professions: HeaderProfessionItem[];
  brands: HeaderBrandItem[];
}

const PROFESSION_ICONS: Record<string, LucideIcon> = {
  kinesitherapeutes: Activity,
  'medecine-du-sport': Dumbbell,
  cliniques: Building2,
  nutritionnistes: Apple,
  'salles-de-sport': Trophy,
  amincissement: Flower2,
  esthetique: Smile,
};

const pick = (fr: string | null | undefined, en: string | null | undefined, isEn: boolean) =>
  isEn ? en || fr || '' : fr || en || '';

type SwitchHref = string | { pathname: string; params: { slug: string } };

interface ViewProps extends Props {
  /** Current URL path, or null while it is unknown (static shell of [slug] routes). */
  rawPath: string | null;
  switchHref: SwitchHref;
}

/**
 * The URL is unknown while prerendering [slug] routes, so reading it must sit
 * under Suspense or the build fails. The fallback is the full header minus the
 * active-link highlight, so nothing shifts when the real one streams in.
 */
export function HeaderClient(props: Props) {
  return (
    <Suspense fallback={<HeaderView {...props} rawPath={null} switchHref="/" />}>
      <HeaderWithPath {...props} />
    </Suspense>
  );
}

function HeaderWithPath(props: Props) {
  // Built from route segments, not usePathname(): static pages are prerendered
  // under their internal path (/about), so usePathname() would differ from the
  // public URL (/a-propos) and bake wrong links into the HTML.
  const segments = useSelectedLayoutSegments();
  const { slug } = useParams<{ slug?: string }>();
  const route = `/${(slug ? [...segments.slice(0, -1), '[slug]'] : segments).join('/')}`;
  // Detail routes need their slug to build the URL; pages redirect to the locale's own slug.
  const switchHref = slug ? { pathname: route, params: { slug } } : route;
  const rawPath = getPathname({ href: switchHref as never, locale: props.locale });
  return <HeaderView {...props} rawPath={rawPath} switchHref={switchHref} />;
}

function HeaderView({
  locale,
  header: h,
  contact: c,
  mainLinks,
  extraLinks,
  professions,
  brands,
  rawPath,
  switchHref,
}: ViewProps) {
  const isEn = locale === 'en';
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [expanded, setExpanded] = useState<'metiers' | 'marques' | null>(null);

  const path = rawPath === null ? '' : rawPath.replace(/^\/en(?=\/|$)/, '') || '/';

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
    setExpanded(null);
  }, [rawPath]);

  useEffect(() => {
    if (!mobileOpen) return;
    const scrollY = window.scrollY;
    const { body, documentElement: html } = document;
    const prev = {
      bodyOverflow: body.style.overflow,
      bodyPosition: body.style.position,
      bodyTop: body.style.top,
      bodyWidth: body.style.width,
      htmlOverflow: html.style.overflow,
    };
    html.style.overflow = 'hidden';
    body.style.overflow = 'hidden';
    body.style.position = 'fixed';
    body.style.top = `-${scrollY}px`;
    body.style.width = '100%';
    return () => {
      html.style.overflow = prev.htmlOverflow;
      body.style.overflow = prev.bodyOverflow;
      body.style.position = prev.bodyPosition;
      body.style.top = prev.bodyTop;
      body.style.width = prev.bodyWidth;
      window.scrollTo({ top: scrollY });
    };
  }, [mobileOpen]);

  // ---- CMS-driven strings ----
  const hh = h ?? {};
  const cc = c ?? {};
  const topBadge = pick(hh.topBadgeFr, hh.topBadgeEn, isEn);
  const addressShort = hh.addressShort || 'La Soukra, Tunis';
  const addressFull = pick(hh.addressFullFr, hh.addressFullEn, isEn) || addressShort;
  const phoneDisplay = hh.phone || cc.phoneFormatted || cc.phone || '';
  const phoneHref = `tel:${String(phoneDisplay).replace(/\s+/g, '')}`;
  const whatsappNum = String(cc.whatsapp || '').replace(/[^\d]/g, '');
  const whatsappHref = `https://wa.me/${whatsappNum || '21658866619'}`;
  const showroomLabel = pick(hh.showroomCtaFr, hh.showroomCtaEn, isEn) || (isEn ? 'Book a Showroom Visit' : 'Prendre RDV Showroom');
  const showroomUrl = hh.showroomCtaUrl || '/contact';
  const demoLabel = pick(hh.demoCtaFr, hh.demoCtaEn, isEn) || (isEn ? 'Request a demo' : 'Demander une démo');
  const demoUrl = hh.demoCtaUrl || '/contact?type=demo';
  const quoteLabel = pick(hh.quoteCtaFr, hh.quoteCtaEn, isEn) || (isEn ? 'Request a quote' : 'Demander un devis');
  const quoteUrl = hh.quoteCtaUrl || '/contact?type=quote';
  const showLang = hh.showLanguageSwitcher !== false;
  const logoUrl = hh.logoUrl || '';

  // ---- Active states ----
  const isSolutionsActive =
    path.startsWith('/solutions-par-metier') || path.startsWith('/solutions-by-profession') || path.startsWith('/solutions/');
  const isBrandsActive = path.startsWith('/marques') || path.startsWith('/brands');
  const isBlogActive = path.startsWith('/blog') || path.startsWith('/articles');
  const isAboutActive = path === '/a-propos' || path === '/about';
  const isWarrantyActive = path === '/sav-garantie' || path === '/after-sales-warranty' || path === '/warranty';
  const isContactActive = path === '/contact';
  const isHomeActive = path === '/';

  const isUrlActive = (url: string | undefined, type: string | undefined) => {
    if (type === 'dropdown-metiers') return isSolutionsActive;
    if (type === 'dropdown-marques') return isBrandsActive;
    if (!url || url === '/' || url === '/en') return isHomeActive;
    if (url === '/blog') return isBlogActive;
    if (url === '/a-propos') return isAboutActive;
    if (url === '/sav-garantie') return isWarrantyActive;
    if (url === '/contact') return isContactActive;
    const loc = localizePath(url, locale);
    return path === loc || path === url || path.startsWith(`${loc}/`);
  };

  const sortedMain = [...mainLinks].sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  const sortedExtra = [...extraLinks]
    .filter((l) => l.visibleMobile !== false)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  const navClass = (active: boolean) =>
    `inline-flex items-center gap-1 py-2 transition-colors whitespace-nowrap shrink-0 ${
      active ? 'text-[#007DA5] font-semibold' : 'hover:text-[#007DA5]'
    }`;

  const LangSwitch = ({ dark = false }: { dark?: boolean }) =>
    showLang ? (
      <div
        className={`inline-flex items-center rounded-md p-0.5 border ${
          dark ? 'bg-white/10 border-white/15' : 'bg-slate-100 border-slate-200'
        }`}
        role="group"
        aria-label="Language selector"
      >
        {(['fr', 'en'] as const).map((l) => (
          <Link
            key={l}
            href={switchHref as never}
            locale={l}
            hrefLang={l}
            aria-current={locale === l ? 'page' : undefined}
            className={`px-2 py-0.5 rounded text-[11px] font-bold tracking-wide transition-colors ${
              locale === l
                ? 'bg-[#007DA5] text-white shadow-2xs'
                : dark
                  ? 'text-slate-300 hover:text-white'
                  : 'text-slate-600 hover:text-[#102B3B]'
            }`}
          >
            {l.toUpperCase()}
          </Link>
        ))}
      </div>
    ) : null;

  return (
    <>
      {/* Top contact strip */}
      <div className="border-b border-slate-800 bg-[#102B3B] py-1.5 text-xs text-slate-200 sm:py-2">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-2 px-3 sm:px-4 md:px-8">
          <div className="flex min-w-0 items-center gap-3 text-xs sm:gap-4">
            <span className="hidden shrink-0 items-center gap-1.5 text-slate-300 lg:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-[#007DA5]" />
              {topBadge}
            </span>
            <span className="inline-flex min-w-0 items-center gap-1.5 truncate text-slate-200">
              <MapPin className="h-3.5 w-3.5 shrink-0 text-[#38BDF8]" />
              <span className="truncate sm:hidden">{addressShort}</span>
              <span className="hidden truncate sm:inline">{addressFull}</span>
            </span>
          </div>

          <div className="flex shrink-0 items-center gap-2.5 text-xs sm:gap-4">
            {phoneDisplay && (
              <a href={phoneHref} className="inline-flex items-center gap-1.5 whitespace-nowrap py-1 -my-1 font-medium transition-colors hover:text-cyan-300">
                <Phone className="h-3.5 w-3.5 text-[#38BDF8]" />
                <span>{phoneDisplay}</span>
              </a>
            )}
            <span className="hidden text-slate-600 md:inline">|</span>
            <CmsLink
              href={localizePath(showroomUrl, locale)}
              className="hidden items-center gap-1 whitespace-nowrap transition-colors hover:text-white md:inline-flex"
            >
              <Calendar className="h-3.5 w-3.5 text-[#38BDF8]" />
              <span>{showroomLabel}</span>
            </CmsLink>
            {showLang && (
              <>
                <span className="text-slate-600">|</span>
                <LangSwitch dark />
              </>
            )}
          </div>
        </div>
      </div>

      {/* Main sticky nav */}
      <header
        className={`sticky top-0 z-50 border-b bg-white/95 backdrop-blur-md transition-all duration-200 ${
          isScrolled ? 'border-slate-200 py-2 shadow-md sm:py-3' : 'border-slate-100 py-2.5 sm:py-3.5'
        }`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-3 sm:gap-5 sm:px-4 md:px-8 lg:gap-8">
          <Link href="/" className="group flex shrink-0 items-center whitespace-nowrap py-0.5" aria-label="Medical Concept — Home">
            {logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={logoUrl} alt="Medical Concept" className="h-11 w-auto object-contain transition-transform group-hover:scale-105 sm:h-14 lg:h-16" />
            ) : (
              <span className="text-xl font-bold text-[#007DA5]">Medical Concept</span>
            )}
          </Link>

          {/* Desktop nav */}
          <nav className="hidden items-center gap-6 text-sm font-medium text-slate-700 lg:flex">
            {sortedMain
              .filter((l) => l.visibleDesktop !== false)
              .map((link) => {
                const label = pick(link.labelFr, link.labelEn, isEn);
                const href = localizePath(link.url ?? '#', locale);
                const active = isUrlActive(link.url, link.type);

                if (link.type === 'dropdown-metiers') {
                  return (
                    <div key={link.id} className="group relative">
                      <CmsLink href={href} className={navClass(active)}>
                        <span>{label}</span>
                        <ChevronDown className="h-4 w-4 text-slate-400 transition-transform group-hover:rotate-180 group-hover:text-[#007DA5]" />
                      </CmsLink>
                      <div className="invisible absolute left-0 top-full z-50 w-96 rounded-2xl border border-slate-100 bg-white/95 p-3 opacity-0 shadow-2xl backdrop-blur-xl transition duration-200 group-hover:visible group-hover:opacity-100">
                        <div className="mb-2 flex items-center justify-between border-b border-slate-100 px-3 py-2">
                          <CmsLink href={href} className="text-[11px] font-extrabold uppercase tracking-wider text-[#007DA5] hover:underline">
                            {label}
                          </CmsLink>
                          <span className="rounded-full bg-[#007DA5]/10 px-2 py-0.5 text-[10px] font-extrabold text-[#007DA5]">
                            {professions.length} {isEn ? 'Specialties' : 'Spécialités'}
                          </span>
                        </div>
                        <div className="max-h-[65vh] space-y-1 overflow-y-auto">
                          {professions.map((prof) => {
                            const Icon = PROFESSION_ICONS[prof.id] ?? Stethoscope;
                            return (
                              <Link
                                key={prof.id}
                                href={prof.href}
                                className="group/item flex items-center justify-between rounded-xl border border-transparent p-2.5 transition-all duration-150 hover:border-sky-100 hover:bg-sky-50/80"
                              >
                                <div className="flex min-w-0 items-center gap-3">
                                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#007DA5]/10 text-[#007DA5] shadow-xs transition-colors group-hover/item:bg-[#007DA5] group-hover/item:text-white">
                                    <Icon className="h-4 w-4" />
                                  </div>
                                  <div className="min-w-0">
                                    <div className="truncate text-xs font-bold text-slate-800 transition-colors group-hover/item:text-[#007DA5]">
                                      {prof.name}
                                    </div>
                                    {prof.subtitle && (
                                      <div className="truncate text-[11px] text-slate-500 transition-colors group-hover/item:text-slate-600">
                                        {prof.subtitle}
                                      </div>
                                    )}
                                  </div>
                                </div>
                                <ArrowRight className="ml-2 h-3.5 w-3.5 shrink-0 text-slate-300 transition-all group-hover/item:translate-x-1 group-hover/item:text-[#007DA5]" />
                              </Link>
                            );
                          })}
                        </div>
                        <div className="mt-2 border-t border-slate-100 px-2 pt-2">
                          <Link
                            href="/solutions"
                            className="flex items-center justify-between rounded-lg px-2 py-1.5 text-xs font-bold text-[#007DA5] transition-colors hover:bg-sky-50"
                          >
                            <span>{isEn ? 'View all solutions by profession' : 'Voir toutes les solutions par métier'}</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  );
                }

                if (link.type === 'dropdown-marques') {
                  return (
                    <div key={link.id} className="group relative">
                      <CmsLink href={href} className={navClass(active)}>
                        <span>{label}</span>
                        <ChevronDown className="h-4 w-4 text-slate-400 transition-transform group-hover:rotate-180 group-hover:text-[#007DA5]" />
                      </CmsLink>
                      <div className="invisible absolute left-0 top-full z-50 w-[520px] max-w-[90vw] rounded-2xl border border-slate-100 bg-white/95 p-3 opacity-0 shadow-2xl backdrop-blur-xl transition duration-200 group-hover:visible group-hover:opacity-100">
                        <div className="mb-2 flex items-center justify-between border-b border-slate-100 px-3 py-2">
                          <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#007DA5]">
                            {isEn ? 'Exclusive Partners' : 'Partenaires Exclusifs'}
                          </span>
                          <span className="rounded-full bg-[#007DA5]/10 px-2 py-0.5 text-[10px] font-extrabold text-[#007DA5]">
                            {brands.length} {isEn ? 'Global Brands' : 'Marques Mondiales'}
                          </span>
                        </div>
                        <div className="max-h-[65vh] space-y-1.5 overflow-y-auto">
                          {brands.map((brand) => (
                            <Link
                              key={brand.id}
                              href={brand.href}
                              className="group/item flex items-center justify-between gap-3 rounded-xl border border-transparent p-2 transition-all duration-150 hover:border-sky-100 hover:bg-sky-50/80"
                            >
                              <div className="flex min-w-0 flex-1 items-center gap-3">
                                {brand.logoUrl ? (
                                  <div className="flex h-10 w-[140px] shrink-0 items-center justify-center rounded-lg border border-slate-100 bg-white px-2 py-1 shadow-2xs">
                                    {/* eslint-disable-next-line @next/next/no-img-element */}
                                    <img
                                      src={brand.logoUrl}
                                      alt={`Logo ${brand.name}`}
                                      className="h-auto max-h-8 w-auto max-w-full object-contain"
                                    />
                                  </div>
                                ) : (
                                  <div className="flex h-10 w-[140px] shrink-0 items-center justify-center rounded-lg bg-[#007DA5]/10 text-xs font-extrabold text-[#007DA5]">
                                    {brand.name}
                                  </div>
                                )}
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center gap-2">
                                    <span className="truncate text-xs font-bold text-slate-800 transition-colors group-hover/item:text-[#007DA5]">
                                      {brand.name}
                                    </span>
                                    {brand.country && <CountryFlag country={brand.country} />}
                                  </div>
                                  {brand.tagline && (
                                    <div className="truncate text-[11px] text-slate-500 transition-colors group-hover/item:text-slate-600">
                                      {brand.tagline}
                                    </div>
                                  )}
                                </div>
                              </div>
                              <ArrowRight className="ml-1 h-3.5 w-3.5 shrink-0 text-slate-300 transition-all group-hover/item:translate-x-1 group-hover/item:text-[#007DA5]" />
                            </Link>
                          ))}
                        </div>
                        <div className="mt-2 border-t border-slate-100 px-2 pt-2">
                          <Link
                            href="/brands"
                            className="flex items-center justify-between rounded-lg px-2 py-1.5 text-xs font-bold text-[#007DA5] transition-colors hover:bg-sky-50"
                          >
                            <span>{isEn ? 'View all our brands' : 'Voir toutes nos marques'}</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  );
                }

                if (link.type === 'dropdown-custom' && link.subItems?.length) {
                  const subs = [...link.subItems]
                    .filter((s) => s.visible !== false)
                    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
                  return (
                    <div key={link.id} className="group relative">
                      <CmsLink href={href} className={navClass(active)}>
                        <span>{label}</span>
                        <ChevronDown className="h-4 w-4 text-slate-400 transition-transform group-hover:rotate-180 group-hover:text-[#007DA5]" />
                      </CmsLink>
                      <div className="invisible absolute left-0 top-full z-50 w-72 space-y-1 rounded-2xl border border-slate-100 bg-white/95 p-2.5 opacity-0 shadow-2xl backdrop-blur-xl transition duration-200 group-hover:visible group-hover:opacity-100">
                        {subs.map((sub) => {
                          const subLabel = pick(sub.labelFr, sub.labelEn, isEn);
                          const isExt = /^https?:\/\//i.test(sub.url ?? '');
                          const cls = 'flex items-center justify-between rounded-xl px-3 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-sky-50 hover:text-[#007DA5]';
                          return isExt || sub.openInNewTab ? (
                            <a key={sub.id} href={sub.url} target="_blank" rel="noopener noreferrer" className={cls}>
                              <span>{subLabel}</span>
                              <ArrowRight className="h-3.5 w-3.5 text-slate-300" />
                            </a>
                          ) : (
                            <CmsLink key={sub.id} href={localizePath(sub.url ?? '#', locale)} className={cls}>
                              <span>{subLabel}</span>
                              <ArrowRight className="h-3.5 w-3.5 text-slate-300" />
                            </CmsLink>
                          );
                        })}
                      </div>
                    </div>
                  );
                }

                const isExt = /^https?:\/\//i.test(link.url ?? '');
                const openNew = Boolean(link.openInNewTab);
                return isExt || openNew ? (
                  <a key={link.id} href={link.url} target="_blank" rel="noopener noreferrer" className="whitespace-nowrap transition-colors hover:text-[#007DA5] shrink-0">
                    {label}
                  </a>
                ) : (
                  <CmsLink
                    key={link.id}
                    href={href}
                    className={`whitespace-nowrap shrink-0 transition-colors ${
                      active ? 'text-[#007DA5] font-semibold' : 'text-slate-700 hover:text-[#007DA5]'
                    }`}
                  >
                    {label}
                  </CmsLink>
                );
              })}
          </nav>

          {/* CTAs + mobile trigger */}
          <div className="flex shrink-0 items-center gap-2 sm:gap-2.5">
            <CmsLink
              href={localizePath(demoUrl, locale)}
              className="hidden items-center justify-center whitespace-nowrap rounded-lg border border-[#007DA5] px-3 py-2 text-xs font-bold text-[#007DA5] transition-colors hover:bg-sky-50 sm:inline-flex sm:px-4 sm:text-sm"
            >
              {demoLabel}
            </CmsLink>
            <CmsLink
              href={localizePath(quoteUrl, locale)}
              className="inline-flex min-h-[44px] items-center justify-center whitespace-nowrap rounded-lg bg-[#007DA5] px-3.5 py-2 text-xs font-bold text-white shadow-xs transition-colors hover:bg-[#00688a] sm:px-4 sm:text-sm"
            >
              <span className="sm:hidden">{isEn ? 'Quote' : 'Devis'}</span>
              <span className="hidden sm:inline">{quoteLabel}</span>
            </CmsLink>
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-700 transition-colors hover:bg-sky-50/70 hover:text-[#007DA5] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#007DA5] lg:hidden"
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
            >
              {mobileOpen ? <X className="h-6 w-6 text-[#007DA5]" /> : <Menu className="h-6 w-6 text-slate-700" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-5 touch-none overscroll-none sm:p-8 lg:hidden" role="dialog" aria-modal="true">
          <div className="fixed inset-0 touch-none bg-slate-900/45 backdrop-blur-[2px]" onClick={() => setMobileOpen(false)} aria-hidden="true" />
          <aside className="relative z-10 flex max-h-[88vh] w-[92vw] max-w-md flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl">
            <div className="flex shrink-0 items-center justify-between gap-2 border-b border-slate-100 px-4 py-3 sm:px-5">
              <Link href="/" onClick={() => setMobileOpen(false)} className="flex items-center" aria-label="Medical Concept — Home">
                {logoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={logoUrl} alt="Medical Concept" className="h-10 w-auto object-contain" />
                ) : (
                  <span className="font-bold text-[#007DA5]">Medical Concept</span>
                )}
              </Link>
              <div className="flex items-center gap-2">
                {showLang && <LangSwitch />}
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-500 transition-colors hover:bg-sky-50 hover:text-[#007DA5]"
                  aria-label="Close menu"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto overscroll-contain touch-pan-y px-4 py-4 sm:px-5">
              <div className="space-y-2">
                <Link
                  href="/"
                  onClick={() => setMobileOpen(false)}
                  className={`flex min-h-[44px] items-center rounded-xl px-3.5 py-2.5 text-[15px] font-bold transition-colors ${
                    isHomeActive ? 'bg-sky-50 text-[#007DA5]' : 'text-[#102B3B] hover:bg-slate-50'
                  }`}
                >
                  {isEn ? 'Home' : 'Accueil'}
                </Link>

                {/* Metiers accordion */}
                <div className="overflow-hidden rounded-xl border border-slate-200/70 bg-slate-50/50">
                  <div className="flex items-center justify-between">
                    <Link
                      href="/solutions"
                      onClick={() => setMobileOpen(false)}
                      className={`flex min-h-[44px] flex-1 items-center px-3.5 py-2.5 text-[15px] font-bold transition-colors ${
                        isSolutionsActive ? 'text-[#007DA5]' : 'text-[#102B3B] hover:text-[#007DA5]'
                      }`}
                    >
                      {isEn ? 'Solutions by profession' : 'Solutions par métier'}
                    </Link>
                    <button
                      type="button"
                      onClick={() => setExpanded((p) => (p === 'metiers' ? null : 'metiers'))}
                      aria-expanded={expanded === 'metiers'}
                      className="flex min-h-[44px] min-w-[48px] items-center justify-center border-l border-slate-200/70 text-slate-600 transition-colors hover:text-[#007DA5]"
                      aria-label="Toggle solutions submenu"
                    >
                      <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${expanded === 'metiers' ? 'rotate-180 text-[#007DA5]' : ''}`} />
                    </button>
                  </div>
                  {expanded === 'metiers' && (
                    <div className="space-y-1 border-t border-slate-100 bg-white px-2 pb-2.5 pt-1">
                      {professions.map((prof) => {
                        const Icon = PROFESSION_ICONS[prof.id] ?? Stethoscope;
                        return (
                          <Link
                            key={prof.id}
                            href={prof.href}
                            onClick={() => setMobileOpen(false)}
                            className="flex min-h-[44px] items-center gap-3 rounded-xl px-2.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-sky-50 hover:text-[#007DA5]"
                          >
                            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-[#007DA5]/10 text-[#007DA5]">
                              <Icon className="h-4 w-4" />
                            </div>
                            <span className="font-semibold text-slate-800">{prof.name}</span>
                          </Link>
                        );
                      })}
                      <Link
                        href="/solutions"
                        onClick={() => setMobileOpen(false)}
                        className="mt-1 flex min-h-[44px] items-center justify-between rounded-lg bg-sky-50/70 px-3 py-2 text-[13px] font-bold text-[#007DA5] transition-colors hover:bg-sky-50"
                      >
                        <span>{isEn ? 'View all solutions' : 'Voir toutes les solutions'}</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  )}
                </div>

                {/* Marques accordion */}
                <div className="overflow-hidden rounded-xl border border-slate-200/70 bg-slate-50/50">
                  <div className="flex items-center justify-between">
                    <Link
                      href="/brands"
                      onClick={() => setMobileOpen(false)}
                      className={`flex min-h-[44px] flex-1 items-center px-3.5 py-2.5 text-[15px] font-bold transition-colors ${
                        isBrandsActive ? 'text-[#007DA5]' : 'text-[#102B3B] hover:text-[#007DA5]'
                      }}`}
                    >
                      {isEn ? 'Our brands' : 'Nos marques'}
                    </Link>
                    <button
                      type="button"
                      onClick={() => setExpanded((p) => (p === 'marques' ? null : 'marques'))}
                      aria-expanded={expanded === 'marques'}
                      className="flex min-h-[44px] min-w-[48px] items-center justify-center border-l border-slate-200/70 text-slate-600 transition-colors hover:text-[#007DA5]"
                      aria-label="Toggle brands submenu"
                    >
                      <ChevronDown className={`h-4 w-4 transition-transform duration-200 ${expanded === 'marques' ? 'rotate-180 text-[#007DA5]' : ''}`} />
                    </button>
                  </div>
                  {expanded === 'marques' && (
                    <div className="space-y-1.5 border-t border-slate-100 bg-white px-2 pb-2.5 pt-1">
                      {brands.map((brand) => (
                        <Link
                          key={brand.id}
                          href={brand.href}
                          onClick={() => setMobileOpen(false)}
                          className="flex min-h-[44px] items-center justify-between gap-2 rounded-xl px-2.5 py-2 text-sm font-semibold text-slate-700 transition-colors hover:bg-sky-50 hover:text-[#007DA5]"
                        >
                          <div className="flex min-w-0 items-center gap-2.5">
                            {brand.logoUrl ? (
                              <div className="flex h-8 w-[92px] shrink-0 items-center justify-center rounded border border-slate-100 bg-white p-1">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img src={brand.logoUrl} alt={brand.name} className="h-auto max-h-6 w-auto max-w-full object-contain" />
                              </div>
                            ) : (
                              <div className="flex h-6 w-6 shrink-0 items-center justify-center rounded bg-[#007DA5]/10 text-[10px] font-extrabold text-[#007DA5]">
                                {brand.name.substring(0, 2).toUpperCase()}
                              </div>
                            )}
                            <span className="truncate">{brand.name}</span>
                          </div>
                          {brand.country && <CountryFlag country={brand.country} />}
                        </Link>
                      ))}
                      <Link
                        href="/brands"
                        onClick={() => setMobileOpen(false)}
                        className="mt-1 flex min-h-[44px] items-center justify-between rounded-lg bg-sky-50/70 px-3 py-2 text-[13px] font-bold text-[#007DA5] transition-colors hover:bg-sky-50"
                      >
                        <span>{isEn ? 'View all our brands' : 'Voir toutes nos marques'}</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  )}
                </div>

                {/* Direct links */}
                <div className="space-y-1 pt-1">
                  {sortedMain
                    .filter((l) => l.visibleMobile !== false && l.type !== 'dropdown-metiers' && l.type !== 'dropdown-marques')
                    .map((link) => {
                      const label = pick(link.labelFr, link.labelEn, isEn);
                      const active = isUrlActive(link.url, link.type);
                      return (
                        <CmsLink
                          key={link.id}
                          href={localizePath(link.url ?? '#', locale)}
                          onClick={() => setMobileOpen(false)}
                          className={`flex min-h-[44px] items-center rounded-xl px-3.5 py-2.5 text-[15px] font-semibold transition-colors ${
                            active ? 'bg-sky-50 text-[#007DA5]' : 'text-slate-800 hover:bg-slate-50'
                          }`}
                        >
                          {label}
                        </CmsLink>
                      );
                    })}
                  <CmsLink
                    href={localizePath('/sav-garantie', locale)}
                    onClick={() => setMobileOpen(false)}
                    className={`flex min-h-[44px] items-center rounded-xl px-3.5 py-2.5 text-[15px] font-semibold transition-colors ${
                      isWarrantyActive ? 'bg-sky-50 text-[#007DA5]' : 'text-slate-800 hover:bg-slate-50'
                    }`}
                  >
                    {isEn ? 'After-Sales & Warranty' : 'SAV & Garantie'}
                  </CmsLink>
                  {sortedExtra.map((extra) => (
                    <CmsLink
                      key={extra.id}
                      href={localizePath(extra.url ?? '#', locale)}
                      onClick={() => setMobileOpen(false)}
                      className="flex min-h-[44px] items-center rounded-xl px-3.5 py-2.5 text-[15px] font-semibold text-slate-800 transition-colors hover:bg-slate-50"
                    >
                      {pick(extra.labelFr, extra.labelEn, isEn)}
                    </CmsLink>
                  ))}
                </div>

                {/* Mobile CTAs */}
                <div className="flex flex-col gap-2.5 border-t border-slate-100 pt-3">
                  <CmsLink
                    href={localizePath(demoUrl, locale)}
                    onClick={() => setMobileOpen(false)}
                    className="flex min-h-[46px] w-full items-center justify-center rounded-xl border border-[#007DA5] px-4 py-2.5 text-sm font-bold text-[#007DA5] transition-colors hover:bg-sky-50"
                  >
                    {demoLabel}
                  </CmsLink>
                  <CmsLink
                    href={localizePath(quoteUrl, locale)}
                    onClick={() => setMobileOpen(false)}
                    className="flex min-h-[46px] w-full items-center justify-center rounded-xl bg-[#007DA5] px-4 py-2.5 text-sm font-bold text-white shadow-xs transition-colors hover:bg-[#00688a]"
                  >
                    {quoteLabel}
                  </CmsLink>
                  <div className="grid grid-cols-2 gap-2 pt-1">
                    <a
                      href={phoneHref}
                      className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-slate-100 px-3 py-2 text-xs font-bold text-[#102B3B] transition-colors hover:bg-slate-200"
                    >
                      <Phone className="h-3.5 w-3.5 text-[#007DA5]" />
                      <span>{isEn ? 'Call' : 'Appeler'}</span>
                    </a>
                    <a
                      href={whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-xs font-bold text-emerald-700 transition-colors hover:bg-emerald-100"
                    >
                      <MessageCircle className="h-3.5 w-3.5 text-[#25D366]" />
                      <span>WhatsApp</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
