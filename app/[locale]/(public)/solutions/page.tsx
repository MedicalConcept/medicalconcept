import { getT } from '@/i18n/server';
import type { Metadata } from 'next';
import { getProfessions, getBrands, getPageBySystemKey, getContact, getMediaVariants } from '@/lib/queries';
import { mediaSrcSet } from '@/lib/media';
import { BUTTON_ON_BLUE, BUTTON_PRIMARY, BUTTON_SECONDARY, HERO_ACTIONS } from '@/lib/button-styles';
import { pick } from '@/lib/i18n/pick';
import { localizePath, entityHref } from '@/lib/i18n/paths';
import { PROFESSION_SECTORS, hasSector } from '@/lib/professions-meta';
import { CmsLink } from '@/components/cms-link';
import { WhatsAppLink } from '@/components/common/whatsapp-link';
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
  const t = await getT(loc);
  const [professions, brands, page, contact, mediaVariants] = await Promise.all([
    getProfessions(),
    getBrands(),
    getPageBySystemKey('solutions-overview'),
    getContact(),
    getMediaVariants(),
  ]);

  const brandById = new Map(brands.map((b) => [b.id, b]));

  const items: SolutionCardItem[] = professions.map((p) => {
    const known = hasSector(p.id) ? p.id : null;
    const cmsHighlights = isEn
      ? p.whyChooseUsEn.length ? p.whyChooseUsEn : p.whyChooseUsFr
      : p.whyChooseUsFr.length ? p.whyChooseUsFr : p.whyChooseUsEn;
    const highlights = cmsHighlights.length >= 2 ? cmsHighlights.slice(0, 2) : known
        ? [t(`solutions.professions.${known}.highlight1`), t(`solutions.professions.${known}.highlight2`)]
        : [];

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
      sector: known ? PROFESSION_SECTORS[known] : 'sante',
      sectorLabel: pick(p.heroBadgeFr, p.heroBadgeEn, loc) || (known ? t(`solutions.professions.${known}.sector`) : ''),
      title: pick(p.nameFr, p.nameEn, loc),
      summary: pick(p.overviewFr, p.overviewEn, loc) || (known ? t(`solutions.professions.${known}.summary`) : ''),
      highlights,
      recommendedBrands,
      ctaLabel: t('common.viewSolutions'),
      brandsLabel:
        recommendedBrands.length > 1
          ? t('solutions.dedicatedBrands', { count: recommendedBrands.length })
          : t('solutions.dedicatedBrand', { count: recommendedBrands.length }),
    };
  });

  const badge =
    pick(page?.heroBadgeFr, page?.heroBadgeEn, loc) ||
    (t('solutions.specialtiesTurnkeyClinicalSupport', { count: items.length }));
  const title =
    pick(page?.titleFr, page?.titleEn, loc) || (t('common.solutionsProfession'));
  const subtitle =
    pick(page?.subtitleFr, page?.subtitleEn, loc) ||
    (t('solutions.selectSpecialtyDiscoverEquipmentTailored'));

  const whatsappNum = String(contact?.whatsapp || '').replace(/[^\d]/g, '');
  const whatsappDisplay = contact?.whatsappDisplay || '+216 58 866 619';
  const primaryCtaLabel = pick(page?.heroPrimaryCtaLabelFr, page?.heroPrimaryCtaLabelEn, loc) || (t('solutions.requestEquipmentStudy'));
  const primaryCtaUrl = page?.heroPrimaryCtaUrl || '/contact?type=demo';
  const secondaryCtaLabel = pick(page?.heroSecondaryCtaLabelFr, page?.heroSecondaryCtaLabelEn, loc) || (t('solutions.exploreBrands'));
  const secondaryCtaUrl = page?.heroSecondaryCtaUrl || '/marques';

  return (
    <div className="pb-0">
      {/* Hero */}
      <PageHero
        badge={badge}
        title={title}
        subtitle={subtitle}
        crumbs={[
          { label: t('common.home'), href: '/' },
          { label: t('common.solutionsProfession') },
        ]}
      >
        <div className={HERO_ACTIONS}>
          <CmsLink
            href={localizePath(primaryCtaUrl, loc)}
            className={BUTTON_PRIMARY}
          >
            {primaryCtaLabel}
          </CmsLink>
          <CmsLink
            href={localizePath(secondaryCtaUrl, loc)}
            className={BUTTON_SECONDARY}
          >
            {secondaryCtaLabel}
          </CmsLink>
        </div>
      </PageHero>

      {/* Professions grid + sector filter */}
      <section className="mx-auto max-w-7xl space-y-8 px-4 py-12 sm:py-16 md:px-8">
        <SolutionsExplorer
          items={items}
          recommendedPrefix={t('solutions.recommendedBrands')}
        />
      </section>

      {/* Bottom CTA banner */}
      <section className="mt-4 bg-[#007DA5] py-10 text-white sm:py-12">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-4 md:px-8 lg:flex-row lg:flex-wrap lg:items-center">
          <div className="w-full min-w-0 max-w-xl space-y-1.5 text-center lg:text-left">
            <h2 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              {t('solutions.lookingEquipFacility')}
            </h2>
            <p className="text-sm text-white/95 sm:text-base">
              {t('solutions.advisorsHelpYouSelectIdeal')}
            </p>
          </div>
          <div className="flex w-full flex-col items-stretch justify-center gap-3 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center">
            <CmsLink
              href={localizePath('/contact?type=demo', loc)}
              className={BUTTON_ON_BLUE}
            >
              {t('common.requestDemo')}
            </CmsLink>
            <WhatsAppLink
              number={whatsappNum}
              text={t('solutions.whatsappMessage')}
              label={`WhatsApp ${whatsappDisplay}`}
              large
            />
          </div>
        </div>
      </section>
    </div>
  );
}
