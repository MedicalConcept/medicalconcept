import { getT } from '@/i18n/server';
import type { Metadata } from 'next';
import sanitizeHtml from 'sanitize-html';
import { Link } from '@/i18n/navigation';
import { CmsLink } from '@/components/cms-link';
import { CmsExtraBlocks } from '@/components/entity/cms-page';
import { WhatsAppLink } from '@/components/common/whatsapp-link';
import { PageHero } from '@/components/common/page-hero';
import { AnimatedCounter } from '@/components/common/animated-counter';
import { pageTitle } from '@/lib/page-title';
import { getBrands, getContact, getPageBySystemKey, getSettings } from '@/lib/queries';
import { BUTTON_ON_BLUE } from '@/lib/button-styles';
import { pick } from '@/lib/i18n/pick';
import { localizePath } from '@/lib/i18n/paths';
import type { AppLocale } from '@/i18n/routing';

const ICONS = {
  exclusivite: '/img/why-us/medical_concept_01_exclusivite-removebg-preview.png',
  essayer: '/img/why-us/medical_concept_02_essayer_avant_acheter-removebg-preview.png',
  formation: '/img/why-us/medical_concept_03_formation_incluse-removebg-preview.png',
  sav: '/img/why-us/medical_concept_04_sav_24h-removebg-preview.png',
  financement: '/img/why-us/medical_concept_05_financement-removebg-preview.png',
  visibilite: '/img/why-us/medical_concept_06_visibilite-removebg-preview.png',
} as const;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const page = await getPageBySystemKey('why-us');
  const loc = locale as AppLocale;
  return {
    title: pageTitle(page ? pick(page.titleFr, page.titleEn, loc) : 'Pourquoi Medical Concept'),
    description: page ? pick(page.subtitleFr, page.subtitleEn, loc) || undefined : undefined,
  };
}

export default async function WhyUsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const loc = locale as AppLocale;
  const t = await getT(loc);

  const [cmsPage, settings, contact, brands] = await Promise.all([
    getPageBySystemKey('why-us'),
    getSettings(),
    getContact(),
    getBrands(),
  ]);

  const foundedYear = Number(settings?.foundedYear) || 2016;
  const officialBrands = brands.length || Number(settings?.officialBrands) || 7;
  const whatsappDigits = String(contact?.whatsapp || '21658866619').replace(/\D/g, '') || '21658866619';
  const whatsappDisplay = contact?.whatsappDisplay || '+216 58 866 619';

  const heroTitle =
    pick(cmsPage?.titleFr, cmsPage?.titleEn, loc)?.trim() ||
    t('whyUs.whyChooseMedicalConcept');
  const heroSubtitle =
    pick(cmsPage?.subtitleFr, cmsPage?.subtitleEn, loc)?.trim() ||
    t('whyUs.medicalDeviceOnlyPaysOff', { foundedYear });
  const heroBadge = pick(cmsPage?.heroBadgeFr, cmsPage?.heroBadgeEn, loc);

  const rawBodyHtml = pick(cmsPage?.bodyHtmlFr, cmsPage?.bodyHtmlEn, loc)?.trim() || '';
  const hasCustomBodyHtml =
    rawBodyHtml.length > 0 &&
    !rawBodyHtml.includes('Medical Concept s’engage auprès de chaque professionnel') &&
    !rawBodyHtml.includes('Medical Concept is committed to every healthcare');
  const bodyHtml = hasCustomBodyHtml
    ? sanitizeHtml(rawBodyHtml, {
        allowedTags: sanitizeHtml.defaults.allowedTags.concat(['img', 'h1', 'h2', 'span']),
        allowedAttributes: { ...sanitizeHtml.defaults.allowedAttributes, img: ['src', 'alt', 'class'] },
      })
    : '';

  const reasons = [
    {
      icon: ICONS.exclusivite,
      title: t('whyUs.exclusivity'),
      text: t('whyUs.soleOfficialDistributorTunisiaBrands', { officialBrands }),
    },
    {
      icon: ICONS.essayer,
      title: t('whyUs.tryBeforeYouBuy'),
      text: t('whyUs.freeDemonstrationDirectlyFacilityOwn'),
    },
    {
      icon: ICONS.formation,
      title: t('whyUs.trainingIncluded'),
      text: t('whyUs.teamTrainedUponInstallationSo'),
    },
    {
      icon: ICONS.sav,
      title: t('whyUs.afterSalesSupport'),
      text: t('whyUs.technicianIntervenesSameDayMost'),
    },
    {
      icon: ICONS.financement,
      title: t('whyUs.flexibleFinancing'),
      text: t('whyUs.paymentPlansTailoredCashFlow'),
    },
    {
      icon: ICONS.visibilite,
      title: t('whyUs.complimentaryMarketingPack'),
      text: t('whyUs.complimentaryMarketingPackIncludedEvery'),
    },
  ];

  const steps = [
    {
      title: t('whyUs.inquiry'),
      text: t('whyUs.formWhatsappPhoneWeCall'),
    },
    {
      title: t('whyUs.liveDemonstration'),
      text: t('whyUs.freeChargeFacilityLaSoukra'),
    },
    {
      title: t('whyUs.tailoredQuote'),
      text: t('whyUs.transparentProposalIncludingFinancingOptions'),
    },
    {
      title: t('whyUs.installationTraining'),
      text: t('whyUs.weInstallDeviceTrainEntire'),
    },
    {
      title: t('whyUs.ongoingFollowUp'),
      text: t('whyUs.technicalSupport'),
    },
  ];

  return (
    <div className="bg-white min-h-screen text-[#102B3B]">
      {/* Hero */}
      <PageHero
        badge={heroBadge}
        title={heroTitle}
        subtitle={heroSubtitle}
        crumbs={[
          { label: t('common.home'), href: '/' },
          { label: t('whyUs.about'), href: '/about' },
          { label: heroTitle },
        ]}
      />

      {bodyHtml && (
        <section className="py-10 px-4 md:px-8 max-w-7xl mx-auto">
          <div
            className="prose prose-slate max-w-none bg-[#f8fafc] rounded-2xl border border-slate-200/80 p-6 sm:p-8"
            dangerouslySetInnerHTML={{ __html: bodyHtml }}
          />
        </section>
      )}

      {/* Six reasons */}
      <section className="py-14 md:py-16 px-4 md:px-8 max-w-7xl mx-auto overflow-hidden">
        <h2 className="text-2xl sm:text-3xl font-extrabold text-[#102B3B] mb-8">
          {t('whyUs.sixReasonsChooseUs')}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {reasons.map((r) => (
            <div
              key={r.title}
              className="bg-[#f8fafc] p-6 sm:p-7 rounded-2xl border-t-4 border-[#007DA5] shadow-xs group hover:shadow-md hover:bg-white transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={r.icon}
                  alt={r.title}
                  className="w-14 h-14 sm:w-16 sm:h-16 object-contain mb-4 group-hover:scale-105 transition-transform duration-300 drop-shadow-sm"
                />
                <h3 className="text-base sm:text-lg font-bold text-[#102B3B] mb-2">{r.title}</h3>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{r.text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Process steps */}
      <section className="bg-[#f0f6fa] py-14 md:py-16 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 md:px-8">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#102B3B] mb-8">
            {t('whyUs.fromFirstInquiryOngoingSupport')}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {steps.map((s, i) => (
              <div
                key={s.title}
                className="bg-white/80 p-5 rounded-xl border border-slate-200/60 shadow-xs flex flex-col justify-between"
              >
                <div>
                  <span className="text-2xl font-black text-[#007DA5] block mb-2">{i + 1}</span>
                  <h3 className="text-sm font-bold text-[#102B3B] mb-2">{s.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed">{s.text}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Metrics */}
      <section className="py-14 md:py-16 px-4 md:px-8 max-w-7xl mx-auto overflow-hidden">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 mb-8">
          <div>
            <div className="text-3xl sm:text-4xl font-extrabold text-[#007DA5] tracking-tight mb-1">
              <AnimatedCounter end={foundedYear} start={2000} duration={1800} />
            </div>
            <div className="text-xs sm:text-sm text-slate-600 font-medium">
              {t('whyUs.yearMedicalConceptWasFounded')}
            </div>
          </div>

          <div>
            <div className="text-3xl sm:text-4xl font-extrabold text-[#007DA5] tracking-tight mb-1">
              <AnimatedCounter end={officialBrands} duration={1800} />
            </div>
            <div className="text-xs sm:text-sm text-slate-600 font-medium">
              {t('whyUs.exclusiveInternationalBrands')}
            </div>
          </div>

          <div>
            <div className="text-3xl sm:text-4xl font-extrabold text-[#007DA5] tracking-tight mb-1">
              <AnimatedCounter end={50} suffix="+" duration={1800} />
            </div>
            <div className="text-xs sm:text-sm text-slate-600 font-medium">
              {t('whyUs.inbodyAnalyzersInstalledSince2023')}
            </div>
          </div>

          <div>
            <div className="text-3xl sm:text-4xl font-extrabold text-[#007DA5] tracking-tight mb-1">
              <AnimatedCounter end={50} duration={1800} />
            </div>
            <div className="text-xs sm:text-sm text-slate-600 font-medium">
              {t('whyUs.congressesTradeShowsEventsSince')}
            </div>
          </div>
        </div>

        <div>
          <Link
            href="/testimonials"
            className="inline-flex items-center text-xs sm:text-sm font-semibold text-[#007DA5] hover:underline gap-1"
          >
            {t('whyUs.viewClientTestimonials')}
          </Link>
        </div>
      </section>

      {cmsPage?.blocks && (
        <section className="pb-14 px-4 md:px-8 max-w-7xl mx-auto space-y-6">
          <CmsExtraBlocks blocks={cmsPage.blocks} locale={loc} />
        </section>
      )}

      {/* Bottom CTA */}
      <section className="bg-[#007DA5] text-white py-10 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 md:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight mb-2">
              {t('whyUs.letsDiscussProject')}
            </h2>
            <p className="text-xs sm:text-sm text-cyan-100 max-w-xl">
              {t('whyUs.questionsAboutDeviceFinancingInstallation')}
            </p>
          </div>

          <div className="flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">
            <CmsLink
              href={localizePath(cmsPage?.heroPrimaryCtaUrl || '/contact', loc)}
              className={BUTTON_ON_BLUE}
            >
              {pick(cmsPage?.heroPrimaryCtaLabelFr, cmsPage?.heroPrimaryCtaLabelEn, loc) ||
                t('common.requestDemo')}
            </CmsLink>
            <WhatsAppLink
              number={whatsappDigits}
              text={t('whyUs.whatsappMessage')}
              label={`WhatsApp ${whatsappDisplay}`}
              large
            />
          </div>
        </div>
      </section>
    </div>
  );
}
