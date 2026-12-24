import type { Metadata } from 'next';
import sanitizeHtml from 'sanitize-html';
import { Award, Clock, CreditCard, Quote, ShieldCheck } from 'lucide-react';
import { CtaBanner } from '@/components/common/cta-banner';
import { LogoMarquee } from '@/components/common/logo-marquee';
import { PageHero } from '@/components/common/page-hero';
import { CmsExtraBlocks } from '@/components/entity/cms-page';
import { getContact, getHomepage, getPageBySystemKey, getReferences, getSettings } from '@/lib/queries';
import { pick } from '@/lib/i18n/pick';
import type { AppLocale } from '@/i18n/routing';

interface Testimonial {
  name: string;
  category: string;
  byline: string;
  brands: string[];
  quote: string;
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

/** Initials of the capitalised words, without the title: "Dr. Mariem Trabelsi" -> MT. */
function initialsOf(value: string): string {
  const words = value.replace(/^(Dr|Pr|M|Mme)\.? /, '').split(/[^A-Za-zÀ-ÿ]+/);
  return words.filter((w) => /^[A-ZÀ-Þ]/.test(w)).slice(0, 2).map((w) => w[0]).join('') || '—';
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

  const [cmsPage, settings, contact, references, homepage] = await Promise.all([
    getPageBySystemKey('references-overview'),
    getSettings(),
    getContact(),
    getReferences(),
    getHomepage(),
  ]);

  const equippedCount = String(settings?.equippedProfessionals || '850+');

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

  const testimonials: Testimonial[] = references.map((r) => ({
    name: r.name,
    category: pick(r.categoryFr, r.categoryEn, loc),
    // A person's role, or who speaks for the establishment and where it is.
    byline: [pick(r.representativeFr, r.representativeEn, loc), r.location].filter(Boolean).join(' · '),
    brands: r.installedBrands,
    quote: pick(r.quoteFr, r.quoteEn, loc),
    featured: r.featured,
    avatarUrl: (r.logoUrl && r.logoUrl !== '-' ? r.logoUrl : r.imageUrl) || undefined,
  }));
  const quoted = (text: string) => (isEn ? `“${text}”` : `«\u00a0${text}\u00a0»`);
  const responseTime = settings?.guaranteeResponseTime || '24-48h';
  const guarantees = [
    { icon: ShieldCheck, title: tt('Garantie 2 ans', '2-year warranty'), text: tt('Sur tous nos équipements', 'On all our equipment') },
    { icon: Clock, title: tt(`SAV sous ${responseTime}`, `${responseTime} after-sales support`), text: tt('Partout en Tunisie', 'Anywhere in Tunisia') },
    { icon: Award, title: tt('Formation incluse', 'Training included'), text: tt('Medical Academy sur site pour vos équipes', 'On-site Medical Academy training for your team') },
    { icon: CreditCard, title: tt('Financement', 'Financing'), text: tt('Solutions de leasing et paiements échelonnés', 'Leasing and installment payment options') },
  ];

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

      {/* Client logos */}
      <section aria-label={tt('Nos clients', 'Our clients')} className="border-b border-slate-200/60 bg-[#F8FAFC] py-4">
        <LogoMarquee logos={homepage?.partnersSection?.logos} locale={loc} />
      </section>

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
                {quoted(featured.quote)}
              </p>
            </blockquote>
            <figcaption className="relative mt-6 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
              <span className="font-bold text-[#102B3B]">{featured.name}</span>
              <span className="text-slate-500">
                {featured.byline}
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
                      {quoted(t.quote)}
                    </p>
                  </blockquote>
                  <figcaption className="mt-5 border-t border-slate-100 pt-4">
                    <div className="flex items-start gap-3">
                      {t.avatarUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={t.avatarUrl} alt="" className="h-10 w-10 shrink-0 rounded-full border border-slate-200 object-cover" />
                      ) : (
                        <span
                          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-extrabold text-white shadow-sm ${AVATAR_COLORS[idx % AVATAR_COLORS.length]}`}
                          aria-hidden
                        >
                          {initialsOf(t.name)}
                        </span>
                      )}
                      <span className="min-w-0">
                        <span className="block text-sm font-bold leading-snug text-[#102B3B]">{t.name}</span>
                        <span className="mt-0.5 block text-xs font-semibold text-[#007DA5]">{t.category}</span>
                        <span className="mt-0.5 block text-xs text-slate-600">{t.byline}</span>
                      </span>
                    </div>
                    {t.brands.length > 0 && (
                      <ul className="mt-3 flex flex-wrap gap-1.5" aria-label={tt('Marques utilisées', 'Brands used')}>
                        {t.brands.map((b) => (
                          <li key={b} className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-xs font-medium text-slate-600">{b}</li>
                        ))}
                      </ul>
                    )}
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        )}

        {/* Guarantees */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {guarantees.map(({ icon: Icon, title, text }) => (
            <div key={title} className="rounded-xl border border-slate-200/80 bg-[#F8FAFC] p-5">
              <div className="mb-1 flex items-center gap-2">
                <Icon className="h-5 w-5 shrink-0 text-[#007DA5]" aria-hidden />
                <p className="text-base font-bold text-[#102B3B]">{title}</p>
              </div>
              <p className="text-[13px] font-medium text-slate-600">{text}</p>
            </div>
          ))}
        </div>

        {cmsPage?.blocks && (
          <div className="space-y-6">
            <CmsExtraBlocks blocks={cmsPage.blocks} locale={loc} />
          </div>
        )}
      </div>

      <CtaBanner
        locale={loc}
        title={tt('Rejoignez nos clients partenaires', 'Join our partner facilities')}
        text={tt(
          'Demandez une démonstration dans votre établissement ou visitez notre showroom à La Soukra.',
          'Request a demonstration at your facility or visit our La Soukra showroom.'
        )}
        primary={
          cmsPage?.heroPrimaryCtaUrl
            ? {
                href: cmsPage.heroPrimaryCtaUrl,
                label: pick(cmsPage.heroPrimaryCtaLabelFr, cmsPage.heroPrimaryCtaLabelEn, loc) || tt('Demander une démo', 'Request a demo'),
              }
            : undefined
        }
        whatsapp={contact?.whatsapp}
        whatsappDisplay={contact?.whatsappDisplay}
        whatsappText={tt(
          'Bonjour Medical Concept, je souhaite une démonstration dans mon établissement.',
          'Hello Medical Concept, I would like a demonstration at my facility.'
        )}
      />
    </div>
  );
}
