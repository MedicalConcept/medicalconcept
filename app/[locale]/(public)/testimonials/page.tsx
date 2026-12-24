import type { Metadata } from 'next';
import sanitizeHtml from 'sanitize-html';
import { Award, Clock, CreditCard, Quote, ShieldCheck } from 'lucide-react';
import { CmsLink } from '@/components/cms-link';
import { PageHero } from '@/components/common/page-hero';
import { CmsExtraBlocks } from '@/components/entity/cms-page';
import { getContact, getPageBySystemKey, getReferences, getSettings } from '@/lib/queries';
import { pick } from '@/lib/i18n/pick';
import { localizePath } from '@/lib/i18n/paths';
import type { AppLocale } from '@/i18n/routing';

// CMS quoteEn fields are French copies in the legacy data — proper EN
// translations for the known partners, ported from the legacy page.
const EN_PARTNER_TRANSLATIONS: Record<
  string,
  { category: string; location: string; quote: string; representative: string }
> = {
  'Hôpital Militaire Principal d’Instruction de Tunis': {
    category: 'Clinic & Hospital',
    location: 'Tunis',
    quote:
      'The precision of the InBody BWA 2.0 in intensive care and the robustness of Lojer equipment meet our strictest clinical standards.',
    representative: 'Prof. M. Ben Salem — Head of Department',
  },
  'Espérance Sportive de Tunis (EST)': {
    category: 'Elite Sports',
    location: 'Parc B, Tunis',
    quote:
      'Combining Humantecar with Zamar cryotherapy helps our professional players recover twice as fast between Champions League fixtures.',
    representative: 'EST Pro Medical Staff',
  },
  'Clinique Pasteur': {
    category: 'Clinic',
    location: 'Tunis',
    quote:
      'An exemplary, reliable partner with responsive after-sales support and rigorous clinical training.',
    representative: 'Dr. S. Karray — Medical Direction',
  },
  'Fédération Tunisienne de Football (FTF)': {
    category: 'Elite Sports',
    location: 'Tunis',
    quote:
      'Our national squads benefit from the world’s most advanced return-to-play and diagnostic protocols.',
    representative: 'Federal Medical Commission',
  },
  'Clinique Internationale Hannibal': {
    category: 'Clinic',
    location: 'Les Berges du Lac 2',
    quote:
      'Post-operative care with Zamar thermo-cryotherapy has transformed patient comfort in our orthopedic department.',
    representative: 'Orthopedic Surgery Department',
  },
  'Centre de Rééducation & Traumatologie du Sport Ennasr': {
    category: 'Rehab Center',
    location: 'Ennasr 2, Tunis',
    quote:
      'The Manuthera 242 table and Tecar therapy propelled our clinic to the forefront of manual therapy nationwide.',
    representative: 'M. T. Trabelsi — Lead Physiotherapist',
  },
  'Club Africain (CA)': {
    category: 'Elite Sports',
    location: 'Tunis',
    quote:
      'Medical Concept technologies support our daily preparation and rapid rehabilitation for our professional squads.',
    representative: 'Dr. M. Gharbi — Club Physician',
  },
  'Institut de Beauté & Minceur Prestige Médical': {
    category: 'Nutrition & Wellness',
    location: 'La Marsa, Tunis',
    quote:
      'Omeoenergetica delivers visible tightening results from the very first session. Our premium clientele is delighted.',
    representative: 'Mrs. N. Chaouch — Director',
  },
};

interface Testimonial {
  name: string;
  category: string;
  location: string;
  installedBrands: string[];
  quote: string;
  representative: string;
  year: string;
  featured: boolean;
  avatarUrl?: string;
}

// Literal class names so Tailwind picks them up; rotated per card until CMS
// avatars (logoUrl/imageUrl) are populated.
const AVATAR_COLORS = [
  'bg-[#007DA5]',
  'bg-cyan-600',
  'bg-teal-600',
  'bg-sky-600',
  'bg-blue-700',
  'bg-indigo-600',
];

function initialsOf(value: string): string {
  const words = value.split(/[^A-Za-zÀ-ÿ]+/).filter(Boolean);
  return words.slice(0, 2).map((w) => w[0].toUpperCase()).join('') || '—';
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const page = await getPageBySystemKey('references-overview');
  const loc = locale as AppLocale;
  return {
    title: page ? pick(page.titleFr, page.titleEn, loc) : 'Témoignages',
    description: page ? pick(page.subtitleFr, page.subtitleEn, loc) || undefined : undefined,
  };
}

export default async function TestimonialsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const loc = locale as AppLocale;
  const isEn = loc === 'en';
  const tt = (fr: string, en: string) => (isEn ? en : fr);

  const [cmsPage, settings, contact, references] = await Promise.all([
    getPageBySystemKey('references-overview'),
    getSettings(),
    getContact(),
    getReferences(),
  ]);

  const equippedCount = String(settings?.equippedProfessionals || '850+');
  const whatsappDigits = String(contact?.whatsapp || '21658866619').replace(/\D/g, '') || '21658866619';
  const whatsappDisplay = contact?.whatsappDisplay || '+216 58 866 619';

  const heroTitle =
    pick(cmsPage?.titleFr, cmsPage?.titleEn, loc)?.trim() ||
    tt('Ils nous font confiance', 'Trusted by leading professionals');
  const heroSubtitle =
    pick(cmsPage?.subtitleFr, cmsPage?.subtitleEn, loc)?.trim() ||
    tt(
      `Plus de ${equippedCount} cliniques, hôpitaux, centres de rééducation, clubs sportifs d'élite et praticiens équipés par Medical Concept partout en Tunisie.`,
      `Over ${equippedCount} clinics, hospitals, rehabilitation centers, elite sports clubs, and practitioners equipped by Medical Concept across Tunisia.`
    );
  const heroBadge = pick(cmsPage?.heroBadgeFr, cmsPage?.heroBadgeEn, loc);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const testimonials: Testimonial[] = references.map((r: any) => {
    const tr = isEn ? EN_PARTNER_TRANSLATIONS[r.name] : undefined;
    return {
      name: r.name,
      category: tr?.category ?? pick(r.categoryFr, r.categoryEn, loc),
      location: tr?.location ?? r.location ?? '',
      installedBrands: Array.isArray(r.installedBrands) ? r.installedBrands : [],
      quote: tr?.quote ?? pick(r.quoteFr, r.quoteEn, loc),
      representative: tr?.representative ?? pick(r.representativeFr, r.representativeEn, loc),
      year: r.year || '2024',
      featured: Boolean(r.featured),
      avatarUrl:
        r.logoUrl && r.logoUrl !== '-' ? r.logoUrl : r.imageUrl || undefined,
    };
  });

  // Featured testimonial: CMS-flagged first, otherwise the first item.
  const featured = testimonials.find((t) => t.featured) ?? testimonials[0] ?? null;
  const rest = testimonials.filter((t) => t !== featured);

  const rawBodyHtml = pick(cmsPage?.bodyHtmlFr, cmsPage?.bodyHtmlEn, loc)?.trim() || '';
  const bodyHtml = rawBodyHtml
    ? sanitizeHtml(rawBodyHtml, {
        allowedTags: sanitizeHtml.defaults.allowedTags.concat(['img', 'h1', 'h2', 'span']),
        allowedAttributes: { ...sanitizeHtml.defaults.allowedAttributes, img: ['src', 'alt', 'class'] },
      })
    : '';

  return (
    <div className="min-h-screen bg-white">
      {/* Hero */}
      <PageHero
        badge={heroBadge}
        title={heroTitle}
        subtitle={heroSubtitle}
        crumbs={[
          { label: tt('Accueil', 'Home'), href: '/' },
          { label: tt('Témoignages', 'Testimonials') },
        ]}
      />

      <div className="max-w-7xl mx-auto px-4 md:px-8 py-10 md:py-14 space-y-14 overflow-x-clip">
        {bodyHtml && (
          <div
            className="prose prose-slate max-w-none bg-[#F8FAFC] rounded-2xl border border-slate-200/80 p-6"
            dangerouslySetInnerHTML={{ __html: bodyHtml }}
          />
        )}

        {/* Featured testimonial */}
        {featured && (
          <figure className="relative bg-[#F8FAFC] border border-slate-200/80 rounded-3xl px-6 py-10 sm:px-12 sm:py-14 overflow-hidden">
            <Quote className="absolute -top-4 -left-2 w-24 h-24 text-[#007DA5]/10 rotate-180" aria-hidden />
            <blockquote className="relative max-w-3xl">
              <p className="text-xl sm:text-2xl font-medium text-[#102B3B] leading-snug tracking-tight">
                {isEn ? `"${featured.quote}"` : `« ${featured.quote} »`}
              </p>
            </blockquote>
            <figcaption className="relative mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
              <span className="font-bold text-[#102B3B]">{featured.name}</span>
              <span className="text-slate-500">
                {featured.representative}
                {featured.location ? ` · ${featured.location}` : ''}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-sky-50 border border-sky-100 text-[#007DA5] text-[11px] font-bold uppercase tracking-wide">
                {featured.category}
              </span>
            </figcaption>
          </figure>
        )}

        {/* Testimonial grid — quote-first cards */}
        {rest.length > 0 && (
          <div>
            <h2 className="text-2xl font-extrabold text-[#102B3B] mb-6">
              {tt('Ils nous font confiance', 'They trust us')}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {rest.map((t, idx) => (
                <figure
                  key={t.name}
                  className="bg-white rounded-2xl border border-slate-200/90 p-6 flex flex-col shadow-xs hover:shadow-md hover:border-[#007DA5]/40 transition-all duration-300"
                >
                  <Quote className="w-7 h-7 text-[#007DA5]/30 mb-3" aria-hidden />
                  <blockquote className="flex-1">
                    <p className="text-[15px] text-slate-700 leading-relaxed">
                      {isEn ? `"${t.quote}"` : `« ${t.quote} »`}
                    </p>
                  </blockquote>
                  <figcaption className="mt-5 flex items-center gap-3 pt-4 border-t border-slate-100">
                    {t.avatarUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={t.avatarUrl}
                        alt={t.name}
                        className="h-10 w-10 shrink-0 rounded-full border border-slate-200 object-cover"
                      />
                    ) : (
                      <span
                        className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-extrabold text-white shadow-sm ${AVATAR_COLORS[idx % AVATAR_COLORS.length]}`}
                        aria-hidden
                      >
                        {initialsOf(t.representative)}
                      </span>
                    )}
                    <span className="min-w-0">
                      <span className="block truncate font-bold text-[#102B3B] text-sm">{t.name}</span>
                      <span className="block truncate text-xs text-slate-500">
                        {t.representative}
                        {t.location ? ` · ${t.location}` : ''}
                      </span>
                    </span>
                    {t.installedBrands.length > 0 && (
                      <span className="ml-auto shrink-0 text-[11px] text-slate-400 text-right">
                        {t.installedBrands.slice(0, 2).join(' · ')}
                      </span>
                    )}
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        )}

        {/* Guarantees */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-[#F8FAFC] rounded-xl border border-slate-200/80 p-5">
            <div className="flex items-center gap-2 mb-1 text-[#007DA5]">
              <ShieldCheck className="w-5 h-5" />
              <h4 className="font-bold text-[#102B3B] text-base">{tt('Garantie 2 ans', '2-year warranty')}</h4>
            </div>
            <p className="text-[13px] text-slate-600 font-medium">{tt('Sur tous nos équipements', 'On all our equipment')}</p>
          </div>

          <div className="bg-[#F8FAFC] rounded-xl border border-slate-200/80 p-5">
            <div className="flex items-center gap-2 mb-1 text-[#007DA5]">
              <Clock className="w-5 h-5" />
              <h4 className="font-bold text-[#102B3B] text-base">{tt('SAV sous 24 h', '24h support')}</h4>
            </div>
            <p className="text-[13px] text-slate-600 font-medium">
              {tt('Intervention sous 24 à 48h partout en Tunisie', 'On-site within 24–48h anywhere in Tunisia')}
            </p>
          </div>

          <div className="bg-[#F8FAFC] rounded-xl border border-slate-200/80 p-5">
            <div className="flex items-center gap-2 mb-1 text-[#007DA5]">
              <Award className="w-5 h-5" />
              <h4 className="font-bold text-[#102B3B] text-base">{tt('Formation incluse', 'Training included')}</h4>
            </div>
            <p className="text-[13px] text-slate-600 font-medium">
              {tt('Medical Academy sur site pour vos équipes', 'On-site Medical Academy training for your team')}
            </p>
          </div>

          <div className="bg-[#F8FAFC] rounded-xl border border-slate-200/80 p-5">
            <div className="flex items-center gap-2 mb-1 text-[#007DA5]">
              <CreditCard className="w-5 h-5" />
              <h4 className="font-bold text-[#102B3B] text-base">{tt('Financement', 'Financing')}</h4>
            </div>
            <p className="text-[13px] text-slate-600 font-medium">
              {tt('Solutions de leasing et paiements échelonnés', 'Leasing and installment payment options')}
            </p>
          </div>
        </div>

        {cmsPage?.blocks && (
          <div className="space-y-6">
            <CmsExtraBlocks blocks={cmsPage.blocks} locale={loc} />
          </div>
        )}
      </div>

      <TestimonialsCta
        cmsPage={cmsPage}
        whatsappDigits={whatsappDigits}
        whatsappDisplay={whatsappDisplay}
        locale={loc}
        tt={tt}
      />
    </div>
  );
}

/** Bottom CTA — static chrome. */
export function TestimonialsCta({
  cmsPage,
  whatsappDigits,
  whatsappDisplay,
  locale,
  tt,
}: {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  cmsPage: any;
  whatsappDigits: string;
  whatsappDisplay: string;
  locale: AppLocale;
  tt: (fr: string, en: string) => string;
}) {
  return (
    <section className="bg-[#007DA5] text-white overflow-x-clip">
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
        <div className="space-y-1 text-center md:text-left">
          <h3 className="text-2xl sm:text-3xl font-bold tracking-tight">
            {tt('Rejoignez nos clients partenaires', 'Join our partner facilities')}
          </h3>
          <p className="text-sm text-sky-100">
            {tt(
              'Demandez une démonstration dans votre établissement ou visitez notre showroom à La Soukra.',
              'Request a demonstration at your facility or visit our La Soukra showroom.'
            )}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 w-full md:w-auto">
          <CmsLink
            href={localizePath(cmsPage?.heroPrimaryCtaUrl || '/contact', locale)}
            className="w-full sm:w-auto inline-flex items-center justify-center px-5 py-3 min-h-[44px] rounded-lg bg-white text-[#102B3B] font-bold text-sm shadow-sm hover:bg-slate-50 transition-colors whitespace-nowrap"
          >
            {pick(cmsPage?.heroPrimaryCtaLabelFr, cmsPage?.heroPrimaryCtaLabelEn, locale) ||
              tt('Demander une démo', 'Request a demo')}
          </CmsLink>
          <a
            href={`https://wa.me/${whatsappDigits}`}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto inline-flex items-center justify-center px-5 py-3 min-h-[44px] rounded-lg bg-transparent border border-white text-white font-semibold text-sm hover:bg-white/10 transition-colors whitespace-nowrap"
          >
            WhatsApp {whatsappDisplay}
          </a>
        </div>
      </div>
    </section>
  );
}
