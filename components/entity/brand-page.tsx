import { CheckCircle2, ExternalLink, ShieldCheck } from 'lucide-react';
import type { ReactNode } from 'react';
import { CmsLink } from '@/components/cms-link';
import { CtaBanner } from '@/components/common/cta-banner';
import { PageHero } from '@/components/common/page-hero';
import { ProductDetails } from '@/components/entity/product-details';
import { ProductPhoto } from '@/components/entity/product-photo';
import type { Brand, Product } from '@/generated/prisma/client';
import { getContact, getMediaVariants, getProductsByBrandId } from '@/lib/queries';
import { pick } from '@/lib/i18n/pick';
import { localizePath } from '@/lib/i18n/paths';
import { mediaSrcSet } from '@/lib/media';
import type { AppLocale } from '@/i18n/routing';

type Json = Record<string, string | undefined>;
const arr = <T = Json,>(v: unknown): T[] => (Array.isArray(v) ? (v as T[]) : []);

const H2 = 'text-balance text-2xl font-extrabold tracking-tight text-[#102B3B] sm:text-3xl';
const PRIMARY =
  'inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#007DA5] px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#006687]';
const OUTLINE =
  'inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg border border-[#007DA5] bg-white px-5 py-3 text-sm font-semibold text-[#007DA5] transition-colors hover:bg-sky-50';

function OutsideLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={OUTLINE}>
      {children}
      <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
    </a>
  );
}

/**
 * Brand detail page. Products shown here are the brand's published products
 * flagged `showInCustomLayout`; every other section is skipped when empty.
 */
export async function BrandPage({ brand: b, locale }: { brand: Brand; locale: AppLocale }) {
  const isEn = locale === 'en';
  const tt = (fr: string, en: string) => (isEn ? en : fr);
  const list = (fr: string[], en: string[]) => (isEn && en.length ? en : fr);
  const [allProducts, contact, variants] = await Promise.all([getProductsByBrandId(b.id), getContact(), getMediaVariants()]);
  const products = allProducts.filter((p) => p.showInCustomLayout);

  // The contact form lists brands by name, and adds a product it doesn't list.
  // Brochures are sent by the team on request, never downloaded from the site.
  const brochureUrl = (name: string) => localizePath(`/contact?device=${encodeURIComponent(name)}&type=brochure`, locale);
  const demoUrl = `/contact?device=${encodeURIComponent(b.name)}&type=demo`;
  const heroRatio = /^[\d.]+ \/ [\d.]+$/.test(b.heroImageAspectClass) ? b.heroImageAspectClass : '4 / 3';
  const heroImage = b.heroImageUrl || b.coverImageUrl;
  const features = arr(b.featureCards).length ? arr(b.featureCards) : arr(b.clinicalBenefits);
  const siteLabel = pick(b.externalSiteLabelFr, b.externalSiteLabelEn, locale) || tt('Site officiel', 'Official website');
  const sheets = b.techSheetsBanner as Json | null;
  const comparison = b.comparisonSection as (Json & { rows?: Json[] }) | null;
  const rows = arr(comparison?.rows);
  const cta = b.bottomCta as Json | null;
  // One product per row, unless the brand has a range to compare.
  const wide = b.devicesLayout === 'horizontal-list';

  const photo = (p: Product) => {
    const name = pick(p.nameFr, p.nameEn, locale);
    if (p.hasPhotoToggle && p.altImage) {
      return (
        <ProductPhoto
          groupLabel={tt(`Applications : ${name}`, `Applications: ${name}`)}
          views={[
            { label: tt('Visage', 'Face'), src: p.image, srcSet: mediaSrcSet(p.image, variants), alt: `${name} (${tt('visage', 'face')})` },
            { label: tt('Corps', 'Body'), src: p.altImage, srcSet: mediaSrcSet(p.altImage, variants), alt: `${name} (${tt('corps', 'body')})` },
          ]}
        />
      );
    }
    if (!p.image) return null;
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={p.image}
        srcSet={mediaSrcSet(p.image, variants)}
        sizes="(min-width: 768px) 560px, 100vw"
        alt={pick(p.imageAltFr, p.imageAltEn, locale) || name}
        loading="lazy"
        className={`absolute inset-0 h-full w-full transition-transform duration-300 group-hover:scale-105 ${
          p.imageFit === 'cover' ? 'object-cover' : 'object-contain p-5 sm:p-6'
        }`}
      />
    );
  };

  // Rows flagged `detailsOnly` appear in the details window, not on the card.
  const specs = (p: Product, all = false) => (
    <dl className="divide-y divide-slate-100 border-t border-slate-100 text-sm">
      {arr<Json & { detailsOnly?: boolean }>(p.specs).filter((s) => all || !s.detailsOnly).map((s) => (
        <div key={s.labelFr} className="grid grid-cols-12 gap-3 py-2.5">
          <dt className="col-span-5 text-slate-600 sm:col-span-4">{pick(s.labelFr, s.labelEn, locale)}</dt>
          <dd className="col-span-7 font-medium text-[#102B3B] sm:col-span-8">{pick(s.valueFr, s.valueEn, locale)}</dd>
        </div>
      ))}
    </dl>
  );

  const details = (p: Product) => {
    const features = list(p.keyFeaturesFr, p.keyFeaturesEn);
    const indications = list(p.clinicalIndicationsFr, p.clinicalIndicationsEn);
    const subtitle = pick(p.subtitleFr, p.subtitleEn, locale);
    const description = pick(p.descriptionFr, p.descriptionEn, locale);
    const name = pick(p.nameFr, p.nameEn, locale);
    if (!subtitle && !description && !features.length && !indications.length && !arr(p.specs).length) return null;
    const heading = 'mb-2.5 text-xs font-bold uppercase tracking-wider text-[#102B3B]';
    return (
      <ProductDetails
        name={name}
        sheetLabel={tt('Fiche technique', 'Technical sheet')}
        category={pick(p.categoryFr, p.categoryEn, locale)}
        buttonLabel={tt('Plus de détails', 'More details')}
        closeLabel={tt('Fermer', 'Close')}
        actions={
          <>
            <CmsLink href={localizePath(`/contact?device=${encodeURIComponent(name)}`, locale)} className={PRIMARY}>
              {tt('Nous contacter', 'Contact us')}
              <span className="sr-only"> : {name}</span>
            </CmsLink>
            <CmsLink href={brochureUrl(name)} className={OUTLINE}>
              {tt('Demander la brochure', 'Request the brochure')}
              <span className="sr-only"> : {name}</span>
            </CmsLink>
            {b.externalSiteUrl && <OutsideLink href={b.externalSiteUrl}>{siteLabel}</OutsideLink>}
          </>
        }
      >
        <div className="space-y-6 p-6 text-sm text-slate-700">
          <div className="relative h-56 overflow-hidden rounded-xl border border-slate-100 bg-white sm:h-72">{photo(p)}</div>
          <div className="space-y-1.5">
            {subtitle && <p className="font-semibold text-[#102B3B]">{subtitle}</p>}
            {description && <p className="leading-relaxed">{description}</p>}
          </div>
          {features.length > 0 && (
            <div>
              <h4 className={heading}>{tt('Points forts', 'Key features')}</h4>
              <ul className="space-y-2">
                {features.map((f) => (
                  <li key={f} className="flex gap-2.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#007DA5]" aria-hidden="true" />
                    {f}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {arr(p.specs).length > 0 && (
            <div>
              <h4 className={heading}>{tt('Caractéristiques techniques', 'Technical specifications')}</h4>
              {specs(p, true)}
            </div>
          )}
          {indications.length > 0 && (
            <div>
              <h4 className={heading}>{tt('Indications', 'Indications')}</h4>
              <ul className="flex flex-wrap gap-2">
                {indications.map((i) => (
                  <li key={i} className="rounded-md border border-sky-100 bg-sky-50 px-3 py-1 text-xs font-medium text-sky-900">{i}</li>
                ))}
              </ul>
            </div>
          )}
          <p className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs">
            <ShieldCheck className="h-5 w-5 shrink-0 text-emerald-600" aria-hidden="true" />
            {tt('Garantie 2 ans · SAV en Tunisie · Formation sur site', '2-year warranty · After-sales support in Tunisia · On-site training')}
          </p>
        </div>
      </ProductDetails>
    );
  };

  return (
    <article>
      <PageHero
        badge={pick(b.heroBadgeFr, b.heroBadgeEn, locale)}
        title={pick(b.heroTitleFr, b.heroTitleEn, locale) || b.name}
        subtitle={pick(b.heroSubtitleFr || b.fullDescFr || b.shortDescFr, b.heroSubtitleEn || b.fullDescEn || b.shortDescEn, locale)}
        evenSplit={b.heroLayout === 'split-6'}
        crumbs={[
          { label: tt('Accueil', 'Home'), href: '/' },
          { label: tt('Nos marques', 'Our brands'), href: '/brands' },
          { label: b.breadcrumbName || b.name },
        ]}
        media={
          heroImage && (
            <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-md" style={{ aspectRatio: heroRatio }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={heroImage}
                srcSet={mediaSrcSet(heroImage, variants)}
                sizes="(min-width: 1024px) 600px, 100vw"
                alt={pick(b.heroImageAltFr, b.heroImageAltEn, locale) || b.name}
                fetchPriority="high"
                className={`h-full w-full ${b.heroImageFit === 'contain' ? 'object-contain' : 'object-cover'}`}
              />
            </div>
          )
        }
      >
        <div className="flex flex-wrap items-center gap-3">
          <CmsLink href={localizePath(demoUrl, locale)} className={PRIMARY}>
            {tt('Demander une démo', 'Request a demo')}
          </CmsLink>
          <CmsLink href={brochureUrl(b.name)} className={OUTLINE}>
            {tt('Demander la brochure', 'Request the brochure')}
          </CmsLink>
        </div>
      </PageHero>

      <div className="mx-auto max-w-7xl space-y-16 px-4 py-14 sm:space-y-20 sm:py-20 md:px-8">
        {features.length > 0 && (
          <section aria-label={tt('Points forts', 'Highlights')} className={`grid gap-6 ${features.length === 4 ? 'sm:grid-cols-2 lg:grid-cols-4' : 'md:grid-cols-3'}`}>
            {features.map((f) => (
              <div key={f.titleFr} className="rounded-xl border border-t-4 border-slate-200/80 border-t-[#007DA5] bg-white p-6">
                <h2 className="text-base font-bold text-[#102B3B] sm:text-lg">{pick(f.titleFr, f.titleEn, locale)}</h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">{pick(f.descriptionFr, f.descriptionEn, locale)}</p>
              </div>
            ))}
          </section>
        )}

        {products.length > 0 && (
          <section className="space-y-6">
            <h2 className={H2}>{pick(b.devicesSectionTitleFr, b.devicesSectionTitleEn, locale) || tt('La gamme', 'The range')}</h2>
            <div className={`grid gap-6 ${wide ? '' : 'md:grid-cols-2'}`}>
              {products.map((p) => {
                const name = pick(p.nameFr, p.nameEn, locale);
                return (
                  <div
                    key={p.id}
                    className={`group overflow-hidden rounded-2xl border border-slate-200/90 bg-white transition-shadow hover:shadow-md ${
                      wide ? 'grid md:grid-cols-12' : 'flex flex-col'
                    }`}
                  >
                    <div
                      className={`relative h-64 overflow-hidden border-b border-slate-100 sm:h-72 ${
                        wide ? 'md:col-span-5 md:h-auto md:min-h-[340px] md:border-b-0 md:border-r' : ''
                      } ${p.imageFit === 'cover' ? 'bg-slate-100' : 'bg-white'}`}
                    >
                      {photo(p)}
                    </div>
                    <div className={`flex flex-1 flex-col p-6 ${wide ? 'sm:p-8 md:col-span-7' : 'sm:p-7'}`}>
                      <h3 className="text-xl font-extrabold tracking-tight text-[#102B3B] sm:text-2xl">{name}</h3>
                      <p className="mb-5 mt-1.5 text-sm leading-relaxed text-slate-600">{pick(p.subtitleFr, p.subtitleEn, locale)}</p>
                      {specs(p)}
                      <div className="mt-auto flex flex-wrap items-center gap-3 pt-6">
                        <CmsLink href={localizePath(`/contact?device=${encodeURIComponent(name)}`, locale)} className={PRIMARY}>
                          {tt('Nous contacter', 'Contact us')}
                          <span className="sr-only"> : {name}</span>
                        </CmsLink>
                        {b.externalSiteUrl && <OutsideLink href={b.externalSiteUrl}>{siteLabel}</OutsideLink>}
                        {details(p)}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {comparison && rows.length > 0 && (
          <section className="space-y-6">
            <h2 className={H2}>{pick(comparison.titleFr, comparison.titleEn, locale)}</h2>
            <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
              <table className="w-full text-left text-[13px] sm:text-sm">
                <thead className="bg-[#102B3B] text-xs uppercase tracking-wider text-white">
                  <tr>
                    <th scope="col" className="px-3 py-3.5 sm:px-6">{pick(comparison.col1Fr, comparison.col1En, locale)}</th>
                    <th scope="col" className="px-3 py-3.5 text-cyan-300 sm:px-6">{pick(comparison.col2Fr, comparison.col2En, locale)}</th>
                    <th scope="col" className="px-3 py-3.5 sm:px-6">{pick(comparison.col3Fr, comparison.col3En, locale)}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {rows.map((r) => (
                    <tr key={r.criteriaFr} className="even:bg-slate-50/60">
                      <th scope="row" className="px-3 py-3.5 font-semibold text-slate-800 sm:px-6">{pick(r.criteriaFr, r.criteriaEn, locale)}</th>
                      <td className="px-3 py-3.5 font-medium text-[#102B3B] sm:px-6">{pick(r.brandValueFr, r.brandValueEn, locale)}</td>
                      <td className="px-3 py-3.5 text-slate-600 sm:px-6">{pick(r.otherValueFr, r.otherValueEn, locale)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {arr(b.audiences).length > 0 && (
          <section className="space-y-4">
            <h2 className={H2}>{tt('Pour qui ?', 'Who is it for?')}</h2>
            <ul className="flex flex-wrap gap-3">
              {arr(b.audiences).map((a) => (
                <li key={a.labelFr}>
                  <CmsLink
                    href={localizePath(a.path || '/solutions-par-metier', locale)}
                    className="inline-flex min-h-[40px] items-center rounded-3xl border border-[#007DA5] bg-white px-5 py-2 text-sm font-medium text-[#007DA5] transition-colors hover:bg-sky-50"
                  >
                    {pick(a.labelFr, a.labelEn, locale)}
                  </CmsLink>
                </li>
              ))}
            </ul>
          </section>
        )}

        {sheets?.url && (
          <section className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-slate-200/80 bg-[#f4f8fa] p-6 sm:flex-row sm:items-center sm:p-8">
            <div className="space-y-1">
              <h2 className="text-base font-bold text-[#102B3B] sm:text-lg">{pick(sheets.titleFr, sheets.titleEn, locale)}</h2>
              <p className="text-sm text-slate-600">{pick(sheets.subtitleFr, sheets.subtitleEn, locale)}</p>
            </div>
            <div className="shrink-0">
              <OutsideLink href={sheets.url}>{pick(sheets.buttonLabelFr, sheets.buttonLabelEn, locale) || siteLabel}</OutsideLink>
            </div>
          </section>
        )}
      </div>

      <CtaBanner
        locale={locale}
        title={pick(cta?.titleFr, cta?.titleEn, locale) || tt(`Découvrir ${b.name}`, `Discover ${b.name}`)}
        text={
          pick(cta?.subtitleFr, cta?.subtitleEn, locale) ||
          tt('Planifiez une démonstration dans notre showroom ou sur site.', 'Schedule a demo at our showroom or on site.')
        }
        primary={{ href: demoUrl, label: tt('Demander une démo', 'Request a demo') }}
        whatsapp={contact?.whatsapp}
        whatsappDisplay={contact?.whatsappDisplay}
        whatsappText={
          pick(cta?.whatsappMessageFr, cta?.whatsappMessageEn, locale) ||
          tt(`Bonjour Medical Concept, je souhaite des informations sur ${b.name}.`, `Hello Medical Concept, I would like information about ${b.name}.`)
        }
      />
    </article>
  );
}
