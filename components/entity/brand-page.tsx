import { Link } from '@/i18n/navigation';
import { CmsLink } from '@/components/cms-link';
import { CountryFlag } from '@/components/common/country-flag';
import { getProductsByBrandId } from '@/lib/queries';
import { pick } from '@/lib/i18n/pick';
import { localizePath } from '@/lib/i18n/paths';
import type { AppLocale } from '@/i18n/routing';

type Json = Record<string, any>;
const arr = (v: unknown): Json[] => (Array.isArray(v) ? v : []);
const strArr = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x) => typeof x === 'string') : []);

/** Brand detail page — /{slugFr|slugEn} */
export async function BrandPage({ brand, locale }: { brand: any; locale: AppLocale }) {
  const products = await getProductsByBrandId(brand.id);
  const b = brand as any;

  const country = pick(b.countryFr, b.countryEn, locale);
  const isEn = locale === 'en';

  return (
    <article>
      {/* Hero — light layout matching the legacy brand page */}
      <section className="bg-[#f0f6fa] pb-12 pt-8">
        <div className="mx-auto max-w-7xl px-4 md:px-8">
          <nav className="flex items-center gap-2 text-xs text-slate-500" aria-label="Breadcrumb">
            <Link href="/" className="text-[#007DA5] hover:underline">
              {isEn ? 'Home' : 'Accueil'}
            </Link>
            <span className="text-slate-400">/</span>
            <Link href="/brands" className="hover:text-[#007DA5]">
              {isEn ? 'Exclusive Brands' : 'Marques Exclusives'}
            </Link>
            <span className="text-slate-400">/</span>
            <span className="font-semibold text-[#007DA5]">{b.name}</span>
          </nav>

          <div className="mt-6 grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="space-y-5 lg:col-span-7">
              <div className="flex flex-wrap items-center gap-2">
                <span className="flex items-center gap-1.5 rounded-full border border-emerald-100 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800">
                  <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 text-emerald-600" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                    <path d="m9 12 2 2 4-4" />
                  </svg>
                  {isEn ? 'Official Exclusive Distributor in Tunisia' : 'Distributeur Officiel Exclusif Tunisie'}
                </span>
                {country && (
                  <span className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-700 shadow-sm">
                    <CountryFlag country={country} className="inline-flex h-4 w-4 shrink-0 overflow-hidden rounded-full border border-slate-200" />
                    {isEn ? 'Origin:' : 'Origine :'} {country}
                  </span>
                )}
              </div>

              <h1 className="text-3xl font-extrabold leading-tight tracking-tight text-[#102B3B] sm:text-4xl md:text-5xl">
                {b.name}
              </h1>

              {pick(b.taglineFr, b.taglineEn, locale) && (
                <div className="text-base font-bold text-[#007DA5] sm:text-lg">
                  {pick(b.taglineFr, b.taglineEn, locale)}
                </div>
              )}

              {pick(b.heroSubtitleFr || b.fullDescFr || b.shortDescFr, b.heroSubtitleEn || b.fullDescEn || b.shortDescEn, locale) && (
                <p className="max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
                  {pick(b.heroSubtitleFr || b.fullDescFr || b.shortDescFr, b.heroSubtitleEn || b.fullDescEn || b.shortDescEn, locale)}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <Link
                  href={{ pathname: '/contact', query: { brand: b.contactBrandParam || b.id } }}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#007DA5] px-6 py-3.5 text-sm font-bold text-white shadow-md transition-all hover:bg-[#006a8c]"
                >
                  <span>{isEn ? `Request a ${b.name} Quote` : `Demander un Devis ${b.name}`}</span>
                  <span aria-hidden="true">→</span>
                </Link>
                {b.externalSiteUrl && (
                  <a
                    href={b.externalSiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#007DA5] bg-white px-5 py-3.5 text-sm font-bold text-[#007DA5] transition-colors hover:bg-sky-50"
                  >
                    <span>
                      {pick(b.externalSiteLabelFr, b.externalSiteLabelEn, locale) || (isEn ? 'Official website' : 'Site officiel')}
                    </span>
                    <span aria-hidden="true">↗</span>
                  </a>
                )}
                {b.brochurePdf && (
                  <a
                    href={`/media/documents/${b.brochurePdf}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-5 py-3.5 text-sm font-semibold text-[#102B3B] transition-colors hover:bg-slate-50"
                  >
                    <span>{isEn ? 'PDF Catalog' : 'Catalogue PDF'}</span>
                  </a>
                )}
              </div>
            </div>

            {b.heroImageUrl && (
              <div className="lg:col-span-5">
                <div className="aspect-[4/3] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-md">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={b.heroImageUrl}
                    alt={pick(b.heroImageAltFr, b.heroImageAltEn, locale)}
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Tagline + description */}
      <section className="mx-auto max-w-7xl px-4 py-12 md:px-8">
        {pick(b.taglineFr, b.taglineEn, locale) && (
          <p className="text-xl font-semibold text-[#007DA5]">{pick(b.taglineFr, b.taglineEn, locale)}</p>
        )}
        {pick(b.fullDescFr || b.shortDescFr, b.fullDescEn || b.shortDescEn, locale) && (
          <p className="mt-4 max-w-3xl leading-relaxed text-slate-600">
            {pick(b.fullDescFr || b.shortDescFr, b.fullDescEn || b.shortDescEn, locale)}
          </p>
        )}
      </section>

      {/* Scientific principles + audiences */}
      <section className="mx-auto grid max-w-7xl gap-10 px-4 pb-12 md:grid-cols-2 md:px-8">
        {arr(b.scientificPrinciplesFr).length > 0 && (
          <div>
            <h2 className="text-xl font-bold text-[#102B3B]">
              {locale === 'en' ? 'Scientific Principles' : 'Principes Scientifiques'}
            </h2>
            <ul className="mt-4 space-y-2">
              {(locale === 'en' ? strArr(b.scientificPrinciplesEn) : strArr(b.scientificPrinciplesFr)).map(
                (p: string, i: number) => (
                  <li key={i} className="flex gap-2 text-sm text-slate-600">
                    <span className="text-[#007DA5]">•</span> {p}
                  </li>
                ),
              )}
            </ul>
          </div>
        )}
        {arr(b.targetAudiencesFr).length > 0 && (
          <div>
            <h2 className="text-xl font-bold text-[#102B3B]">
              {locale === 'en' ? 'Target Audiences' : 'Publics Cibles'}
            </h2>
            <ul className="mt-4 space-y-2">
              {(locale === 'en' ? strArr(b.targetAudiencesEn) : strArr(b.targetAudiencesFr)).map(
                (p: string, i: number) => (
                  <li key={i} className="flex gap-2 text-sm text-slate-600">
                    <span className="text-[#007DA5]">•</span> {p}
                  </li>
                ),
              )}
            </ul>
          </div>
        )}
      </section>

      {/* Clinical benefits */}
      {arr(b.clinicalBenefits).length > 0 && (
        <section className="bg-slate-50 py-12">
          <div className="mx-auto max-w-7xl px-4 md:px-8">
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {arr(b.clinicalBenefits).map((cb: Json, i: number) => (
                <div key={i} className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
                  <h3 className="font-semibold text-[#102B3B]">
                    {pick(cb.titleFr, cb.titleEn, locale)}
                  </h3>
                  {pick(cb.descriptionFr, cb.descriptionEn, locale) && (
                    <p className="mt-2 text-sm text-slate-600">
                      {pick(cb.descriptionFr, cb.descriptionEn, locale)}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Feature cards */}
      {arr(b.featureCards).length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pb-12 md:px-8">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {arr(b.featureCards).map((fc: Json, i: number) => (
              <div key={i} className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
                <h3 className="font-semibold text-[#102B3B]">
                  {pick(fc.titleFr, fc.titleEn, locale)}
                </h3>
                {pick(fc.descriptionFr, fc.descriptionEn, locale) && (
                  <p className="mt-2 text-sm text-slate-600">
                    {pick(fc.descriptionFr, fc.descriptionEn, locale)}
                  </p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Tech sheets banner */}
      {b.techSheetsBanner && pick(b.techSheetsBanner.titleFr, b.techSheetsBanner.titleEn, locale) && (
        <section className="mx-auto max-w-7xl px-4 pb-12 md:px-8">
          <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-[#007DA5]/20 bg-sky-50 p-6 sm:flex-row sm:items-center sm:p-8">
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-[#102B3B] sm:text-xl">
                {pick(b.techSheetsBanner.titleFr, b.techSheetsBanner.titleEn, locale)}
              </h2>
              {pick(b.techSheetsBanner.subtitleFr, b.techSheetsBanner.subtitleEn, locale) && (
                <p className="text-sm text-slate-600">
                  {pick(b.techSheetsBanner.subtitleFr, b.techSheetsBanner.subtitleEn, locale)}
                </p>
              )}
            </div>
            {b.techSheetsBanner.url && (
              <a
                href={b.techSheetsBanner.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center justify-center rounded-lg bg-[#007DA5] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#006589]"
              >
                {pick(b.techSheetsBanner.buttonLabelFr, b.techSheetsBanner.buttonLabelEn, locale) ||
                  (isEn ? 'Learn more' : 'En savoir plus')}
              </a>
            )}
          </div>
        </section>
      )}

      {/* Devices */}
      {products.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-12 md:px-8">
          <h2 className="text-2xl font-bold text-[#102B3B]">
            {pick(b.devicesSectionTitleFr, b.devicesSectionTitleEn, locale) ||
              (locale === 'en' ? 'Devices & Equipment' : 'Équipements & Appareils')}
          </h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {products.map((p) => (
              <Link
                key={p.id}
                href={{
                  pathname: '/contact',
                  query: { brand: b.contactBrandParam || b.id, device: p.nameFr },
                }}
                className="group overflow-hidden rounded-xl border border-slate-100 bg-white shadow-sm transition hover:shadow-md"
              >
                {p.image && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={p.image}
                    alt={pick(p.imageAltFr, p.imageAltEn, locale)}
                    className="h-44 w-full object-contain p-4"
                  />
                )}
                <div className="p-4">
                  <h3 className="font-semibold text-[#102B3B] group-hover:text-[#007DA5]">
                    {pick(p.nameFr, p.nameEn, locale)}
                  </h3>
                  {pick(p.taglineFr, p.taglineEn, locale) && (
                    <p className="mt-1 line-clamp-2 text-sm text-slate-500">
                      {pick(p.taglineFr, p.taglineEn, locale)}
                    </p>
                  )}
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Bottom CTA */}
      {b.bottomCta && (
        <section className="bg-[#007DA5] py-12 text-white">
          <div className="mx-auto max-w-4xl px-4 text-center md:px-8">
            <h2 className="text-2xl font-bold">{pick(b.bottomCta.titleFr, b.bottomCta.titleEn, locale)}</h2>
            {pick(b.bottomCta.subtitleFr, b.bottomCta.subtitleEn, locale) && (
              <p className="mt-2 text-white/85">{pick(b.bottomCta.subtitleFr, b.bottomCta.subtitleEn, locale)}</p>
            )}
            <CmsLink
              href={localizePath(b.bottomCta.linkUrl || '/contact', locale)}
              className="mt-6 inline-block rounded-md bg-white px-6 py-3 text-sm font-semibold text-[#007DA5] hover:bg-slate-100"
            >
              {pick(b.bottomCta.buttonTextFr, b.bottomCta.buttonTextEn, locale) ||
                (locale === 'en' ? 'Contact us' : 'Nous contacter')}
            </CmsLink>
          </div>
        </section>
      )}
    </article>
  );
}
