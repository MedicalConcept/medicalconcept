import type { ComponentProps, ReactNode } from 'react';
import { Link } from '@/i18n/navigation';
import { CmsLink } from '@/components/cms-link';
import { getHomepage, getHeroSlider, getContact, getProfessions, getBrands } from '@/lib/queries';
import { pick } from '@/lib/i18n/pick';
import { localizePath, entityHref } from '@/lib/i18n/paths';
import type { AppLocale } from '@/i18n/routing';

type Json = Record<string, any>;

const active = (x: Json) => x?.active !== false;
const byOrder = (a: Json, b: Json) => (a.order ?? 0) - (b.order ?? 0);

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
        // eslint-disable-next-line @next/next/no-img-element
        <img src={imageUrl} alt={imageAlt} className="absolute inset-0 h-full w-full object-cover opacity-30" />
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
    <section className="bg-[#007DA5] py-8 text-white">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-6 px-4 md:grid-cols-4 md:px-8">
        {items.map((tb: Json) => (
          <div key={tb.id} className="text-center">
            {tb.iconUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={tb.iconUrl} alt="" className="mx-auto mb-2 h-10 w-10 object-contain" />
            )}
            <p className="text-sm font-semibold">{pick(tb.titleFr, tb.titleEn, locale)}</p>
            <p className="mt-1 text-xs text-white/80">{pick(tb.descriptionFr, tb.descriptionEn, locale)}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function CardGrid({
  section,
  locale,
  linkFor,
}: {
  section: Json;
  locale: AppLocale;
  linkFor: (card: Json) => ComponentProps<typeof Link>['href'];
}) {
  const cards = (section?.cards ?? []).filter(active).sort(byOrder);
  if (!cards.length) return null;
  return (
    <section className="mx-auto max-w-7xl px-4 py-10 md:px-8 md:py-14">
      <h2 className="text-2xl font-bold text-[#102B3B] md:text-3xl">
        {pick(section?.titleFr, section?.titleEn, locale)}
      </h2>
      {pick(section?.subtitleFr, section?.subtitleEn, locale) && (
        <p className="mt-2 text-slate-600">{pick(section?.subtitleFr, section?.subtitleEn, locale)}</p>
      )}
      <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {cards.map((card: Json) => (
          <Link
            key={card.id}
            href={linkFor(card)}
            className="group rounded-xl border border-slate-100 bg-white p-5 shadow-sm transition hover:border-[#007DA5]/40 hover:shadow-md"
          >
            {card.imageUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={card.imageUrl} alt={pick(card.titleFr, card.titleEn, locale)} className="mb-3 h-36 w-full rounded-lg object-cover" />
            )}
            <h3 className="font-semibold text-[#102B3B] group-hover:text-[#007DA5]">
              {pick(card.titleFr, card.titleEn, locale)}
            </h3>
            {pick(card.subtitleFr, card.subtitleEn, locale) && (
              <p className="mt-1 text-sm text-slate-500">{pick(card.subtitleFr, card.subtitleEn, locale)}</p>
            )}
            {pick(card.ctaLabelFr, card.ctaLabelEn, locale) && (
              <span className="mt-3 inline-block text-sm font-medium text-[#007DA5]">
                {pick(card.ctaLabelFr, card.ctaLabelEn, locale)} →
              </span>
            )}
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
    <section className="border-y border-[#183a4f] bg-[#102B3B] py-12 text-white">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-4 md:grid-cols-4 md:px-8">
        {items.map((st: Json) => (
          <div key={st.id} className="text-center">
            <p className="text-3xl font-bold text-[#4FC3E8] md:text-4xl">
              {st.prefix}
              {st.value}
              {st.suffix}
            </p>
            <p className="mt-1 text-sm text-slate-300">{pick(st.labelFr, st.labelEn, locale)}</p>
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
  return (
    <section className="mx-auto max-w-7xl px-4 py-10 md:px-8 md:py-14">
      {pick(section.badgeFr, section.badgeEn, locale) && (
        <p className="text-center text-xs font-semibold uppercase tracking-widest text-[#007DA5]">
          {pick(section.badgeFr, section.badgeEn, locale)}
        </p>
      )}
      <h2 className="mt-2 text-center text-2xl font-bold text-[#102B3B] md:text-3xl">
        {pick(section.titleFr, section.titleEn, locale)}
      </h2>
      {pick(section.subtitleFr, section.subtitleEn, locale) && (
        <p className="mx-auto mt-2 max-w-2xl text-center text-slate-600">
          {pick(section.subtitleFr, section.subtitleEn, locale)}
        </p>
      )}
      <div className="mt-8 flex flex-wrap items-center justify-center gap-8">
        {logos.map((logo: Json) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            key={logo.id}
            src={logo.src}
            alt={pick(logo.altFr, logo.altEn, locale)}
            className="h-12 w-auto object-contain opacity-70 grayscale transition hover:opacity-100 hover:grayscale-0"
          />
        ))}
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
              <figcaption className="mt-4">
                <p className="text-sm font-semibold text-[#102B3B]">{t.name}</p>
                <p className="text-xs text-slate-500">
                  {pick(t.roleFr, t.roleEn, locale)}
                  {t.specialtyFr ? ` — ${pick(t.specialtyFr, t.specialtyEn, locale)}` : ''}
                </p>
              </figcaption>
            </figure>
          ))}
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
    <section className="mx-auto max-w-7xl px-4 py-10 md:px-8 md:py-14">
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
    </section>
  );
}

function Demo({ hp, contact, locale }: { hp: Json; contact: Json; locale: AppLocale }) {
  const section = hp.demoSection ?? {};
  const bullets =
    locale === 'en'
      ? (section.bulletsEn ?? section.bulletsFr ?? [])
      : (section.bulletsFr ?? section.bulletsEn ?? []);

  const phone = contact?.phoneFormatted || contact?.phone || '';
  const whatsapp = (contact?.whatsapp || '').replace(/[^\d]/g, '');

  return (
    <section className="bg-[#007DA5] py-14 text-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 md:grid-cols-2 md:px-8">
        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-white/70">
            {pick(section.badgeFr, section.badgeEn, locale)}
          </span>
          <h2 className="mt-2 text-2xl font-bold md:text-3xl">
            {pick(section.titleFr, section.titleEn, locale)}
          </h2>
          <p className="mt-3 text-white/85">{pick(section.subtitleFr, section.subtitleEn, locale)}</p>
          {bullets.length > 0 && (
            <ul className="mt-5 space-y-2 text-sm">
              {bullets.map((b: string, i: number) => (
                <li key={i} className="flex gap-2">
                  <span className="text-[#4FC3E8]">✓</span> {b}
                </li>
              ))}
            </ul>
          )}
          <Link
            href="/contact"
            className="mt-6 inline-block rounded-md bg-white px-6 py-3 text-sm font-semibold text-[#007DA5] hover:bg-slate-100"
          >
            {pick(section.submitLabelFr, section.submitLabelEn, locale)}
          </Link>
        </div>
        <div className="rounded-xl bg-white/10 p-6 backdrop-blur">
          <h3 className="font-semibold">{pick(section.directTitleFr, section.directTitleEn, locale)}</h3>
          <p className="mt-1 text-sm text-white/80">
            {pick(section.directSubtitleFr, section.directSubtitleEn, locale)}
          </p>
          <ul className="mt-4 space-y-2 text-sm">
            {phone && <li><a href={`tel:${phone}`} className="hover:underline">{phone}</a></li>}
            {whatsapp && (
              <li>
                <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener noreferrer" className="hover:underline">
                  WhatsApp
                </a>
              </li>
            )}
          </ul>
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
      <CardGrid
        key="professionsSection"
        section={hpd.professionsSection}
        locale={locale}
        linkFor={(c) => pathFor(c.targetId, 'profession')}
      />
    ),
    brandsSection: (
      <CardGrid
        key="brandsSection"
        section={hpd.brandsSection}
        locale={locale}
        linkFor={(c) => pathFor(c.targetId, 'brand')}
      />
    ),
    stats: <Stats key="stats" hp={hpd} locale={locale} />,
    partnersSection: <Partners key="partnersSection" hp={hpd} locale={locale} />,
    testimonials: <Testimonials key="testimonials" hp={hpd} locale={locale} />,
    newsSection: <News key="newsSection" hp={hpd} locale={locale} />,
    demoSection: <Demo key="demoSection" hp={hpd} contact={cd} locale={locale} />,
  };

  return <>{order.filter(visible).map((key) => sections[key] ?? null)}</>;
}
