import type { ComponentProps, ReactNode } from 'react';
import { ArrowRight, Building, Mail, MessageCircle, Phone } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { CmsLink } from '@/components/cms-link';
import { ContactForm } from '@/components/contact-form';
import { AnimatedCounter } from '@/components/common/animated-counter';
import { CountryFlag } from '@/components/common/country-flag';
import { getHomepage, getHeroSlider, getContact, getProfessions, getBrands } from '@/lib/queries';
import { pick } from '@/lib/i18n/pick';
import { localizePath, entityHref } from '@/lib/i18n/paths';
import type { AppLocale } from '@/i18n/routing';

type Json = Record<string, any>;

const active = (x: Json) => x?.active !== false;
const byOrder = (a: Json, b: Json) => (a.order ?? 0) - (b.order ?? 0);

// Literal class names so Tailwind picks them up; CMS avatarColor values that
// aren't in this list fall back to the brand blue.
const AVATAR_COLORS = [
  'bg-[#007DA5]',
  'bg-cyan-600',
  'bg-teal-600',
  'bg-sky-600',
  'bg-blue-700',
  'bg-indigo-600',
];

// ---------------------------------------------------------------------------
// Hero — slider-driven when enabled, static hero fields otherwise
// ---------------------------------------------------------------------------
async function Hero({ hp, contact, locale }: { hp: Json; contact: Json; locale: AppLocale }) {
  const hero = hp.hero ?? {};
  const slider = hero.slidersEnabled !== false ? await getHeroSlider() : null;
  const slides = (slider?.slides as Json[] | undefined)?.filter(active).sort(byOrder) ?? [];
  const slide = slides[0];

  const badge = pick(slide?.badgeFr ?? hero.badgeFr, slide?.badgeEn ?? hero.badgeEn, locale);
  const title = pick(slide?.titleFr ?? hero.titleFr, slide?.titleEn ?? hero.titleEn, locale);
  const subtitle = pick(slide?.subtitleFr ?? hero.subtitleFr, slide?.subtitleEn ?? hero.subtitleEn, locale);
  const imageUrl = slide?.desktopImageUrl || slide?.imageUrl || hero.imageUrl;
  const mobileImageUrl = slide?.mobileImageUrl || hero.mobileImageUrl;
  const imageAlt = pick(slide?.imageAltFr ?? hero.imageAltFr, slide?.imageAltEn ?? hero.imageAltEn, locale);

  const primaryLabel = pick(slide?.ctaLabelFr ?? hero.primaryCtaFr, slide?.ctaLabelEn ?? hero.primaryCtaEn, locale);
  const primaryUrl = slide?.ctaUrl || hero.primaryCtaUrl || '/solutions-par-metier';
  const secondaryLabel = pick(hero.secondaryCtaFr, hero.secondaryCtaEn, locale);
  const secondaryUrl = hero.secondaryCtaUrl || '/contact';

  const whatsapp = (contact?.whatsapp || '').replace(/[^\d]/g, '');
  const whatsappMsg = encodeURIComponent(
    pick(hero.whatsappMessageFr, hero.whatsappMessageEn, locale) || '',
  );

  return (
    <section className="relative overflow-hidden bg-[#102B3B] text-white">
      {imageUrl && (
        <picture className="absolute inset-0">
          {mobileImageUrl && <source media="(max-width: 767px)" srcSet={mobileImageUrl} />}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imageUrl}
            alt={imageAlt}
            className="h-full w-full object-cover object-center opacity-30"
            fetchPriority="high"
            decoding="async"
          />
        </picture>
      )}
      <div className="relative mx-auto max-w-7xl px-4 py-20 md:px-8 md:py-28">
        {badge && (
          <span className="mb-4 inline-block rounded-full border border-white/30 bg-white/10 px-4 py-1 text-xs font-semibold uppercase tracking-wider">
            {badge}
          </span>
        )}
        <h1 className="max-w-3xl text-3xl font-bold leading-tight md:text-5xl">{title}</h1>
        {subtitle && <p className="mt-4 max-w-2xl text-base text-slate-200 md:text-lg">{subtitle}</p>}
        <div className="mt-8 flex flex-wrap gap-3">
          {primaryLabel && (
            <CmsLink
              href={localizePath(primaryUrl, locale)}
              className="rounded-md bg-[#007DA5] px-6 py-3 text-sm font-semibold text-white hover:bg-[#006589]"
            >
              {primaryLabel}
            </CmsLink>
          )}
          {secondaryLabel && (
            <CmsLink
              href={localizePath(secondaryUrl, locale)}
              className="rounded-md border border-white/40 px-6 py-3 text-sm font-semibold text-white hover:bg-white/10"
            >
              {secondaryLabel}
            </CmsLink>
          )}
          {whatsapp && (
            <a
              href={`https://wa.me/${whatsapp}?text=${whatsappMsg}`}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-md bg-emerald-500 px-6 py-3 text-sm font-semibold text-white hover:bg-emerald-600"
            >
              WhatsApp
            </a>
          )}
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------
// Sections driven by homepage.blocksOrder / blocksVisibility
// ---------------------------------------------------------------------------

function TrustBadges({ hp, locale }: { hp: Json; locale: AppLocale }) {
  const items = (hp.trustBadges ?? []).filter(active).sort(byOrder);
  if (!items.length) return null;
  return (
    <section className="bg-gradient-to-r from-[#007DA5] to-[#00648f] py-8 text-white shadow-sm md:py-9">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 text-left sm:grid-cols-2 md:gap-8 md:px-8 lg:grid-cols-4 lg:gap-0">
        {items.map((tb: Json, idx: number) => (
          <div
            key={tb.id}
            className={`group flex h-full items-start gap-3.5 sm:gap-4 ${
              idx > 0 ? 'lg:border-l lg:border-white/15 lg:pl-8' : ''
            }`}
          >
            {tb.iconUrl && (
              <div className="mt-0.5 flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border border-white/15 bg-white/10 transition-transform duration-300 group-hover:scale-105">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={tb.iconUrl}
                  alt={pick(tb.titleFr, tb.titleEn, locale)}
                  className="h-9 w-9 object-contain drop-shadow-md"
                />
              </div>
            )}
            <div className="min-w-0 space-y-1">
              <h3 className="text-base font-bold leading-snug tracking-tight text-white md:text-lg">
                {pick(tb.titleFr, tb.titleEn, locale)}
              </h3>
              <p className="line-clamp-3 text-sm leading-relaxed text-white/90">
                {pick(tb.descriptionFr, tb.descriptionEn, locale)}
              </p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

function BrandsSection({
  section,
  locale,
  brands,
  linkFor,
}: {
  section: Json;
  locale: AppLocale;
  brands: Json[];
  linkFor: (card: Json) => ComponentProps<typeof Link>['href'];
}) {
  const isEn = locale === 'en';
  const cards = (section?.cards ?? []).filter(active).sort(byOrder);
  if (!cards.length) return null;
  return (
    <section className="mx-auto max-w-7xl px-4 py-10 md:px-8 md:py-14">
      <div className="mb-8 max-w-3xl">
        <h2 className="text-2xl font-extrabold tracking-tight text-[#102B3B] sm:text-3xl">
          {pick(section?.titleFr, section?.titleEn, locale) ||
            (isEn ? 'Our 7 brands' : 'Nos 7 marques')}
        </h2>
        <p className="mt-2 text-sm font-medium leading-relaxed text-slate-600 sm:text-base">
          {pick(section?.subtitleFr, section?.subtitleEn, locale) ||
            (isEn
              ? 'Explore our full portfolio below. Complete product specifications are also available on each brand portal.'
              : 'Toute la gamme est présentée ici. La fiche technique complète de chaque produit est sur le site de la marque.')}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
        {cards.map((card: Json) => {
          const brand = brands.find((b: Json) => b.id === card.targetId);
          const country =
            pick(card.countryFr, card.countryEn, locale) ||
            pick(brand?.countryFr, brand?.countryEn, locale);
          const description =
            pick(card.subtitleFr, card.subtitleEn, locale) ||
            pick(brand?.shortDescFr, brand?.shortDescEn, locale) ||
            pick(brand?.taglineFr, brand?.taglineEn, locale);
          return (
            <Link
              key={card.id}
              href={linkFor(card)}
              className="group flex min-h-[160px] flex-col justify-between rounded-xl bg-[#f2f7fa] p-5 transition-all duration-200 hover:bg-[#eaf3f8] active:scale-[0.99] sm:p-6"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-bold text-[#102B3B] transition-colors group-hover:text-[#007DA5] sm:text-[17px]">
                    {pick(card.titleFr, card.titleEn, locale)}
                  </h3>
                  {country && <CountryFlag country={country} />}
                </div>
                {description && (
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{description}</p>
                )}
              </div>
              <div className="mt-4 flex items-center pt-3 text-sm font-semibold text-[#007DA5] transition-transform group-hover:translate-x-0.5">
                <span>
                  {pick(card.ctaLabelFr, card.ctaLabelEn, locale) ||
                    (isEn ? 'Discover' : 'Découvrir')} →
                </span>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}

function ProfessionsSection({
  section,
  locale,
  linkFor,
}: {
  section: Json;
  locale: AppLocale;
  linkFor: (card: Json) => ComponentProps<typeof Link>['href'];
}) {
  const isEn = locale === 'en';
  const cards = (section?.cards ?? []).filter(active).sort(byOrder);
  if (!cards.length) return null;
  return (
    <section className="mx-auto max-w-7xl px-4 py-10 md:px-8 md:py-14">
      <div className="mb-8 max-w-3xl">
        <h2 className="text-2xl font-extrabold tracking-tight text-[#102B3B] sm:text-3xl">
          {pick(section?.titleFr, section?.titleEn, locale) ||
            (isEn ? 'Select your specialty' : 'Vous êtes...')}
        </h2>
        <p className="mt-2 text-sm font-medium leading-relaxed text-slate-600 sm:text-base">
          {pick(section?.subtitleFr, section?.subtitleEn, locale) ||
            (isEn
              ? 'Choose your field: discover the equipment tailored to your practice across all our international brands.'
              : 'Choisissez votre métier : nous vous montrons les équipements qui répondent à vos besoins, toutes marques confondues.')}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
        {cards.map((card: Json) => (
          <Link
            key={card.id}
            href={linkFor(card)}
            className="group flex min-h-[170px] flex-col justify-between rounded-xl border border-slate-200/80 bg-white p-5 shadow-sm transition-all duration-200 hover:border-[#007DA5] hover:shadow-md active:scale-[0.99] sm:p-6"
          >
            <div>
              <h3 className="text-base font-bold text-[#102B3B] transition-colors group-hover:text-[#007DA5] sm:text-[17px]">
                {pick(card.titleFr, card.titleEn, locale)}
              </h3>
              {pick(card.subtitleFr, card.subtitleEn, locale) && (
                <p className="mt-2 text-sm font-medium leading-relaxed text-slate-600">
                  {pick(card.subtitleFr, card.subtitleEn, locale)}
                </p>
              )}
            </div>
            <div className="mt-4 flex items-center pt-3 text-sm font-semibold text-[#007DA5] transition-transform group-hover:translate-x-0.5">
              <span>
                {pick(card.ctaLabelFr, card.ctaLabelEn, locale) ||
                  (isEn ? 'View solutions' : 'Voir les solutions')} →
              </span>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

function Stats({ hp, locale }: { hp: Json; locale: AppLocale }) {
  const items = (hp.stats ?? []).filter(active).sort(byOrder);
  if (!items.length) return null;
  return (
    <section className="w-full border-y border-[#183a4f] bg-[#102B3B] py-12 sm:py-16">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 sm:gap-8 md:grid-cols-4 md:px-8 lg:gap-10">
        {items.map((st: Json) => (
          <div key={st.id}>
            <p className="text-3xl font-extrabold tracking-tight text-[#38BDF8] tabular-nums sm:text-5xl md:text-6xl">
              {typeof st.value === 'number' ? (
                <AnimatedCounter end={st.value} prefix={st.prefix ?? ''} suffix={st.suffix ?? ''} />
              ) : (
                <>
                  {st.prefix}
                  {st.value}
                  {st.suffix}
                </>
              )}
            </p>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-200 sm:mt-3">{pick(st.labelFr, st.labelEn, locale)}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function Partners({ hp, locale }: { hp: Json; locale: AppLocale }) {
  const section = hp.partnersSection ?? {};
  const logos = (section.logos ?? []).filter(active).sort(byOrder);
  if (!logos.length) return null;
  const ctaUrl = section.ctaUrl || '/temoignages';
  return (
    <section className="relative overflow-hidden border-b border-slate-200/60 bg-[#F8FAFC] py-12 sm:py-16">
      <div className="mx-auto mb-8 flex max-w-7xl flex-col justify-between gap-4 px-4 sm:flex-row sm:items-end md:px-8">
        <div>
          <div className="mb-2.5 inline-flex items-center gap-2 rounded-full bg-sky-100/80 px-3 py-1 text-xs font-bold uppercase tracking-wider text-[#007DA5]">
            <Building className="h-3.5 w-3.5" />
            <span>
              {pick(section.badgeFr, section.badgeEn, locale) ||
                (locale === 'en' ? 'Testimonials' : 'Témoignages')}
            </span>
          </div>
          <h2 className="text-2xl font-extrabold tracking-tight text-[#102B3B] sm:text-3xl md:text-4xl">
            {pick(section.titleFr, section.titleEn, locale) ||
              (locale === 'en' ? 'They trust us' : 'Ils nous font confiance')}
          </h2>
          {pick(section.subtitleFr, section.subtitleEn, locale) && (
            <p className="mt-2 max-w-2xl text-sm font-medium leading-relaxed text-slate-600 md:text-base">
              {pick(section.subtitleFr, section.subtitleEn, locale)}
            </p>
          )}
        </div>

        <div className="w-full shrink-0 sm:w-auto">
          <CmsLink
            href={localizePath(ctaUrl, locale)}
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-[#007DA5] bg-white px-5 py-2.5 text-sm font-semibold text-[#007DA5] shadow-xs transition-all duration-300 hover:bg-[#007DA5] hover:text-white group sm:w-auto"
          >
            <span>
              {pick(section.ctaLabelFr, section.ctaLabelEn, locale) ||
                (locale === 'en' ? 'View all testimonials' : 'Voir tous les témoignages')}
            </span>
            <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </CmsLink>
        </div>
      </div>

      <div className="relative mx-auto max-w-7xl overflow-hidden px-4 py-4 md:px-8">
        <div className="pointer-events-none absolute bottom-0 left-0 top-0 z-10 w-16 bg-gradient-to-r from-[#F8FAFC] via-[#F8FAFC]/65 to-transparent backdrop-blur-[1.5px] sm:w-32" />
        <div className="pointer-events-none absolute bottom-0 right-0 top-0 z-10 w-16 bg-gradient-to-l from-[#F8FAFC] via-[#F8FAFC]/65 to-transparent backdrop-blur-[1.5px] sm:w-32" />

        <div className="animate-marquee-logos flex items-center gap-4 sm:gap-5">
          {[...logos, ...logos].map((logo: Json, idx: number) => (
            <div
              key={`partner-logo-${logo.id}-${idx}`}
              className="flex h-[148px] w-[126px] shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-slate-200/80 bg-white p-2 shadow-xs transition-all duration-300 hover:border-[#007DA5]/40 hover:shadow-md group sm:h-[172px] sm:w-[148px]"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={logo.src}
                alt={pick(logo.altFr, logo.altEn, locale)}
                className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
                loading="lazy"
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function Testimonials({ hp, locale }: { hp: Json; locale: AppLocale }) {
  const items = (hp.testimonials ?? []).filter(active);
  if (!items.length) return null;
  return (
    <section id="references" className="scroll-mt-20 bg-slate-50 py-12 md:py-16">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <h2 className="text-center text-2xl font-bold text-[#102B3B] md:text-3xl">
          {pick(hp.testimonialsHeader?.titleFr, hp.testimonialsHeader?.titleEn, locale) ||
            (locale === 'en' ? 'What our partners say' : 'Ils nous font confiance')}
        </h2>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {items.slice(0, 6).map((t: Json) => (
            <figure key={t.id} className="rounded-xl border border-slate-100 bg-white p-6 shadow-sm">
              <blockquote className="text-sm leading-relaxed text-slate-600">
                “{pick(t.quoteFr, t.quoteEn, locale)}”
              </blockquote>
              <figcaption className="mt-4 flex items-center gap-3">
                <span
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xs font-extrabold text-white shadow-sm ${
                    AVATAR_COLORS.includes(t.avatarColor)
                      ? t.avatarColor
                      : AVATAR_COLORS[(t.order ?? 0) % AVATAR_COLORS.length]
                  }`}
                  aria-hidden
                >
                  {t.initials || '—'}
                </span>
                <span>
                  <span className="block text-sm font-semibold text-[#102B3B]">{t.name}</span>
                  <span className="block text-xs text-slate-500">
                    {pick(t.roleFr, t.roleEn, locale)}
                    {t.specialtyFr ? ` — ${pick(t.specialtyFr, t.specialtyEn, locale)}` : ''}
                  </span>
                </span>
              </figcaption>
            </figure>
          ))}
        </div>
        <div className="mt-8 text-center">
          <Link
            href="/testimonials"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#007DA5] hover:underline"
          >
            {locale === 'en' ? 'View all testimonials' : 'Voir tous les témoignages'}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}

function News({ hp, locale }: { hp: Json; locale: AppLocale }) {
  const section = hp.newsSection ?? {};
  const cards = (section.featuredCards ?? []).filter(active).sort(byOrder);
  if (!cards.length) return null;
  return (
    <section className="overflow-hidden border-b border-slate-200/60 bg-[#F4F8FA] py-10 md:py-12">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
      <div className="flex items-end justify-between">
        <h2 className="text-2xl font-bold text-[#102B3B] md:text-3xl">
          {pick(section.titleFr, section.titleEn, locale)}
        </h2>
        <Link href="/blog" className="text-sm font-medium text-[#007DA5] hover:underline">
          {pick(section.viewAllFr, section.viewAllEn, locale)} →
        </Link>
      </div>
      <div className="mt-8 grid gap-6 md:grid-cols-3">
        {cards.map((card: Json) => (
          <Link
            key={card.id}
            href={entityHref('article', card.slug, card.slug, locale)}
            className="group overflow-hidden rounded-xl border border-slate-100 bg-white shadow-sm transition hover:shadow-md"
          >
            {card.imageUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={card.imageUrl} alt={pick(card.imageAltFr, card.imageAltEn, locale)} className="h-44 w-full object-cover" />
            )}
            <div className="p-5">
              {pick(card.badgeFr, card.badgeEn, locale) && (
                <span className="text-xs font-semibold uppercase tracking-wide text-[#007DA5]">
                  {pick(card.badgeFr, card.badgeEn, locale)}
                </span>
              )}
              <h3 className="mt-1 font-semibold leading-snug text-[#102B3B] group-hover:text-[#007DA5]">
                {pick(card.titleFr, card.titleEn, locale)}
              </h3>
              {pick(card.descriptionFr, card.descriptionEn, locale) && (
                <p className="mt-2 line-clamp-2 text-sm text-slate-500">
                  {pick(card.descriptionFr, card.descriptionEn, locale)}
                </p>
              )}
            </div>
          </Link>
        ))}
      </div>
      </div>
    </section>
  );
}

function Demo({
  hp,
  contact,
  locale,
  professions,
  brands,
}: {
  hp: Json;
  contact: Json;
  locale: AppLocale;
  professions: Json[];
  brands: Json[];
}) {
  const section = hp.demoSection ?? {};
  const isEn = locale === 'en';
  const bullets =
    isEn
      ? (section.bulletsEn ?? section.bulletsFr ?? [])
      : (section.bulletsFr ?? section.bulletsEn ?? []);

  const phoneDisplay = contact?.phoneFormatted || contact?.phone || '';
  const phoneHref = phoneDisplay.replace(/\s+/g, '');
  const emailAddress = contact?.email || '';
  const whatsapp = (contact?.whatsapp || '').replace(/[^\d]/g, '');
  const whatsappDisplay = contact?.whatsappDisplay || '+216 58 866 619';

  const professionOptions =
    professions.length > 0
      ? professions.map((p: Json) => ({
          value: p.nameFr,
          label: isEn ? p.nameEn || p.nameFr : p.nameFr,
        }))
      : [
          { value: 'Kinésithérapeute', label: isEn ? 'Physiotherapist' : 'Kinésithérapeute' },
          { value: 'Médecin du sport', label: isEn ? 'Sports physician' : 'Médecin du sport' },
        ];

  const deviceOptions =
    brands.length > 0
      ? brands.map((b: Json) => ({ value: b.name, label: b.name }))
      : [
          { value: 'InBody', label: 'InBody' },
          { value: 'Humantecar', label: 'Humantecar' },
          { value: 'Zamar', label: 'Zamar' },
        ];

  return (
    <section className="overflow-hidden bg-white py-10 md:py-12">
      <div className="mx-auto max-w-7xl px-4 md:px-8">
        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="space-y-5 lg:col-span-5">
            {pick(section.badgeFr, section.badgeEn, locale) && (
              <div className="text-xs font-extrabold uppercase tracking-wider text-[#007DA5]">
                {pick(section.badgeFr, section.badgeEn, locale)}
              </div>
            )}

            <h2 className="text-2xl font-extrabold leading-tight tracking-tight text-[#102B3B] sm:text-4xl">
              {pick(section.titleFr, section.titleEn, locale) ||
                (isEn ? 'Try the equipment in your own clinic' : 'Essayez l’appareil dans votre cabinet')}
            </h2>
            <p className="text-sm leading-relaxed text-slate-600 sm:text-base">
              {pick(section.subtitleFr, section.subtitleEn, locale) ||
                (isEn
                  ? 'Free demonstration at your clinic or in our La Soukra showroom. Our team will get back to you promptly.'
                  : 'Démonstration gratuite, chez vous ou dans nos locaux à La Soukra. Notre équipe vous rappelle très vite.')}
            </p>

            {bullets.length > 0 && (
              <ul className="space-y-2.5 pt-1 text-sm text-slate-700">
                {bullets.map((b: string, i: number) => (
                  <li key={i} className="flex items-center gap-2.5">
                    <span className="text-base font-bold leading-none text-slate-900">•</span>
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            )}

            <div className="space-y-2.5 pt-4 text-sm text-slate-700">
              <div className="font-semibold text-slate-900">
                {pick(section.directTitleFr, section.directTitleEn, locale) ||
                  (isEn ? 'Or reach us directly:' : 'Ou directement :')}
              </div>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2.5">
                {whatsapp && (
                  <a
                    href={`https://wa.me/${whatsapp}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[36px] items-center gap-1.5 font-bold text-[#007DA5] hover:underline"
                  >
                    <MessageCircle className="h-4 w-4 text-[#25D366]" />
                    <span>{whatsappDisplay}</span>
                  </a>
                )}
                {phoneDisplay && (
                  <a
                    href={`tel:${phoneHref}`}
                    className="inline-flex min-h-[36px] items-center gap-1.5 font-bold text-[#007DA5] hover:underline"
                  >
                    <Phone className="h-4 w-4 text-[#007DA5]" />
                    <span>{phoneDisplay}</span>
                  </a>
                )}
                {emailAddress && (
                  <a
                    href={`mailto:${emailAddress}`}
                    className="inline-flex min-h-[36px] items-center gap-1.5 break-all font-bold text-[#007DA5] hover:underline"
                  >
                    <Mail className="h-4 w-4 shrink-0 text-[#007DA5]" />
                    <span>{emailAddress}</span>
                  </a>
                )}
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <ContactForm
              isEn={isEn}
              defaultRequestType="Une démonstration"
              professionOptions={professionOptions}
              deviceOptions={deviceOptions}
              whatsappDigits={whatsapp}
              whatsappDisplay={whatsappDisplay}
              phoneHref={phoneHref}
              phoneDisplay={phoneDisplay}
            />
          </div>
        </div>
      </div>
    </section>
  );
}

// ---------------------------------------------------------------------------

export async function HomeContent({ locale }: { locale: AppLocale }) {
  const [hp, contact, professions, brands] = await Promise.all([
    getHomepage(),
    getContact(),
    getProfessions(),
    getBrands(),
  ]);
  if (!hp) return null;

  const hpd = hp as Json;
  const cd = (contact ?? {}) as Json;

  // Card targetId -> canonical nested entity path for the current locale.
  const pathFor = (targetId: string | undefined, kind: 'profession' | 'brand') => {
    const list = kind === 'profession' ? professions : brands;
    const item = list.find((x) => x.id === targetId);
    if (!item) return (targetId ?? '#') as ComponentProps<typeof Link>['href'];
    return entityHref(kind, item.slugFr, item.slugEn, locale);
  };

  const order = (hpd.blocksOrder?.length ? hpd.blocksOrder : [
    'hero', 'trustBadges', 'professionsSection', 'brandsSection', 'stats',
    'partnersSection', 'testimonials', 'newsSection', 'demoSection',
  ]) as string[];
  const visible = (key: string) => hpd.blocksVisibility?.[key] !== false;

  const sections: Record<string, ReactNode> = {
    hero: <Hero key="hero" hp={hpd} contact={cd} locale={locale} />,
    trustBadges: <TrustBadges key="trustBadges" hp={hpd} locale={locale} />,
    professionsSection: (
      <ProfessionsSection
        key="professionsSection"
        section={hpd.professionsSection}
        locale={locale}
        linkFor={(c) => pathFor(c.targetId, 'profession')}
      />
    ),
    brandsSection: (
      <BrandsSection
        key="brandsSection"
        section={hpd.brandsSection}
        locale={locale}
        brands={brands}
        linkFor={(c) => pathFor(c.targetId, 'brand')}
      />
    ),
    stats: <Stats key="stats" hp={hpd} locale={locale} />,
    partnersSection: <Partners key="partnersSection" hp={hpd} locale={locale} />,
    testimonials: <Testimonials key="testimonials" hp={hpd} locale={locale} />,
    newsSection: <News key="newsSection" hp={hpd} locale={locale} />,
    demoSection: (
      <Demo key="demoSection" hp={hpd} contact={cd} locale={locale} professions={professions} brands={brands} />
    ),
  };

  return <>{order.filter(visible).map((key) => sections[key] ?? null)}</>;
}
