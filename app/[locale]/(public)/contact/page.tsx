import { getT } from '@/i18n/server';
import type { Metadata } from 'next';
import { Suspense } from 'react';
import NextLink from 'next/link';
import { redirect } from 'next/navigation';
import { getPathname } from '@/i18n/navigation';
import {
  Clock,
  Globe,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
} from 'lucide-react';
import sanitizeHtml from 'sanitize-html';
import { ContactForm } from '@/components/contact-form';
import { PageHero } from '@/components/common/page-hero';
import { CmsExtraBlocks } from '@/components/entity/cms-page';
import { SocialIcon } from '@/components/common/social-icons';
import {
  getAllProducts,
  getBrands,
  getContact,
  getPageBySystemKey,
  getProfessions,
} from '@/lib/queries';
import { pageTitle } from '@/lib/page-title';
import { pick } from '@/lib/i18n/pick';
import type { AppLocale } from '@/i18n/routing';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Json = Record<string, any>;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const page = await getPageBySystemKey('contact');
  const loc = locale as AppLocale;
  return {
    title: pageTitle(page ? pick(page.titleFr, page.titleEn, loc) : 'Contact'),
    description: page ? pick(page.subtitleFr, page.subtitleEn, loc) || undefined : undefined,
  };
}

const FALLBACK_DEVICE_OPTIONS = [
  { value: 'Human Tecar (HCR 1002 / Synergistic)', label: 'Human Tecar (HCR 1002 / Synergistic)' },
  { value: 'InBody (270 / 370S / 570 / 770 / 970)', label: 'InBody (270 / 370S / 570 / 770 / 970)' },
  { value: 'Omeoenergetica (K4 Dual)', label: 'Omeoenergetica (K4 Dual)' },
  { value: 'Zamar Care (Cryo-compression)', label: 'Zamar Care (Cryo-compression)' },
  { value: 'Mad-Up (BFR Connecté)', label: 'Mad-Up (BFR Connecté)' },
  { value: "Lojer (Tables d'examen)", label: "Lojer (Tables d'examen)" },
];

/** Stored values stay in French for the team; labels are in contact.fallbackProfessions. */
const FALLBACK_PROFESSIONS = [
  { value: 'Kinésithérapeute', key: 'physiotherapist' },
  { value: 'Médecin / Traumatologue', key: 'physician' },
  { value: 'Nutritionniste / Diététicien', key: 'nutritionist' },
  { value: 'Esthéticienne / Centre esthétique', key: 'aesthetician' },
  { value: 'Salle de sport / Préparateur physique', key: 'gym' },
] as const;

function ContactSkeleton() {
  return (
    <section className="max-w-7xl mx-auto px-4 md:px-8 py-10 md:py-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        <div className="lg:col-span-5 space-y-4">
          <div className="h-8 w-40 rounded-lg bg-muted animate-pulse" />
          <div className="h-64 rounded-2xl bg-muted animate-pulse" />
          <div className="h-48 rounded-xl bg-muted animate-pulse" />
        </div>
        <div className="lg:col-span-7">
          <div className="h-[560px] rounded-2xl bg-muted animate-pulse" />
        </div>
      </div>
    </section>
  );
}

export default async function ContactPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale } = await params;
  const loc = locale as AppLocale;
  const isEn = loc === 'en';
  const t = await getT(loc);

  const cmsPage = await getPageBySystemKey('contact');

  const heroTitle =
    pick(cmsPage?.titleFr, cmsPage?.titleEn, loc)?.trim() ||
    t('contact.contactDemonstrationsQuoteRequests');
  const heroSubtitle =
    pick(cmsPage?.subtitleFr, cmsPage?.subtitleEn, loc)?.trim() ||
    t('contact.whetherYouNeedShowroomDemo');
  const heroBadge = pick(cmsPage?.heroBadgeFr, cmsPage?.heroBadgeEn, loc);

  return (
    <div className="bg-surface min-h-screen">
      {/* Hero — static, prerendered */}
      <PageHero
        badge={heroBadge}
        title={heroTitle}
        subtitle={heroSubtitle}
        crumbs={[
          { label: t('common.home'), href: '/' },
          { label: t('contact.contactSupport') },
        ]}
      />

      {/* Dynamic section — reads searchParams (prefill + SAV redirect), streams in */}
      <Suspense fallback={<ContactSkeleton />}>
        <ContactDynamic searchParams={searchParams} locale={loc} isEn={isEn} />
      </Suspense>
    </div>
  );
}

async function ContactDynamic({
  searchParams,
  locale,
  isEn,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
  locale: AppLocale;
  isEn: boolean;
}) {
  const t = await getT(locale);
  const sp = await searchParams;
  // next-intl drops the hash from pathname objects, so it is appended here.
  const savFormHref = `${getPathname({ href: '/warranty', locale })}#formulaire-sav`;

  const subject = typeof sp.subject === 'string' ? sp.subject : undefined;
  const type = typeof sp.type === 'string' ? sp.type : undefined;
  if (subject === 'sav' || type === 'sav') {
    redirect(savFormHref);
  }

  const param = (v: string | string[] | undefined, max: number) =>
    typeof v === 'string' && v.trim() ? v.trim().slice(0, max) : undefined;
  const defaultDevice = param(sp.device, 140);
  const defaultProfession = param(sp.profession, 120);
  const typeParam = param(sp.type, 20);
  const defaultRequestType =
    typeParam === 'demo' ? 'Une démonstration' : typeParam === 'quote' ? 'Un devis' : typeParam === 'brochure' ? 'Une brochure' : undefined;

  const [cmsPage, contact, professions, brands, products] = await Promise.all([
    getPageBySystemKey('contact'),
    getContact(),
    getProfessions(),
    getBrands(),
    getAllProducts(),
  ]);

  const whatsappDigits = String(contact?.whatsapp || '21658866619').replace(/\D/g, '') || '21658866619';
  const whatsappDisplay = contact?.whatsappDisplay || '+216 58 866 619';
  const phoneHref = String(contact?.phone || '+21631533605').replace(/\s+/g, '');
  const phoneDisplay = contact?.phoneFormatted || '+216 31 533 605';
  const email = contact?.email || 'contact@medicalconcept.tn';
  const addressText =
    pick(contact?.addressFr, contact?.addressEn, locale)?.trim() ||
    'Av. Fattouma Bourguiba, Complexe Golf Center, Bloc C, App C2-3, 2036 La Soukra – Tunis';
  const hoursText = pick(contact?.hoursFr, contact?.hoursEn, locale)?.trim() || '';
  const mapEmbedUrl =
    contact?.mapEmbedUrl ||
    'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3191.6307816637986!2d10.243792074520492!3d36.87525556346721!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x12e2cbdb053d6dbd%3A0xa9bfc35675aaf094!2sMedical%20Concept%20Tunisie!5e0!3m2!1sfr!2stn!4v1793032782210!5m2!1sfr!2stn';

  const activeSocials = ((contact?.socialAccounts ?? []) as Json[])
    .filter((s) => s.active)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  const socialUrl = (id: string) => activeSocials.find((s) => s.id === id)?.url || '';
  const tiktokUrl = socialUrl('tiktok') || 'https://www.tiktok.com/@medicalconcept.tn';
  const instagramUrl = socialUrl('instagram') || 'https://www.instagram.com/medicalconcept.tn/';
  const facebookUrl = socialUrl('facebook') || 'https://www.facebook.com/medicalconcept.tn/';
  const extraSocials = activeSocials.filter(
    (s) => s.id !== 'tiktok' && s.id !== 'instagram' && s.id !== 'facebook'
  );

  const rawBodyHtml = pick(cmsPage?.bodyHtmlFr, cmsPage?.bodyHtmlEn, locale)?.trim() || '';
  const bodyHtml = rawBodyHtml
    ? sanitizeHtml(rawBodyHtml, {
        allowedTags: sanitizeHtml.defaults.allowedTags.concat(['img', 'h1', 'h2', 'span']),
        allowedAttributes: { ...sanitizeHtml.defaults.allowedAttributes, img: ['src', 'alt', 'class'] },
      })
    : '';

  // Form select options — same logic as the legacy ContactForm.
  const professionOptions =
    professions.length > 0
      ? professions.map((p) => ({
          value: p.nameFr,
          label: isEn ? p.nameEn || p.nameFr : p.nameFr,
        }))
      : FALLBACK_PROFESSIONS.map((o) => ({
          value: o.value,
          label: t(`contact.fallbackProfessions.${o.key}`),
        }));
  if (defaultProfession && !professionOptions.some((o) => o.value === defaultProfession)) {
    professionOptions.unshift({ value: defaultProfession, label: defaultProfession });
  }

  const deviceOptions =
    brands.length > 0
      ? brands.map((b) => {
          const brandProds = products
            .filter((p) => p.brandId === b.id)
            .slice(0, 4)
            .map((p) => (isEn ? p.nameEn || p.nameFr : p.nameFr));
          return {
            value: b.name,
            label: brandProds.length > 0 ? `${b.name} (${brandProds.join(' / ')})` : b.name,
          };
        })
      : FALLBACK_DEVICE_OPTIONS;
  if (defaultDevice && !deviceOptions.some((o) => o.value === defaultDevice)) {
    deviceOptions.unshift({ value: defaultDevice, label: defaultDevice });
  }

  return (
    <section className="max-w-7xl mx-auto px-4 md:px-8 py-10 md:py-12 overflow-hidden space-y-12">
      {bodyHtml && (
        <div
          className="prose prose-slate max-w-none bg-soft rounded-2xl border border-line/80 p-6"
          dangerouslySetInnerHTML={{ __html: bodyHtml }}
        />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left column */}
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-heading">{t('contact.reachUs')}</h2>
            <div className="space-y-3 text-sm leading-relaxed text-ink">
              <div className="flex items-center gap-3 min-h-[40px]">
                <span className="w-9 h-9 rounded-lg bg-emerald-50 text-[#25D366] flex items-center justify-center shrink-0 border border-emerald-100 shadow-xs">
                  <MessageCircle className="w-4 h-4" />
                </span>
                <a
                  href={`https://wa.me/${whatsappDigits}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-brand font-semibold hover:underline"
                >
                  {whatsappDisplay}
                </a>
              </div>
              <div className="flex items-center gap-3 min-h-[40px]">
                <span className="w-9 h-9 rounded-lg bg-sky-50 text-brand flex items-center justify-center shrink-0 border border-sky-100 shadow-xs">
                  <Phone className="w-4 h-4" />
                </span>
                <a href={`tel:${phoneHref}`} className="text-brand font-semibold hover:underline">
                  {phoneDisplay}
                </a>
              </div>
              <div className="flex items-center gap-3 min-h-[40px]">
                <span className="w-9 h-9 rounded-lg bg-sky-50 text-brand flex items-center justify-center shrink-0 border border-sky-100 shadow-xs">
                  <Mail className="w-4 h-4" />
                </span>
                <a href={`mailto:${email}`} className="text-brand font-semibold hover:underline break-all">
                  {email}
                </a>
              </div>
              <div className="flex items-start gap-3 pt-0.5">
                <span className="w-9 h-9 rounded-lg bg-sky-50 text-brand flex items-center justify-center shrink-0 border border-sky-100 shadow-xs mt-0.5">
                  <MapPin className="w-4 h-4" />
                </span>
                <div className="text-ink font-medium text-sm">
                  <span className="font-semibold text-ink-strong block">{t('contact.address')}</span>
                  {addressText}
                </div>
              </div>
              {hoursText && (
                <div className="flex items-start gap-3 pt-0.5">
                  <span className="w-9 h-9 rounded-lg bg-sky-50 text-brand flex items-center justify-center shrink-0 border border-sky-100 shadow-xs mt-0.5">
                    <Clock className="w-4 h-4" />
                  </span>
                  <div className="text-ink font-medium text-sm">
                    <span className="font-semibold text-ink-strong block">{t('contact.hours')}</span>
                    {hoursText}
                  </div>
                </div>
              )}

              <div className="pt-3 border-t border-line-soft flex flex-wrap gap-2.5">
                <a
                  href={tiktokUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 min-h-[40px] px-3.5 py-2 rounded-lg bg-slate-900 border border-slate-800 text-white text-sm font-semibold hover:bg-slate-800 transition-colors shadow-2xs"
                >
                  <SocialIcon id="tiktok" />
                  <span>TikTok</span>
                </a>
                <a
                  href={instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 min-h-[40px] px-3.5 py-2 rounded-lg bg-pink-50 border border-pink-100 text-[#E4405F] text-sm font-semibold hover:bg-pink-100 dark:border-pink-400/30 dark:bg-pink-400/10 dark:text-pink-300 dark:hover:bg-pink-400/20 transition-colors shadow-2xs"
                >
                  <SocialIcon id="instagram" />
                  <span>Instagram</span>
                </a>
                <a
                  href={facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 min-h-[40px] px-3.5 py-2 rounded-lg bg-blue-50 border border-blue-100 text-[#1877F2] text-sm font-semibold hover:bg-blue-100 dark:text-[#7DB3FF] transition-colors shadow-2xs"
                >
                  <SocialIcon id="facebook" />
                  <span>Facebook</span>
                </a>
                {extraSocials.map((soc) => (
                  <a
                    key={soc.id}
                    href={soc.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 min-h-[40px] px-3.5 py-2 rounded-lg bg-sky-50 border border-sky-100 text-brand text-sm font-semibold hover:bg-sky-100 transition-colors shadow-2xs"
                  >
                    <Globe className="w-4 h-4" />
                    <span>{soc.label}</span>
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Google Maps */}
          <div className="w-full h-64 sm:h-72 rounded-xl overflow-hidden border border-line shadow-sm">
            <iframe
              src={mapEmbedUrl}
              width="100%"
              height="100%"
              style={{ border: 0 }}
              allowFullScreen
              loading="lazy"
              referrerPolicy="strict-origin-when-cross-origin"
              title={contact?.companyName || 'Medical Concept Tunisie - La Soukra'}
            />
          </div>

          {/* SAV box */}
          <div className="bg-tint rounded-xl p-5 border border-line/60 space-y-3">
            <h3 className="text-sm font-bold text-heading">
              {t('contact.needAfterSalesInterventionTechnical')}
            </h3>
            <p className="text-xs sm:text-sm text-ink-soft leading-relaxed">
              {t('contact.allEquipmentComes2Year')}
            </p>
            <NextLink href={savFormHref} className="inline-flex items-center gap-1.5 text-sm font-bold text-brand hover:underline">
              <span>{t('contact.openSavSupportForm')}</span>
              <span aria-hidden="true">→</span>
            </NextLink>
          </div>
        </div>

        {/* Right column: form */}
        <div className="lg:col-span-7">
          <ContactForm
            isEn={isEn}
            defaultRequestType={defaultRequestType}
            defaultDevice={defaultDevice}
            defaultProfession={defaultProfession}
            professionOptions={professionOptions}
            deviceOptions={deviceOptions}
            whatsappDigits={whatsappDigits}
            whatsappDisplay={whatsappDisplay}
            phoneHref={phoneHref}
            phoneDisplay={phoneDisplay}
          />
        </div>
      </div>

      {cmsPage?.blocks && <CmsExtraBlocks blocks={cmsPage.blocks} locale={locale} />}
    </section>
  );
}
