import { ChevronRight, Quote, Star } from 'lucide-react';
import { CmsLink } from '@/components/cms-link';
import { CtaBanner } from '@/components/common/cta-banner';
import { PageHero } from '@/components/common/page-hero';
import { getBrands, getContact, getMediaVariants, getProductsByIds, getSettings } from '@/lib/queries';
import { pick } from '@/lib/i18n/pick';
import { localizePath, entityHref } from '@/lib/i18n/paths';
import { mediaSrcSet } from '@/lib/media';
import type { AppLocale } from '@/i18n/routing';

type Json = Record<string, any>;
const arr = (v: unknown): Json[] => (Array.isArray(v) ? v : []);
const strArr = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x) => typeof x === 'string') : []);

const H2 = 'text-balance text-2xl font-extrabold tracking-tight text-[#102B3B] sm:text-3xl';

interface SolutionCard {
  image?: string | null;
  alt: string;
  badge: string;
  title: string;
  description: string;
  href: React.ComponentProps<typeof CmsLink>['href'];
  linkLabel: string;
}

/**
 * Profession detail page. The sections follow the CMS content; a profession
 * created without its own expectations or solutions falls back on its benefits
 * and recommended products, so the page is never empty.
 */
export async function ProfessionPage({ profession: p, locale }: { profession: any; locale: AppLocale }) {
  const isEn = locale === 'en';
  const tt = (fr: string, en: string) => (isEn ? en : fr);
  const [contact, settings, variants, brands, products] = await Promise.all([
    getContact(),
    getSettings(),
    getMediaVariants(),
    getBrands(),
    arr(p.solutionsItems).length ? [] : getProductsByIds(strArr(p.recommendedDeviceIds)),
  ]);

  const name = pick(p.nameFr, p.nameEn, locale);
  // The contact form lists professions by their French name.
  const demoUrl = `/contact?profession=${encodeURIComponent(p.nameFr || name)}&type=demo`;
  const whatsapp = String(contact?.whatsapp || '').replace(/\D/g, '');
  const whatsappIntro =
    pick(p.whatsappIntroFr, p.whatsappIntroEn, locale) ||
    tt(`Bonjour Medical Concept, je souhaite des informations (${name}).`, `Hello Medical Concept, I would like information (${name}).`);
  const responseTime = settings?.guaranteeResponseTime || '24-48h';

  const heroImage = p.heroImageUrl || p.coverImageUrl;
  const heroRatio = (p.customConfig as Json | null)?.heroImageRatio || '4 / 3';

  const expectations = (arr(p.expectations).length ? arr(p.expectations) : arr(p.benefits)).map((e) => ({
    title: pick(e.titleFr, e.titleEn, locale),
    description: pick(e.descriptionFr, e.descriptionEn, locale),
    metric: pick(e.metricFr, e.metricEn, locale),
  }));

  const brandHref = (id?: string): SolutionCard['href'] => {
    const brand = brands.find((b) => b.id === id);
    return brand ? entityHref('brand', brand.slugFr, brand.slugEn, locale) : localizePath('/marques', locale);
  };
  const solutions: SolutionCard[] = arr(p.solutionsItems).length
    ? arr(p.solutionsItems).map((s) => ({
        image: s.imageUrl,
        alt: pick(s.imageAltFr, s.imageAltEn, locale) || pick(s.titleFr, s.titleEn, locale),
        badge: pick(s.badgeFr, s.badgeEn, locale),
        title: pick(s.titleFr, s.titleEn, locale),
        description: pick(s.descriptionFr, s.descriptionEn, locale),
        href: s.linkUrl && !s.brandId ? localizePath(s.linkUrl, locale) : brandHref(s.brandId),
        linkLabel: pick(s.linkLabelFr, s.linkLabelEn, locale) || tt('Voir la solution', 'View solution'),
      }))
    : products.map((prod) => ({
        image: prod.image,
        alt: pick(prod.imageAltFr, prod.imageAltEn, locale) || pick(prod.nameFr, prod.nameEn, locale),
        badge: brands.find((b) => b.id === prod.brandId)?.name ?? '',
        title: pick(prod.nameFr, prod.nameEn, locale),
        description: '',
        href: brandHref(prod.brandId ?? undefined),
        linkLabel: tt('Voir la marque', 'View brand'),
      }));
  const solutionsGrid =
    solutions.length === 2 ? 'md:grid-cols-2' : solutions.length === 3 ? 'md:grid-cols-3' : 'md:grid-cols-2 lg:grid-cols-3';

  const testimonials = p.section4Variant === 'accompaniment' ? [] : arr(p.testimonials);
  const faqs = arr(p.faqs);

  const guarantees = [
    [tt('Garantie 2 ans', '2-year warranty'), tt('sur tous les équipements', 'across all devices')],
    [tt(`SAV sous ${responseTime}`, `${responseTime} after-sales support`), tt('le jour même le plus souvent', 'same day in most cases')],
    [tt('Formation incluse', 'Training included'), tt('pour rentabiliser vite', 'for a faster return on investment')],
    [tt('Financement', 'Financing'), tt('solutions disponibles', 'flexible options available')],
  ].map(([title, text]) => (
    <div key={title} className="rounded-xl border border-slate-200/80 bg-white p-4">
      <div className="text-sm font-bold text-[#102B3B]">{title}</div>
      <div className="mt-0.5 text-[13px] text-slate-600">{text}</div>
    </div>
  ));

  return (
    <article>
      <PageHero
        badge={pick(p.heroBadgeFr, p.heroBadgeEn, locale)}
        title={pick(p.heroHeadlineFr || p.nameFr, p.heroHeadlineEn || p.nameEn, locale)}
        subtitle={pick(p.heroSubheadlineFr || p.overviewFr, p.heroSubheadlineEn || p.overviewEn, locale)}
        crumbs={[
          { label: tt('Accueil', 'Home'), href: '/' },
          { label: tt('Solutions par métier', 'Solutions by profession'), href: '/solutions' },
          { label: pick(p.navTitleFr, p.navTitleEn, locale) || name },
        ]}
        media={
          heroImage && (
            <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-100 shadow-lg" style={{ aspectRatio: heroRatio }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={heroImage}
                srcSet={mediaSrcSet(heroImage, variants)}
                sizes="(min-width: 1024px) 480px, 100vw"
                alt={pick(p.heroImageAltFr, p.heroImageAltEn, locale) || name}
                fetchPriority="high"
                className="h-full w-full object-cover"
              />
            </div>
          )
        }
      >
        <div className="flex flex-wrap items-center gap-3">
          <CmsLink
            href={localizePath(p.heroCtaUrl || demoUrl, locale)}
            className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#007DA5] px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#006687]"
          >
            {pick(p.heroCtaLabelFr, p.heroCtaLabelEn, locale) || tt('Demander une démo', 'Request a demo')}
          </CmsLink>
          {whatsapp && (
            <a
              href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(whatsappIntro)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[#007DA5] bg-white/60 px-6 py-3 text-sm font-semibold text-[#007DA5] transition-colors hover:bg-sky-50"
            >
              WhatsApp
            </a>
          )}
        </div>
      </PageHero>

      <div className="mx-auto max-w-7xl space-y-16 px-4 py-14 sm:space-y-20 sm:py-20 md:px-8">
        {expectations.length > 0 && (
          <section className="space-y-6">
            <h2 className={H2}>{tt('Ce que vous attendez de votre équipement', 'What you expect from your equipment')}</h2>
            <div className={`grid gap-6 ${expectations.length === 4 ? 'sm:grid-cols-2 lg:grid-cols-4' : 'md:grid-cols-3'}`}>
              {expectations.map((e) => (
                <div key={e.title} className="rounded-xl border border-t-4 border-slate-200/80 border-t-[#007DA5] bg-white p-6">
                  {e.metric && <p className="mb-2 text-lg font-extrabold text-[#007DA5]">{e.metric}</p>}
                  <h3 className="text-base font-bold text-[#102B3B] sm:text-lg">{e.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{e.description}</p>
                </div>
              ))}
            </div>
          </section>
        )}

        {solutions.length > 0 && (
          <section className="space-y-6">
            <h2 className={H2}>
              {pick(p.solutionsSectionTitleFr, p.solutionsSectionTitleEn, locale) || tt('Nos solutions pour vous', 'Our solutions for you')}
            </h2>
            <div className={`grid gap-6 ${solutionsGrid}`}>
              {solutions.map((s) => (
                <div
                  key={s.title}
                  className="group relative flex flex-col rounded-xl border border-slate-200 bg-white p-5 transition-shadow focus-within:ring-2 focus-within:ring-[#007DA5] hover:shadow-md"
                >
                  {s.image && (
                    <div className="mb-4 aspect-[4/3] overflow-hidden rounded-lg">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={s.image}
                        srcSet={mediaSrcSet(s.image, variants)}
                        sizes="(min-width: 1024px) 380px, (min-width: 768px) 50vw, 100vw"
                        alt={s.alt}
                        loading="lazy"
                        className="h-full w-full object-contain p-2 transition-transform duration-300 group-hover:scale-105"
                      />
                    </div>
                  )}
                  {s.badge && <p className="mb-1.5 text-xs font-bold uppercase tracking-wider text-[#007DA5]">{s.badge}</p>}
                  <h3 className="text-lg font-bold text-[#102B3B]">{s.title}</h3>
                  {s.description && <p className="mt-2 text-sm leading-relaxed text-slate-600">{s.description}</p>}
                  {/* The link covers the whole card. */}
                  <CmsLink
                    href={s.href}
                    className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-[#007DA5] after:absolute after:inset-0 after:rounded-xl focus:outline-none"
                  >
                    {s.linkLabel}
                    <span className="sr-only"> : {s.title}</span>
                    <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">→</span>
                  </CmsLink>
                </div>
              ))}
            </div>
          </section>
        )}

        {testimonials.length > 0 ? (
          <section className="space-y-6">
            <h2 className={H2}>{tt('Ils nous font confiance', 'They trust us')}</h2>
            <div className={`grid gap-6 ${testimonials.length > 1 ? 'lg:grid-cols-2' : ''}`}>
              {testimonials.map((t) => (
                <figure key={t.name} className="relative flex flex-col gap-5 rounded-2xl border border-slate-200/90 bg-white p-6 sm:flex-row sm:gap-8 sm:p-8">
                  <Quote className="absolute right-6 top-6 h-8 w-8 rotate-180 fill-slate-100 text-slate-200" aria-hidden="true" />
                  <div
                    aria-hidden="true"
                    className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-[#007DA5] to-[#102B3B] text-xl font-extrabold tracking-wider text-white"
                  >
                    {t.initials || String(t.name).slice(0, 1)}
                  </div>
                  <div className="flex flex-col gap-4">
                    <div className="flex gap-1" role="img" aria-label={tt('5 étoiles sur 5', '5 out of 5 stars')}>
                      {[0, 1, 2, 3, 4].map((i) => (
                        <Star key={i} className="h-4 w-4 fill-[#FF5A36] text-[#FF5A36]" aria-hidden="true" />
                      ))}
                    </div>
                    <blockquote className={`font-bold leading-snug text-[#102B3B] ${testimonials.length > 1 ? 'text-base sm:text-lg' : 'text-lg sm:text-xl'}`}>
                      {pick(t.quoteFr, t.quoteEn, locale)}
                    </blockquote>
                    <figcaption className="mt-auto">
                      <p className="font-extrabold text-[#102B3B]">{t.name}</p>
                      <p className="text-sm font-semibold text-[#007DA5]">{pick(t.roleFr, t.roleEn, locale)}</p>
                      <p className="text-[13px] text-slate-600">{pick(t.specialtyFr, t.specialtyEn, locale)}</p>
                    </figcaption>
                  </div>
                </figure>
              ))}
            </div>
            <div className="grid gap-4 rounded-2xl border border-slate-200/70 bg-[#F4F8FA] p-6 sm:grid-cols-2 sm:p-8 lg:grid-cols-4">{guarantees}</div>
          </section>
        ) : (
          <section className="grid items-center gap-8 rounded-2xl border border-slate-200/70 bg-[#F4F8FA] p-6 sm:p-8 md:p-10 lg:grid-cols-2">
            <p className="text-balance text-lg font-bold leading-relaxed text-[#102B3B] sm:text-xl">
              {pick(p.accompanimentTextFr, p.accompanimentTextEn, locale) ||
                tt(
                  `Installation, formation sur site et SAV sous ${responseTime} : une seule équipe vous accompagne.`,
                  `Installation, on-site training and ${responseTime} after-sales support: one team by your side.`,
                )}
            </p>
            <div className="grid gap-3.5 sm:grid-cols-2">{guarantees}</div>
          </section>
        )}

        {faqs.length > 0 && (
          <section className="space-y-6">
            <h2 className={H2}>{tt('Questions fréquentes', 'Frequently asked questions')}</h2>
            <div className="divide-y divide-slate-200 border-y border-slate-200">
              {faqs.map((f) => (
                <details key={f.questionFr} className="group">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 font-bold text-[#102B3B] transition-colors hover:text-[#007DA5] [&::-webkit-details-marker]:hidden">
                    {pick(f.questionFr, f.questionEn, locale)}
                    <ChevronRight className="h-5 w-5 shrink-0 text-[#007DA5] transition-transform group-open:rotate-90" aria-hidden="true" />
                  </summary>
                  <p className="max-w-4xl pb-5 text-sm leading-relaxed text-slate-600 sm:text-base">{pick(f.answerFr, f.answerEn, locale)}</p>
                </details>
              ))}
            </div>
          </section>
        )}
      </div>

      <CtaBanner
        locale={locale}
        title={pick(p.bottomCta?.titleFr, p.bottomCta?.titleEn, locale) || tt('Parlons de votre équipement', "Let's discuss your equipment")}
        text={
          pick(p.bottomCta?.subtitleFr, p.bottomCta?.subtitleEn, locale) ||
          tt('Planifiez une démonstration dans notre showroom ou sur site.', 'Schedule a demo at our showroom or on site.')
        }
        primary={{ href: demoUrl, label: tt('Demander une démo', 'Request a demo') }}
        whatsapp={contact?.whatsapp}
        whatsappDisplay={contact?.whatsappDisplay}
        whatsappText={pick(p.bottomCta?.whatsappMsgFr, p.bottomCta?.whatsappMsgEn, locale) || whatsappIntro}
      />
    </article>
  );
}
