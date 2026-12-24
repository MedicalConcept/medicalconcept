import type { Metadata } from 'next';
import sanitizeHtml from 'sanitize-html';
import { Link } from '@/i18n/navigation';
import { CmsLink } from '@/components/cms-link';
import { CmsExtraBlocks } from '@/components/entity/cms-page';
import { PageHero } from '@/components/common/page-hero';
import { AnimatedCounter } from '@/components/common/animated-counter';
import { getBrands, getContact, getPageBySystemKey, getSettings } from '@/lib/queries';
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
    title: page ? pick(page.titleFr, page.titleEn, loc) : 'Pourquoi Medical Concept',
    description: page ? pick(page.subtitleFr, page.subtitleEn, loc) || undefined : undefined,
  };
}

export default async function WhyUsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const loc = locale as AppLocale;
  const isEn = loc === 'en';
  const tt = (fr: string, en: string) => (isEn ? en : fr);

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
    tt('Pourquoi choisir Medical Concept ?', 'Why choose Medical Concept?');
  const heroSubtitle =
    pick(cmsPage?.subtitleFr, cmsPage?.subtitleEn, loc)?.trim() ||
    tt(
      `Un appareil n'est rentable que s'il est bien choisi, bien installé et toujours en marche. C'est notre métier depuis ${foundedYear}.`,
      `A medical device only pays off when it is properly chosen, properly installed, and always up and running. That has been our mission since ${foundedYear}.`
    );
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
      title: tt("L'exclusivité", 'Exclusivity'),
      text: tt(
        `Seuls distributeurs en Tunisie de nos ${officialBrands} marques : un interlocuteur unique pour l'achat, les pièces et la garantie.`,
        `Sole official distributor in Tunisia for our ${officialBrands} brands: a single point of contact for purchasing, spare parts, and warranty.`
      ),
    },
    {
      icon: ICONS.essayer,
      title: tt("Essayer avant d'acheter", 'Try before you buy'),
      text: tt(
        'Démonstration gratuite dans votre établissement, sur vos propres cas.',
        'Free demonstration directly at your facility, with your own patients or clients.'
      ),
    },
    {
      icon: ICONS.formation,
      title: tt('La formation incluse', 'Training included'),
      text: tt(
        "Votre équipe est formée à l'installation, pour utiliser l'appareil dès le premier jour.",
        'Your team is trained upon installation so you can operate the device from day one.'
      ),
    },
    {
      icon: ICONS.sav,
      title: tt('Le SAV sous 24-48 h', '24-48h after-sales support'),
      text: tt(
        'Notre technicien intervient le jour même dans la plupart des cas. Garantie 2 ans.',
        'Our technician intervenes the same day in most cases. 2-year warranty included.'
      ),
    },
    {
      icon: ICONS.financement,
      title: tt('Le financement', 'Flexible financing'),
      text: tt(
        'Des solutions de paiement adaptées à votre trésorerie, à étudier avec notre équipe.',
        'Payment plans tailored to your cash flow, designed with our advisory team.'
      ),
    },
    {
      icon: ICONS.visibilite,
      title: tt('Un pack marketing offert', 'Complimentary marketing pack'),
      text: tt(
        'Un pack marketing offert pour chaque achat de nos solutions.',
        'A complimentary marketing pack included with every equipment purchase.'
      ),
    },
  ];

  const steps = [
    {
      title: tt('Votre demande', 'Your inquiry'),
      text: tt(
        'Formulaire, WhatsApp ou téléphone : nous vous rappelons pour comprendre votre activité.',
        'Form, WhatsApp, or phone: we call you back to understand your practice and needs.'
      ),
    },
    {
      title: tt('La démonstration', 'Live demonstration'),
      text: tt(
        'Gratuite, dans votre établissement ou à La Soukra, sur vos propres cas.',
        'Free of charge, at your facility or our La Soukra showroom, on real cases.'
      ),
    },
    {
      title: tt('Le devis', 'Tailored quote'),
      text: tt(
        'Une offre claire, avec les solutions de financement si besoin.',
        'A transparent proposal, including financing options if needed.'
      ),
    },
    {
      title: tt('Installation et formation', 'Installation & training'),
      text: tt(
        "Nous installons l'appareil et formons votre équipe.",
        'We install the device and train your entire clinical or coaching team.'
      ),
    },
    {
      title: tt('Le suivi', 'Ongoing follow-up'),
      text: tt(
        'SAV sous 24-48 h, garantie 2 ans, et un pack marketing offert pour chaque achat de nos solutions.',
        '24-48h technical support, 2-year warranty, and a complimentary marketing pack with every purchase.'
      ),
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
          { label: tt('Accueil', 'Home'), href: '/' },
          { label: tt('À propos', 'About'), href: '/about' },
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
          {tt('Six raisons de nous choisir', 'Six reasons to choose us')}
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
            {tt('De la première demande au suivi', 'From your first inquiry to ongoing support')}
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
              {tt('création de Medical Concept', 'year Medical Concept was founded')}
            </div>
          </div>

          <div>
            <div className="text-3xl sm:text-4xl font-extrabold text-[#007DA5] tracking-tight mb-1">
              <AnimatedCounter end={officialBrands} duration={1800} />
            </div>
            <div className="text-xs sm:text-sm text-slate-600 font-medium">
              {tt('marques internationales en exclusivité', 'exclusive international brands')}
            </div>
          </div>

          <div>
            <div className="text-3xl sm:text-4xl font-extrabold text-[#007DA5] tracking-tight mb-1">
              <AnimatedCounter end={50} suffix="+" duration={1800} />
            </div>
            <div className="text-xs sm:text-sm text-slate-600 font-medium">
              {tt('analyseurs InBody installés depuis 2023', 'InBody analyzers installed since 2023')}
            </div>
          </div>

          <div>
            <div className="text-3xl sm:text-4xl font-extrabold text-[#007DA5] tracking-tight mb-1">
              <AnimatedCounter end={50} duration={1800} />
            </div>
            <div className="text-xs sm:text-sm text-slate-600 font-medium">
              {tt('congrès, salons et événements depuis 2024', 'congresses, trade shows & events since 2024')}
            </div>
          </div>
        </div>

        <div>
          <Link
            href="/testimonials"
            className="inline-flex items-center text-xs sm:text-sm font-semibold text-[#007DA5] hover:underline gap-1"
          >
            {tt('Voir les témoignages clients →', 'View our client testimonials →')}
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
              {tt('Parlons de votre projet', "Let's discuss your project")}
            </h2>
            <p className="text-xs sm:text-sm text-cyan-100 max-w-xl">
              {tt(
                'Une question sur un appareil, un financement, une installation ? Notre équipe vous répond.',
                'Questions about a device, financing, or installation? Our team is here to answer.'
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
            <CmsLink
              href={localizePath(cmsPage?.heroPrimaryCtaUrl || '/contact', loc)}
              className="px-5 py-2.5 bg-white text-[#102B3B] font-bold text-xs sm:text-sm rounded-md hover:bg-slate-100 transition-colors shadow-xs text-center flex-1 md:flex-none"
            >
              {pick(cmsPage?.heroPrimaryCtaLabelFr, cmsPage?.heroPrimaryCtaLabelEn, loc) ||
                tt('Demander une démo', 'Request a demo')}
            </CmsLink>
            <a
              href={`https://wa.me/${whatsappDigits}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-5 py-2.5 bg-transparent border border-white text-white font-semibold text-xs sm:text-sm rounded-md hover:bg-white/10 transition-colors text-center flex-1 md:flex-none"
            >
              WhatsApp {whatsappDisplay}
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
