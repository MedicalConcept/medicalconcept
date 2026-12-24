import { Link } from '@/i18n/navigation';
import { CmsLink } from '@/components/cms-link';
import { PageHero } from '@/components/common/page-hero';
import { getProductsByIds, getBrands, getContact } from '@/lib/queries';
import { pick } from '@/lib/i18n/pick';
import { localizePath, entityHref } from '@/lib/i18n/paths';
import type { AppLocale } from '@/i18n/routing';

type Json = Record<string, any>;
const arr = (v: unknown): Json[] => (Array.isArray(v) ? v : []);
const strArr = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x) => typeof x === 'string') : []);

/** Profession detail page — /{slugFr|slugEn} */
export async function ProfessionPage({ profession, locale }: { profession: any; locale: AppLocale }) {
  const p = profession as any;
  const [recommendedProducts, contact] = await Promise.all([
    getProductsByIds(arr(p.recommendedDeviceIds).map(String)),
    getContact(),
  ]);
  const brands = p.recommendedBrandIds?.length ? await getBrands() : [];
  const recommendedBrands = brands.filter((b) => strArr(p.recommendedBrandIds).includes(b.id));

  const heroImage = p.heroImageUrl || p.coverImageUrl;
  const isEn = locale === 'en';
  const name = pick(p.nameFr, p.nameEn, locale);
  const ctaLabel = pick(p.heroCtaLabelFr, p.heroCtaLabelEn, locale) || (isEn ? 'Request a demo' : 'Demander une démo');
  const ctaUrl = p.heroCtaUrl || `/contact?profession=${encodeURIComponent(p.nameFr || name)}&type=demo`;
  const whatsapp = String(contact?.whatsapp || '').replace(/\D/g, '');
  const whatsappIntro = pick(p.whatsappIntroFr, p.whatsappIntroEn, locale);

  return (
    <article>
      {/* Hero */}
      <PageHero
        badge={pick(p.heroBadgeFr, p.heroBadgeEn, locale)}
        title={pick(p.heroHeadlineFr || p.nameFr, p.heroHeadlineEn || p.nameEn, locale)}
        subtitle={pick(p.heroSubheadlineFr, p.heroSubheadlineEn, locale)}
        crumbs={[
          { label: isEn ? 'Home' : 'Accueil', href: '/' },
          { label: isEn ? 'Solutions by profession' : 'Solutions par métier', href: '/solutions' },
          { label: name },
        ]}
        media={
          heroImage && (
            <div className="aspect-[4/3] overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-md">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={heroImage}
                alt={pick(p.heroImageAltFr, p.heroImageAltEn, locale)}
                className="h-full w-full object-cover"
              />
            </div>
          )
        }
      >
        <div className="flex flex-wrap items-center gap-3">
          <CmsLink
            href={localizePath(ctaUrl, locale)}
            className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#007DA5] px-6 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#006687]"
          >
            {ctaLabel}
          </CmsLink>
          {whatsapp && (
            <a
              href={`https://wa.me/${whatsapp}${whatsappIntro ? `?text=${encodeURIComponent(whatsappIntro)}` : ''}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[#007DA5] bg-white/60 px-6 py-3 text-sm font-semibold text-[#007DA5] transition-colors hover:bg-sky-50"
            >
              WhatsApp
            </a>
          )}
        </div>
      </PageHero>

      {/* Overview */}
      {pick(p.overviewFr, p.overviewEn, locale) && (
        <section className="mx-auto max-w-4xl px-4 py-12 md:px-8">
          <p className="text-lg leading-relaxed text-slate-600">
            {pick(p.overviewFr, p.overviewEn, locale)}
          </p>
        </section>
      )}

      {/* Expectations */}
      {arr(p.expectations).length > 0 && (
        <section className="bg-slate-50 py-12">
          <div className="mx-auto max-w-7xl px-4 md:px-8">
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {arr(p.expectations).map((e: Json, i: number) => (
                <div key={i} className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
                  <h3 className="font-semibold text-[#102B3B]">{pick(e.titleFr, e.titleEn, locale)}</h3>
                  {pick(e.descriptionFr, e.descriptionEn, locale) && (
                    <p className="mt-2 text-sm text-slate-600">{pick(e.descriptionFr, e.descriptionEn, locale)}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Benefits */}
      {arr(p.benefits).length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-12 md:px-8">
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {arr(p.benefits).map((b: Json, i: number) => (
              <div key={i} className="rounded-xl border border-[#007DA5]/20 bg-[#f0f9fc] p-5">
                <h3 className="font-semibold text-[#102B3B]">{pick(b.titleFr, b.titleEn, locale)}</h3>
                {pick(b.descriptionFr, b.descriptionEn, locale) && (
                  <p className="mt-2 text-sm text-slate-600">{pick(b.descriptionFr, b.descriptionEn, locale)}</p>
                )}
                {pick(b.metricFr, b.metricEn, locale) && (
                  <p className="mt-3 text-2xl font-bold text-[#007DA5]">{pick(b.metricFr, b.metricEn, locale)}</p>
                )}
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Solutions */}
      {arr(p.solutionsItems).length > 0 && (
        <section className="bg-[#102B3B] py-14 text-white">
          <div className="mx-auto max-w-7xl px-4 md:px-8">
            <h2 className="text-2xl font-bold md:text-3xl">
              {pick(p.solutionsSectionTitleFr, p.solutionsSectionTitleEn, locale) ||
                (locale === 'en' ? 'Recommended Solutions' : 'Solutions Recommandées')}
            </h2>
            {pick(p.solutionsSectionSubtitleFr, p.solutionsSectionSubtitleEn, locale) && (
              <p className="mt-2 text-slate-300">
                {pick(p.solutionsSectionSubtitleFr, p.solutionsSectionSubtitleEn, locale)}
              </p>
            )}
            <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {arr(p.solutionsItems).map((s: Json, i: number) => (
                <div key={s.id ?? i} className="overflow-hidden rounded-xl bg-white/5 ring-1 ring-white/10">
                  {s.imageUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={s.imageUrl} alt={pick(s.imageAltFr, s.imageAltEn, locale)} className="h-44 w-full object-cover" />
                  )}
                  <div className="p-5">
                    {pick(s.badgeFr, s.badgeEn, locale) && (
                      <span className="text-xs font-semibold uppercase tracking-wide text-[#4FC3E8]">
                        {pick(s.badgeFr, s.badgeEn, locale)}
                      </span>
                    )}
                    <h3 className="mt-1 font-semibold">{pick(s.titleFr, s.titleEn, locale)}</h3>
                    {pick(s.subtitleFr, s.subtitleEn, locale) && (
                      <p className="text-sm text-slate-300">{pick(s.subtitleFr, s.subtitleEn, locale)}</p>
                    )}
                    {pick(s.descriptionFr, s.descriptionEn, locale) && (
                      <p className="mt-2 text-sm text-slate-400">{pick(s.descriptionFr, s.descriptionEn, locale)}</p>
                    )}
                    {strArr(s.highlightsFr).length > 0 && (
                      <ul className="mt-3 space-y-1 text-sm">
                        {(locale === 'en' ? strArr(s.highlightsEn) : strArr(s.highlightsFr)).map((h: string, j: number) => (
                          <li key={j} className="flex gap-2 text-slate-300">
                            <span className="text-[#4FC3E8]">✓</span> {h}
                          </li>
                        ))}
                      </ul>
                    )}
                    {(s.linkUrl || s.brandId) && (
                      <CmsLink
                        href={s.linkUrl
                          ? localizePath(s.linkUrl, locale)
                          : entityHref('brand', s.brandSlugFr ?? s.brandId ?? '', s.brandSlugEn ?? s.brandId ?? '', locale)}
                        className="mt-4 inline-block text-sm font-medium text-[#4FC3E8] hover:underline"
                      >
                        {pick(s.linkLabelFr, s.linkLabelEn, locale) || (locale === 'en' ? 'Learn more' : 'En savoir plus')} →
                      </CmsLink>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Recommended products */}
      {recommendedProducts.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-12 md:px-8">
          <h2 className="text-2xl font-bold text-[#102B3B]">
            {locale === 'en' ? 'Recommended Equipment' : 'Équipements Recommandés'}
          </h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {recommendedProducts.map((prod) => (
              <Link
                key={prod.id}
                href={{ pathname: '/contact', query: { device: prod.nameFr } }}
                className="rounded-xl border border-slate-100 bg-white p-4 text-center shadow-sm transition hover:shadow-md"
              >
                {prod.image && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={prod.image} alt={pick(prod.imageAltFr, prod.imageAltEn, locale)} className="mx-auto h-32 w-full object-contain" />
                )}
                <p className="mt-2 text-sm font-semibold text-[#102B3B]">
                  {pick(prod.nameFr, prod.nameEn, locale)}
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Recommended brands */}
      {recommendedBrands.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pb-12 md:px-8">
          <div className="flex flex-wrap gap-3">
            {recommendedBrands.map((b) => (
              <Link
                key={b.id}
                href={entityHref('brand', b.slugFr, b.slugEn, locale)}
                className="rounded-full border border-[#007DA5]/30 px-5 py-2 text-sm font-medium text-[#007DA5] hover:bg-[#007DA5] hover:text-white"
              >
                {b.name}
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Why choose us */}
      {strArr(locale === 'en' ? p.whyChooseUsEn : p.whyChooseUsFr).length > 0 && (
        <section className="bg-slate-50 py-12">
          <div className="mx-auto max-w-4xl px-4 md:px-8">
            <h2 className="text-2xl font-bold text-[#102B3B]">
              {locale === 'en' ? 'Why Medical Concept' : 'Pourquoi Medical Concept'}
            </h2>
            <ul className="mt-5 space-y-3">
              {strArr(locale === 'en' ? p.whyChooseUsEn : p.whyChooseUsFr).map((w: string, i: number) => (
                <li key={i} className="flex gap-3 text-slate-600">
                  <span className="mt-0.5 text-[#007DA5]">✓</span> {w}
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* Section 4: testimonials or accompaniment */}
      {p.section4Variant === 'accompaniment' ? (
        pick(p.accompanimentTextFr, p.accompanimentTextEn, locale) && (
          <section className="mx-auto max-w-4xl px-4 py-12 md:px-8">
            <p className="text-lg leading-relaxed text-slate-600">
              {pick(p.accompanimentTextFr, p.accompanimentTextEn, locale)}
            </p>
          </section>
        )
      ) : arr(p.testimonials).length > 0 ? (
        <section className="bg-slate-50 py-12">
          <div className="mx-auto grid max-w-7xl gap-6 px-4 md:grid-cols-2 md:px-8">
            {arr(p.testimonials).map((t: Json, i: number) => (
              <figure key={t.id ?? i} className="rounded-xl border border-slate-100 bg-white p-6 shadow-sm">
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
        </section>
      ) : null}

      {/* Single testimonial block */}
      {p.testimonial && pick(p.testimonial.quoteFr, p.testimonial.quoteEn, locale) && (
        <section className="mx-auto max-w-4xl px-4 py-12 md:px-8">
          <figure className="rounded-xl border-l-4 border-[#007DA5] bg-slate-50 p-6">
            <blockquote className="text-lg italic text-slate-700">
              “{pick(p.testimonial.quoteFr, p.testimonial.quoteEn, locale)}”
            </blockquote>
            <figcaption className="mt-3 text-sm font-semibold text-[#102B3B]">
              {pick(p.testimonial.roleFr, p.testimonial.roleEn, locale)}
            </figcaption>
          </figure>
        </section>
      )}

      {/* FAQs */}
      {arr(p.faqs).length > 0 && (
        <section className="mx-auto max-w-4xl px-4 py-12 md:px-8">
          <h2 className="text-2xl font-bold text-[#102B3B]">
            {locale === 'en' ? 'Frequently Asked Questions' : 'Questions Fréquentes'}
          </h2>
          <div className="mt-6 space-y-4">
            {arr(p.faqs).map((f: Json, i: number) => (
              <details key={i} className="rounded-xl border border-slate-100 bg-white p-5 shadow-sm">
                <summary className="cursor-pointer font-semibold text-[#102B3B]">
                  {pick(f.questionFr, f.questionEn, locale)}
                </summary>
                <p className="mt-3 text-sm leading-relaxed text-slate-600">
                  {pick(f.answerFr, f.answerEn, locale)}
                </p>
              </details>
            ))}
          </div>
        </section>
      )}

      {/* Bottom CTA */}
      {p.bottomCta && (
        <section className="bg-[#007DA5] py-12 text-white">
          <div className="mx-auto max-w-4xl px-4 text-center md:px-8">
            <h2 className="text-2xl font-bold">{pick(p.bottomCta.titleFr, p.bottomCta.titleEn, locale)}</h2>
            {pick(p.bottomCta.subtitleFr, p.bottomCta.subtitleEn, locale) && (
              <p className="mt-2 text-white/85">{pick(p.bottomCta.subtitleFr, p.bottomCta.subtitleEn, locale)}</p>
            )}
            <CmsLink
              href={localizePath(p.bottomCta.linkUrl || '/contact', locale)}
              className="mt-6 inline-block rounded-md bg-white px-6 py-3 text-sm font-semibold text-[#007DA5] hover:bg-slate-100"
            >
              {pick(p.bottomCta.buttonTextFr, p.bottomCta.buttonTextEn, locale) ||
                (locale === 'en' ? 'Contact us' : 'Nous contacter')}
            </CmsLink>
          </div>
        </section>
      )}
    </article>
  );
}
