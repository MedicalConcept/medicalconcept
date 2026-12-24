import type { Metadata } from 'next';
import { getProfessions, getBrands, getPageBySystemKey, getContact, getMediaVariants } from '@/lib/queries';
import { mediaSrcSet } from '@/lib/media';
import { pick } from '@/lib/i18n/pick';
import { localizePath, entityHref } from '@/lib/i18n/paths';
import { PROFESSIONS_META } from '@/lib/professions-meta';
import { CmsLink } from '@/components/cms-link';
import { PageHero } from '@/components/common/page-hero';
import { SolutionsExplorer, type SolutionCardItem } from '@/components/listing/solutions-explorer';
import type { AppLocale } from '@/i18n/routing';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const page = await getPageBySystemKey('solutions-overview');
  const loc = locale as AppLocale;
  return {
    title: page ? pick(page.titleFr, page.titleEn, loc) : undefined,
    description: page ? pick(page.subtitleFr, page.subtitleEn, loc) || undefined : undefined,
  };
}

export default async function SolutionsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const loc = locale as AppLocale;
  const isEn = loc === 'en';
  const [professions, brands, page, contact, mediaVariants] = await Promise.all([
    getProfessions(),
    getBrands(),
    getPageBySystemKey('solutions-overview'),
    getContact(),
    getMediaVariants(),
  ]);

  const brandById = new Map(brands.map((b) => [b.id, b]));

  const items: SolutionCardItem[] = professions.map((p) => {
    const meta = PROFESSIONS_META[p.id];
    const cmsHighlights = isEn
      ? p.whyChooseUsEn.length ? p.whyChooseUsEn : p.whyChooseUsFr
      : p.whyChooseUsFr.length ? p.whyChooseUsFr : p.whyChooseUsEn;
    const highlights = cmsHighlights.length >= 2 ? cmsHighlights.slice(0, 2) : meta ? (isEn ? meta.highlightsEn : meta.highlightsFr) : [];

    const recommendedBrands = p.recommendedBrandIds
      .map((id) => brandById.get(id))
      .filter((b): b is NonNullable<typeof b> => Boolean(b))
      .map((b) => ({
        id: b.id,
        name: b.name,
        href: entityHref('brand', b.slugFr, b.slugEn, loc),
      }));

    const image = p.coverImageUrl || p.heroImageUrl || '';
    return {
      id: p.id,
      href: entityHref('profession', p.slugFr, p.slugEn, loc),
      image,
      srcSet: mediaSrcSet(image, mediaVariants),
      sector: meta?.sector ?? 'sante',
      sectorLabel: pick(p.heroBadgeFr, p.heroBadgeEn, loc) || (meta ? (isEn ? meta.sectorLabelEn : meta.sectorLabelFr) : ''),
      title: pick(p.nameFr, p.nameEn, loc),
      summary: pick(p.overviewFr, p.overviewEn, loc) || (meta ? (isEn ? meta.summaryEn : meta.summaryFr) : ''),
      highlights,
      recommendedBrands,
      ctaLabel: isEn ? 'View solutions' : 'Voir les solutions',
      brandsLabel:
        recommendedBrands.length > 1
          ? isEn
            ? `${recommendedBrands.length} dedicated brands`
            : `${recommendedBrands.length} marques dédiées`
          : isEn
            ? `${recommendedBrands.length} dedicated brand`
            : `${recommendedBrands.length} marque dédiée`,
    };
  });

  const badge =
    pick(page?.heroBadgeFr, page?.heroBadgeEn, loc) ||
    (isEn
      ? `${items.length} specialties · Turnkey clinical support`
      : `${items.length} spécialités · Accompagnement clé en main`);
  const title =
    pick(page?.titleFr, page?.titleEn, loc) || (isEn ? 'Solutions by profession' : 'Solutions par métier');
  const subtitle =
    pick(page?.subtitleFr, page?.subtitleEn, loc) ||
    (isEn
      ? 'Select your specialty to discover equipment tailored to your clinical, sports, or aesthetic practice across all our partner brands.'
      : 'Sélectionnez votre spécialité pour découvrir les équipements adaptés à votre pratique clinique, sportive ou esthétique, toutes marques confondues.');

  const whatsappNum = String(contact?.whatsapp || '').replace(/[^\d]/g, '');
  const whatsappDisplay = contact?.whatsappDisplay || '+216 58 866 619';
  const primaryCtaLabel = pick(page?.heroPrimaryCtaLabelFr, page?.heroPrimaryCtaLabelEn, loc) || (isEn ? 'Request an equipment study' : 'Demander une étude d’équipement');
  const primaryCtaUrl = page?.heroPrimaryCtaUrl || '/contact?type=demo';
  const secondaryCtaLabel = pick(page?.heroSecondaryCtaLabelFr, page?.heroSecondaryCtaLabelEn, loc) || (isEn ? 'Explore our brands' : 'Découvrir nos marques');
  const secondaryCtaUrl = page?.heroSecondaryCtaUrl || '/marques';

  return (
    <div className="pb-0">
      {/* Hero */}
      <PageHero
        badge={badge}
        title={title}
        subtitle={subtitle}
        crumbs={[
          { label: isEn ? 'Home' : 'Accueil', href: '/' },
          { label: isEn ? 'Solutions by profession' : 'Solutions par métier' },
        ]}
      >
        <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:flex-wrap sm:items-center">
          <CmsLink
            href={localizePath(primaryCtaUrl, loc)}
            className="inline-flex min-h-[44px] w-full shrink-0 items-center justify-center whitespace-nowrap rounded-lg bg-[#007DA5] px-6 py-3 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-[#006687] sm:w-auto"
          >
            {primaryCtaLabel}
          </CmsLink>
          <CmsLink
            href={localizePath(secondaryCtaUrl, loc)}
            className="inline-flex min-h-[44px] w-full shrink-0 items-center justify-center whitespace-nowrap rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-[#102B3B] transition-colors hover:bg-slate-50 sm:w-auto"
          >
            {secondaryCtaLabel}
          </CmsLink>
        </div>
      </PageHero>

      {/* Professions grid + sector filter */}
      <section className="mx-auto max-w-7xl space-y-8 px-4 py-12 sm:py-16 md:px-8">
        <SolutionsExplorer
          items={items}
          isEn={isEn}
          recommendedPrefix={isEn ? 'Recommended brands: ' : 'Marques recommandées : '}
        />
      </section>

      {/* Bottom CTA banner */}
      <section className="mt-4 bg-[#007DA5] py-10 text-white sm:py-12">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-4 md:px-8 lg:flex-row lg:flex-wrap lg:items-center">
          <div className="w-full min-w-0 max-w-xl space-y-1.5 text-center lg:text-left">
            <h2 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              {isEn ? 'Looking to equip your facility?' : 'Vous souhaitez équiper votre établissement ?'}
            </h2>
            <p className="text-sm text-white/95 sm:text-base">
              {isEn
                ? 'Our advisors help you select the ideal equipment combination tailored to your clinical practice.'
                : 'Nos conseillers vous orientent vers la combinaison d’équipements la plus adaptée à votre pratique.'}
            </p>
          </div>
          <div className="flex w-full flex-col items-stretch justify-center gap-3 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center">
            <CmsLink
              href={localizePath('/contact?type=demo', loc)}
              className="inline-flex min-h-[44px] w-full shrink-0 items-center justify-center whitespace-nowrap rounded-lg bg-white px-6 py-3 text-sm font-bold text-[#007DA5] shadow-sm transition-colors hover:bg-slate-50 sm:text-base"
            >
              {isEn ? 'Request a demo' : 'Demander une démo'}
            </CmsLink>
            {whatsappNum && (
              <a
                href={`https://wa.me/${whatsappNum}?text=${encodeURIComponent(
                  isEn
                    ? "Hello Medical Concept, I would like an equipment consultation for my specialty."
                    : "Bonjour Medical Concept, je souhaite une étude d'équipement pour mon métier."
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] w-full shrink-0 items-center justify-center whitespace-nowrap rounded-lg border border-white px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-white/10 sm:text-base"
              >
                WhatsApp {whatsappDisplay}
              </a>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
