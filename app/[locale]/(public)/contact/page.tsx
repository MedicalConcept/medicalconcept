import type { Metadata } from 'next';
import { Suspense } from 'react';
import { redirect } from '@/i18n/navigation';
import { Link } from '@/i18n/navigation';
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
import { CmsExtraBlocks } from '@/components/entity/cms-page';
import { SocialIcon } from '@/components/common/social-icons';
import {
  getAllProducts,
  getBrands,
  getContact,
  getPageBySystemKey,
  getProfessions,
} from '@/lib/queries';
import { pick } from '@/lib/i18n/pick';
import type { AppLocale } from '@/i18n/routing';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Json = Record<string, any>;

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const page = await getPageBySystemKey('contact');
  const loc = locale as AppLocale;
  return {
    title: page ? pick(page.titleFr, page.titleEn, loc) : 'Contact',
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

const FALLBACK_PROFESSION_OPTIONS = [
  { value: 'Kinésithérapeute', label: 'Kinésithérapeute' },
  { value: 'Médecin / Traumatologue', label: 'Médecin / Traumatologue' },
  { value: 'Nutritionniste / Diététicien', label: 'Nutritionniste / Diététicien' },
  { value: 'Esthéticienne / Centre esthétique', label: 'Esthéticienne / Centre esthétique' },
  { value: 'Salle de sport / Préparateur physique', label: 'Salle de sport / Préparateur physique' },
];

const PROFESSION_EN_LABELS: Record<string, string> = {
  'Kinésithérapeute': 'Physiotherapist',
  'Médecin / Traumatologue': 'Physician / Traumatologist',
  'Nutritionniste / Diététicien': 'Nutritionist / Dietitian',
  'Esthéticienne / Centre esthétique': 'Aesthetician / Aesthetic clinic',
  'Salle de sport / Préparateur physique': 'Gym / Strength & conditioning coach',
};

function ContactSkeleton() {
  return (
    <section className="max-w-7xl mx-auto px-4 md:px-8 py-10 md:py-12">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12">
        <div className="lg:col-span-5 space-y-4">
          <div className="h-8 w-40 rounded-lg bg-slate-100 animate-pulse" />
          <div className="h-64 rounded-2xl bg-slate-100 animate-pulse" />
          <div className="h-48 rounded-xl bg-slate-100 animate-pulse" />
        </div>
        <div className="lg:col-span-7">
          <div className="h-[560px] rounded-2xl bg-slate-100 animate-pulse" />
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
  const tt = (fr: string, en: string) => (isEn ? en : fr);

  const cmsPage = await getPageBySystemKey('contact');

  const heroTitle =
    pick(cmsPage?.titleFr, cmsPage?.titleEn, loc)?.trim() ||
    tt('Contact, démonstrations et demandes de devis', 'Contact, demonstrations & quote requests');
  const heroSubtitle =
    pick(cmsPage?.subtitleFr, cmsPage?.subtitleEn, loc)?.trim() ||
    tt(
      'Une démonstration showroom, un devis ou une étude d’équipement : précisez votre besoin, notre équipe commerciale vous rappelle rapidement.',
      'Whether you need a showroom demo, a quote, or an equipment consultation: tell us what you need and our sales team will get back to you promptly.'
    );
  const heroBadge = pick(cmsPage?.heroBadgeFr, cmsPage?.heroBadgeEn, loc);

  return (
    <div className="bg-white min-h-screen">
      {/* Hero — static, prerendered */}
      <section className="bg-[#f4f8fa] py-8 md:py-12 border-b border-slate-200/60 overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 md:px-8 space-y-4">
          <nav className="text-xs text-[#007DA5] font-medium flex items-center gap-1.5">
            <Link href="/" className="hover:underline">{tt('Accueil', 'Home')}</Link>
            <span className="text-slate-400">·</span>
            <span className="text-slate-600">{tt('Contact et SAV', 'Contact & Support')}</span>
          </nav>
          <div className="max-w-3xl space-y-3">
            {heroBadge && (
              <div className="inline-flex items-center gap-2 text-xs font-bold text-[#007DA5] uppercase tracking-wider">
                {heroBadge}
              </div>
            )}
            <h1 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#102B3B] tracking-tight text-balance">
              {heroTitle}
            </h1>
            <p className="text-sm sm:text-base text-slate-600 leading-relaxed">{heroSubtitle}</p>
          </div>
        </div>
      </section>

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
  const tt = (fr: string, en: string) => (isEn ? en : fr);
  const sp = await searchParams;

  const subject = typeof sp.subject === 'string' ? sp.subject : undefined;
  const type = typeof sp.type === 'string' ? sp.type : undefined;
  if (subject === 'sav' || type === 'sav') {
    redirect({
      href: { pathname: '/warranty', hash: 'formulaire-sav' } as never,
      locale,
    });
  }

  const param = (v: string | string[] | undefined, max: number) =>
    typeof v === 'string' && v.trim() ? v.trim().slice(0, max) : undefined;
  const defaultDevice = param(sp.device, 140);
  const defaultProfession = param(sp.profession, 120);
  const typeParam = param(sp.type, 20);
  const defaultRequestType =
    typeParam === 'demo' ? 'Une démonstration' : typeParam === 'quote' ? 'Un devis' : undefined;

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
      : FALLBACK_PROFESSION_OPTIONS.map((o) => ({
          value: o.value,
          label: isEn ? PROFESSION_EN_LABELS[o.value] ?? o.label : o.label,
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
          className="prose prose-slate max-w-none bg-[#f8fbfd] rounded-2xl border border-slate-200/80 p-6"
          dangerouslySetInnerHTML={{ __html: bodyHtml }}
        />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
        {/* Left column */}
        <div className="lg:col-span-5 space-y-6">
          <div className="space-y-4">
            <h2 className="text-xl font-bold text-[#102B3B]">{tt('Nous joindre', 'Reach us')}</h2>
            <div className="space-y-3 text-sm leading-relaxed text-slate-700">
              <div className="flex items-center gap-3 min-h-[40px]">
                <span className="w-9 h-9 rounded-lg bg-emerald-50 text-[#25D366] flex items-center justify-center shrink-0 border border-emerald-100 shadow-xs">
                  <MessageCircle className="w-4 h-4" />
                </span>
                <a
                  href={`https://wa.me/${whatsappDigits}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-[#007DA5] font-semibold hover:underline"
                >
                  {whatsappDisplay}
                </a>
              </div>
              <div className="flex items-center gap-3 min-h-[40px]">
                <span className="w-9 h-9 rounded-lg bg-sky-50 text-[#007DA5] flex items-center justify-center shrink-0 border border-sky-100 shadow-xs">
                  <Phone className="w-4 h-4" />
                </span>
                <a href={`tel:${phoneHref}`} className="text-[#007DA5] font-semibold hover:underline">
                  {phoneDisplay}
                </a>
              </div>
              <div className="flex items-center gap-3 min-h-[40px]">
                <span className="w-9 h-9 rounded-lg bg-sky-50 text-[#007DA5] flex items-center justify-center shrink-0 border border-sky-100 shadow-xs">
                  <Mail className="w-4 h-4" />
                </span>
                <a href={`mailto:${email}`} className="text-[#007DA5] font-semibold hover:underline break-all">
                  {email}
                </a>
              </div>
              <div className="flex items-start gap-3 pt-0.5">
                <span className="w-9 h-9 rounded-lg bg-sky-50 text-[#007DA5] flex items-center justify-center shrink-0 border border-sky-100 shadow-xs mt-0.5">
                  <MapPin className="w-4 h-4" />
                </span>
                <div className="text-slate-700 font-medium text-sm">
                  <span className="font-semibold text-slate-900 block">{tt('Adresse :', 'Address:')}</span>
                  {addressText}
                </div>
              </div>
              {hoursText && (
                <div className="flex items-start gap-3 pt-0.5">
                  <span className="w-9 h-9 rounded-lg bg-sky-50 text-[#007DA5] flex items-center justify-center shrink-0 border border-sky-100 shadow-xs mt-0.5">
                    <Clock className="w-4 h-4" />
                  </span>
                  <div className="text-slate-700 font-medium text-sm">
                    <span className="font-semibold text-slate-900 block">{tt('Horaires :', 'Hours:')}</span>
                    {hoursText}
                  </div>
                </div>
              )}

              <div className="pt-3 border-t border-slate-100 flex flex-wrap gap-2.5">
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
                  className="inline-flex items-center gap-2 min-h-[40px] px-3.5 py-2 rounded-lg bg-pink-50 border border-pink-100 text-[#E4405F] text-sm font-semibold hover:bg-pink-100 transition-colors shadow-2xs"
                >
                  <SocialIcon id="instagram" />
                  <span>Instagram</span>
                </a>
                <a
                  href={facebookUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 min-h-[40px] px-3.5 py-2 rounded-lg bg-blue-50 border border-blue-100 text-[#1877F2] text-sm font-semibold hover:bg-blue-100 transition-colors shadow-2xs"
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
                    className="inline-flex items-center gap-2 min-h-[40px] px-3.5 py-2 rounded-lg bg-sky-50 border border-sky-100 text-[#007DA5] text-sm font-semibold hover:bg-sky-100 transition-colors shadow-2xs"
                  >
                    <Globe className="w-4 h-4" />
                    <span>{soc.label}</span>
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Google Maps */}
          <div className="w-full h-64 sm:h-72 rounded-xl overflow-hidden border border-slate-200 shadow-sm">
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
          <div className="bg-[#f0f6f8] rounded-xl p-5 border border-slate-200/60 space-y-3">
            <h3 className="text-sm font-bold text-[#102B3B]">
              {tt('Besoin d’une intervention SAV ou d’un support technique ?', 'Need an after-sales intervention or technical support?')}
            </h3>
            <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
              {tt(
                'Tous nos équipements sont garantis 2 ans. Pour déclarer une panne avec numéro de série, niveau d’urgence et pièce jointe, utilisez notre formulaire dédié de support technique.',
                'All our equipment comes with a 2-year warranty. To report a fault with serial number, urgency level, and attachment, please use our dedicated technical support form.'
              )}
            </p>
            <Link href="/warranty" className="inline-flex items-center gap-1.5 text-sm font-bold text-[#007DA5] hover:underline">
              <span>{tt('Accéder au formulaire SAV', 'Open the SAV support form')}</span>
              <span aria-hidden="true">→</span>
            </Link>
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
