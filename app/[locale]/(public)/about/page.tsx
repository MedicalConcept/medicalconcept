import { getT } from '@/i18n/server';
import type { Metadata } from 'next';
import { Clock } from 'lucide-react';
import sanitizeHtml from 'sanitize-html';
import { Link } from '@/i18n/navigation';
import { CmsLink } from '@/components/cms-link';
import { WhatsAppLink } from '@/components/common/whatsapp-link';
import { PageHero } from '@/components/common/page-hero';
import { CmsExtraBlocks } from '@/components/entity/cms-page';
import { pageTitle } from '@/lib/page-title';
import { getBrands, getContact, getPageBySystemKey, getSettings } from '@/lib/queries';
import { BUTTON_ON_BLUE } from '@/lib/button-styles';
import { pick } from '@/lib/i18n/pick';
import { localizePath } from '@/lib/i18n/paths';
import type { AppLocale } from '@/i18n/routing';

// Same team portrait the legacy app bundled as a static asset.
const TEAM_PORTRAIT_URL = '/api/media/file/originals/Modern-Medical-Concept-Team-Portrait.webp';
const DEFAULT_MAP_EMBED =
  'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3191.6307816637986!2d10.243792074520492!3d36.87525556346721!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x12e2cbdb053d6dbd%3A0xa9bfc35675aaf094!2sMedical%20Concept%20Tunisie!5e0!3m2!1sfr!2stn!4v1793032782210!5m2!1sfr!2stn';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const page = await getPageBySystemKey('about');
  const loc = locale as AppLocale;
  return {
    title: pageTitle(page ? pick(page.titleFr, page.titleEn, loc) : 'À propos'),
    description: page ? pick(page.subtitleFr, page.subtitleEn, loc) || undefined : undefined,
  };
}

export default async function AboutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const loc = locale as AppLocale;
  const t = await getT(loc);

  const [cmsPage, settings, contact, brands] = await Promise.all([
    getPageBySystemKey('about'),
    getSettings(),
    getContact(),
    getBrands(),
  ]);

  const foundedYear = Number(settings?.foundedYear) || 2016;
  const officialBrands = brands.length || Number(settings?.officialBrands) || 7;
  const whatsappDigits = String(contact?.whatsapp || '21658866619').replace(/\D/g, '') || '21658866619';
  const whatsappDisplay = contact?.whatsappDisplay || '+216 58 866 619';
  const mapEmbedUrl = contact?.mapEmbedUrl || DEFAULT_MAP_EMBED;

  const heroTitle =
    pick(cmsPage?.titleFr, cmsPage?.titleEn, loc)?.trim() ||
    t('about.medicalConceptTechnologyPartnerHealthcare', { foundedYear });
  const heroSubtitle =
    pick(cmsPage?.subtitleFr, cmsPage?.subtitleEn, loc)?.trim() ||
    t('about.weCurateWorldLeadingManufacturers');
  const heroBadge = pick(cmsPage?.heroBadgeFr, cmsPage?.heroBadgeEn, loc);

  const hoursTitle =
    pick(contact?.hoursFr, contact?.hoursEn, loc)?.trim() ||
    t('about.mondayFriday0830Am');

  const rawBodyHtml = pick(cmsPage?.bodyHtmlFr, cmsPage?.bodyHtmlEn, loc)?.trim() || '';
  const hasCustomBodyHtml =
    rawBodyHtml.length > 0 &&
    !rawBodyHtml.includes('Fondé en 2016, Medical Concept est le partenaire privilégié') &&
    !rawBodyHtml.includes('Founded in 2016, Medical Concept is the trusted partner');
  const bodyHtml = hasCustomBodyHtml
    ? sanitizeHtml(rawBodyHtml, {
        allowedTags: sanitizeHtml.defaults.allowedTags.concat(['img', 'h1', 'h2', 'span']),
        allowedAttributes: { ...sanitizeHtml.defaults.allowedAttributes, img: ['src', 'alt', 'class'] },
      })
    : '';

  const teamImageSrc = cmsPage?.heroImageUrl || TEAM_PORTRAIT_URL;
  const primaryCtaUrl = cmsPage?.heroPrimaryCtaUrl || '/contact?type=demo';
  const primaryCtaLabel =
    pick(cmsPage?.heroPrimaryCtaLabelFr, cmsPage?.heroPrimaryCtaLabelEn, loc) ||
    t('common.requestDemo');

  return (
    <div className="space-y-12 sm:space-y-16 pb-0">
      {/* Hero */}
      <PageHero
        badge={heroBadge}
        title={heroTitle}
        subtitle={heroSubtitle}
        crumbs={[
          { label: t('common.home'), href: '/' },
          { label: t('about.about') },
        ]}
      />

      {/* Main content */}
      <div className="max-w-7xl mx-auto px-4 md:px-8 space-y-14 sm:space-y-18 overflow-x-clip">
        {bodyHtml && (
          <section className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8 shadow-xs">
            <div
              className="prose prose-slate max-w-none text-slate-700 leading-relaxed"
              dangerouslySetInnerHTML={{ __html: bodyHtml }}
            />
          </section>
        )}

        {/* Engagement */}
        <section className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-[#102B3B] tracking-tight">
              {t('about.commitment')}
            </h2>
            <Link
              href="/why-us"
              className="text-sm font-semibold text-[#007DA5] hover:text-[#005f7e] inline-flex items-center gap-1 min-h-[36px] transition-colors"
            >
              <span>{t('about.whyChooseUs')}</span>
              <span>→</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-xl border-t-4 border-t-[#007DA5] border-x border-b border-slate-200/80 p-6 shadow-xs">
              <h3 className="text-base sm:text-lg font-bold text-[#102B3B] mb-2">
                {t('about.exclusivity')}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {t('about.exclusiveDistributorsBrandsTunisiaOne', { officialBrands })}
              </p>
            </div>

            <div className="bg-white rounded-xl border-t-4 border-t-[#007DA5] border-x border-b border-slate-200/80 p-6 shadow-xs">
              <h3 className="text-base sm:text-lg font-bold text-[#102B3B] mb-2">
                {t('about.proximity')}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {t('about.siteDemosFacilityIncludedClinical')}
              </p>
            </div>

            <div className="bg-white rounded-xl border-t-4 border-t-[#007DA5] border-x border-b border-slate-200/80 p-6 shadow-xs flex flex-col justify-between">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-[#102B3B] mb-2">
                  {t('about.fieldPresence')}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {t('about.congressesTradeShowsClinical')}
                </p>
              </div>
              <div className="pt-2 mt-auto">
                <Link
                  href="/events"
                  className="text-sm font-semibold text-[#007DA5] underline hover:text-[#005f7e] inline-flex items-center min-h-[36px] transition-colors"
                >
                  {t('about.upcomingEvents')}
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Team */}
        <section className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <div className="lg:col-span-6 space-y-4">
              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#102B3B] tracking-tight">
                {t('about.team')}
              </h2>
              <p className="text-[15px] sm:text-base text-slate-600 leading-relaxed">
                {t('about.responsiveHumanScaleTeamBased')}
              </p>
            </div>

            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-2xl border border-slate-200/90 shadow-md bg-white">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={teamImageSrc}
                  alt={t('about.medicalConceptTeamLaSoukra')}
                  className="w-full h-auto object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Map */}
        <section className="w-full" aria-label={t('about.medicalConceptLaSoukraShowroom')}>
          <div className="w-full h-72 sm:h-80 md:h-96 rounded-2xl overflow-hidden border border-slate-200/80 shadow-sm bg-white">
            <iframe
              src={mapEmbedUrl}
              width="100%"
              height="100%"
              className="w-full h-full border-0 block"
              allowFullScreen
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
              title={t('about.medicalConceptTunisiaLaSoukra')}
            />
          </div>
        </section>

        {/* Hours */}
        <section className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8 shadow-xs">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-[#007DA5]">
                <Clock className="w-4 h-4 shrink-0" />
                <span>{t('about.openingHoursShowroom')}</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-extrabold text-[#102B3B] tracking-tight">{hoursTitle}</h3>
              <p className="text-sm text-slate-600 leading-relaxed max-w-2xl">
                {t('about.salesAdvisoryTechnicalEngineeringTeams')}
              </p>
            </div>
            <div className="shrink-0">
              <Link
                href="/contact"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#007DA5] hover:bg-[#006687] text-white font-bold text-sm transition-colors shadow-sm"
              >
                <span>{t('about.visitShowroom')}</span>
                <span>→</span>
              </Link>
            </div>
          </div>
        </section>

        {cmsPage?.blocks && <CmsExtraBlocks blocks={cmsPage.blocks} locale={loc} />}
      </div>

      {/* Bottom CTA */}
      <section className="bg-[#007DA5] text-white py-10 sm:py-12 mt-12 sm:mt-16 overflow-x-clip">
        <div className="max-w-7xl mx-auto px-4 md:px-8 flex flex-col lg:flex-row items-center justify-between gap-6">
          <div className="space-y-1.5 text-center lg:text-left">
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              {t('about.comeMeetUsLaSoukra')}
            </h2>
            <p className="text-white/95 text-sm sm:text-base">
              {t('about.privateDemonstrationsAppointmentShowroom')}
            </p>
          </div>
          <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center justify-center gap-3 w-full sm:w-auto">
            <CmsLink
              href={localizePath(primaryCtaUrl, loc)}
              className={BUTTON_ON_BLUE}
            >
              {primaryCtaLabel}
            </CmsLink>
            <WhatsAppLink
              number={whatsappDigits}
              text={t('about.whatsappMessage')}
              label={`WhatsApp ${whatsappDisplay}`}
              large
            />
          </div>
        </div>
      </section>
    </div>
  );
}
