import type { Metadata } from 'next';
import { Clock, MessageCircle } from 'lucide-react';
import sanitizeHtml from 'sanitize-html';
import { Link } from '@/i18n/navigation';
import { CmsLink } from '@/components/cms-link';
import { PageHero } from '@/components/common/page-hero';
import { CmsExtraBlocks } from '@/components/entity/cms-page';
import { getBrands, getContact, getPageBySystemKey, getSettings } from '@/lib/queries';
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
    title: page ? pick(page.titleFr, page.titleEn, loc) : 'À propos',
    description: page ? pick(page.subtitleFr, page.subtitleEn, loc) || undefined : undefined,
  };
}

export default async function AboutPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const loc = locale as AppLocale;
  const isEn = loc === 'en';
  const tt = (fr: string, en: string) => (isEn ? en : fr);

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
    tt(
      `Medical Concept, le partenaire technologique des professionnels de santé depuis ${foundedYear}`,
      `Medical Concept, the technology partner for healthcare professionals since ${foundedYear}`
    );
  const heroSubtitle =
    pick(cmsPage?.subtitleFr, cmsPage?.subtitleEn, loc)?.trim() ||
    tt(
      'Nous sélectionnons des marques internationales, nous les distribuons en exclusivité en Tunisie et nous accompagnons nos clients de la démonstration au service après-vente.',
      'We curate world-leading manufacturers, distribute them exclusively in Tunisia, and support our clients from initial demonstration through after-sales care.'
    );
  const heroBadge = pick(cmsPage?.heroBadgeFr, cmsPage?.heroBadgeEn, loc);

  const hoursTitle =
    pick(contact?.hoursFr, contact?.hoursEn, loc)?.trim() ||
    tt('Du Lundi au Vendredi : 08h30 - 17h30', 'Monday to Friday: 08:30 AM – 05:30 PM');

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
    tt('Demander une démo', 'Request a demo');

  return (
    <div className="space-y-12 sm:space-y-16 pb-0">
      {/* Hero */}
      <PageHero
        badge={heroBadge}
        title={heroTitle}
        subtitle={heroSubtitle}
        crumbs={[
          { label: tt('Accueil', 'Home'), href: '/' },
          { label: tt('À propos', 'About') },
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
              {tt('Notre engagement', 'Our commitment')}
            </h2>
            <Link
              href="/why-us"
              className="text-sm font-semibold text-[#007DA5] hover:text-[#005f7e] inline-flex items-center gap-1 min-h-[36px] transition-colors"
            >
              <span>{tt('Pourquoi nous choisir', 'Why choose us')}</span>
              <span>→</span>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-xl border-t-4 border-t-[#007DA5] border-x border-b border-slate-200/80 p-6 shadow-xs">
              <h3 className="text-base sm:text-lg font-bold text-[#102B3B] mb-2">
                {tt('Exclusivité', 'Exclusivity')}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {tt(
                  `Seuls distributeurs de nos ${officialBrands} marques en Tunisie : un interlocuteur unique pour les pièces, la formation et la garantie.`,
                  `Exclusive distributors of our ${officialBrands} brands in Tunisia: one single point of contact for spare parts, training, and warranty.`
                )}
              </p>
            </div>

            <div className="bg-white rounded-xl border-t-4 border-t-[#007DA5] border-x border-b border-slate-200/80 p-6 shadow-xs">
              <h3 className="text-base sm:text-lg font-bold text-[#102B3B] mb-2">
                {tt('Proximité', 'Proximity')}
              </h3>
              <p className="text-sm text-slate-600 leading-relaxed">
                {tt(
                  'Démonstration dans votre établissement, formation incluse, SAV le jour même ou sous 24 h.',
                  'On-site demos at your facility, included clinical training, same-day or under 24h after-sales response.'
                )}
              </p>
            </div>

            <div className="bg-white rounded-xl border-t-4 border-t-[#007DA5] border-x border-b border-slate-200/80 p-6 shadow-xs flex flex-col justify-between">
              <div>
                <h3 className="text-base sm:text-lg font-bold text-[#102B3B] mb-2">
                  {tt('Présence sur le terrain', 'Field Presence')}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {tt('50 congrès, salons et événements depuis 2024.', '50 congresses, trade shows and clinical events since 2024.')}
                </p>
              </div>
              <div className="pt-2 mt-auto">
                <Link
                  href="/events"
                  className="text-sm font-semibold text-[#007DA5] underline hover:text-[#005f7e] inline-flex items-center min-h-[36px] transition-colors"
                >
                  {tt('Nos prochains événements', 'Upcoming events')}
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
                {tt('Notre équipe', 'Our team')}
              </h2>
              <p className="text-[15px] sm:text-base text-slate-600 leading-relaxed">
                {tt(
                  "Une équipe à taille humaine, basée à La Soukra. La direction et l'équipe commerciale vous conseillent et organisent les démonstrations. Notre service technique installe les équipements, forme vos équipes et assure le SAV. Notre équipe marketing accompagne nos clients sur les réseaux sociaux.",
                  'A responsive, human-scale team based in La Soukra. Management and sales advisors guide you and arrange on-site demos. Our technical engineering department handles installation, hands-on staff training, and after-sales service, while our marketing team supports our clients across social media.'
                )}
              </p>
            </div>

            <div className="lg:col-span-6">
              <div className="overflow-hidden rounded-2xl border border-slate-200/90 shadow-md bg-white">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={teamImageSrc}
                  alt={tt("L'équipe Medical Concept au showroom de La Soukra", 'The Medical Concept team at the La Soukra showroom')}
                  className="w-full h-auto object-cover"
                />
              </div>
            </div>
          </div>
        </section>

        {/* Map */}
        <section className="w-full" aria-label={tt('Localisation du showroom Medical Concept à La Soukra', 'Medical Concept La Soukra showroom location')}>
          <div className="w-full h-72 sm:h-80 md:h-96 rounded-2xl overflow-hidden border border-slate-200/80 shadow-sm bg-white">
            <iframe
              src={mapEmbedUrl}
              width="100%"
              height="100%"
              className="w-full h-full border-0 block"
              allowFullScreen
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
              title={tt('Medical Concept Tunisie - La Soukra', 'Medical Concept Tunisia - La Soukra')}
            />
          </div>
        </section>

        {/* Hours */}
        <section className="bg-white rounded-2xl border border-slate-200/80 p-6 sm:p-8 shadow-xs">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-bold text-[#007DA5]">
                <Clock className="w-4 h-4 shrink-0" />
                <span>{tt('Horaires de travail & Showroom', 'Opening Hours & Showroom')}</span>
              </div>
              <h3 className="text-xl sm:text-2xl font-extrabold text-[#102B3B] tracking-tight">{hoursTitle}</h3>
              <p className="text-sm text-slate-600 leading-relaxed max-w-2xl">
                {tt(
                  'Nos équipes de vente, de conseil et notre support technique vous accueillent dans notre showroom de La Soukra et restent joignables en continu.',
                  'Our sales, advisory, and technical engineering teams welcome you to our La Soukra showroom and remain continuously reachable.'
                )}
              </p>
            </div>
            <div className="shrink-0">
              <Link
                href="/contact"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#007DA5] hover:bg-[#006687] text-white font-bold text-sm transition-colors shadow-sm"
              >
                <span>{tt('Nous rendre visite', 'Visit our showroom')}</span>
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
              {tt('Venez nous rencontrer à La Soukra', 'Come meet us in La Soukra')}
            </h2>
            <p className="text-white/95 text-sm sm:text-base">
              {tt('Démonstration sur rendez-vous dans nos locaux.', 'Private demonstrations by appointment at our showroom.')}
            </p>
          </div>
          <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center justify-center gap-3 w-full sm:w-auto">
            <CmsLink
              href={localizePath(primaryCtaUrl, loc)}
              className="w-full sm:w-auto bg-white text-[#007DA5] font-bold text-sm sm:text-base px-6 py-3 min-h-[44px] rounded-lg hover:bg-slate-50 transition-all shadow-sm inline-flex items-center justify-center"
            >
              {primaryCtaLabel}
            </CmsLink>
            <a
              href={`https://wa.me/${whatsappDigits}?text=${encodeURIComponent(
                tt(
                  'Bonjour Medical Concept, je souhaite prendre rendez-vous pour une démonstration dans vos locaux à La Soukra.',
                  'Hello Medical Concept, I would like to book an appointment for a demo at your La Soukra showroom.'
                )
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto border border-white/60 bg-[#006687] text-white font-bold text-sm sm:text-base px-6 py-3 min-h-[44px] rounded-lg hover:bg-[#005a77] transition-colors inline-flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-5 h-5 text-emerald-300" />
              <span>{whatsappDisplay}</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
