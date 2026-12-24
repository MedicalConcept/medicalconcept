import { Link } from '@/i18n/navigation';
import { CmsLink } from '@/components/cms-link';
import { PageHero } from '@/components/common/page-hero';
import { getArticlesBySlugs } from '@/lib/queries';
import { pick } from '@/lib/i18n/pick';
import { localizePath, entityHref } from '@/lib/i18n/paths';
import type { AppLocale } from '@/i18n/routing';

type Json = Record<string, any>;
const arr = (v: unknown): Json[] => (Array.isArray(v) ? v : []);
const strArr = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x) => typeof x === 'string') : []);

/** Article detail page — /{slugFr|slugEn} */
export async function ArticlePage({ article, locale }: { article: any; locale: AppLocale }) {
  const a = article as any;
  const related = a.relatedSlugs?.length ? await getArticlesBySlugs(strArr(a.relatedSlugs)) : [];

  const category = pick(a.categoryFr, a.categoryEn, locale);
  const isEn = locale === 'en';
  const title = pick(a.titleFr, a.titleEn, locale);
  // The meta line normally already contains the date.
  const meta =
    pick(a.metaFr, a.metaEn, locale) || pick(a.publishedDateLabelFr, a.publishedDateLabelEn, locale);
  const tags = locale === 'en' ? strArr(a.tagsEn) : strArr(a.tagsFr);
  const displayTags = tags.length ? tags : strArr(a.tagsFr);

  return (
    <article>
      <PageHero
        badge={category}
        title={title}
        subtitle={pick(a.subtitleFr, a.subtitleEn, locale)}
        crumbs={[
          { label: isEn ? 'Home' : 'Accueil', href: '/' },
          { label: 'Blog', href: '/blog' },
          { label: isEn ? 'All articles' : 'Tous les articles', href: '/articles' },
          { label: title },
        ]}
      >
        {meta && <p className="text-[13px] font-semibold text-slate-600">{meta}</p>}
      </PageHero>

      <div className="mx-auto max-w-4xl px-4 py-10 md:px-8 md:py-14">
        {/* Cover */}
        {a.imageUrl && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={a.imageUrl}
            alt={pick(a.imageAltFr, a.imageAltEn, locale)}
            className="w-full rounded-xl object-cover"
          />
        )}

        {/* Intro */}
        {pick(a.introFr, a.introEn, locale) && (
          <p className="mt-8 text-lg leading-relaxed text-slate-700">
            {pick(a.introFr, a.introEn, locale)}
          </p>
        )}

        {/* Sections */}
        {arr(a.sections).map((sec: Json, i: number) => (
          <section key={sec.id ?? i} className="mt-10">
            {pick(sec.titleFr, sec.titleEn, locale) && (
              <h2 className="text-xl font-bold text-[#102B3B] md:text-2xl">
                {pick(sec.titleFr, sec.titleEn, locale)}
              </h2>
            )}
            {pick(sec.contentFr, sec.contentEn, locale) && (
              <div className="mt-3 space-y-3 text-slate-600 leading-relaxed">
                {pick(sec.contentFr, sec.contentEn, locale)
                  .split(/\n{2,}/)
                  .map((para: string, j: number) => (
                    <p key={j}>{para}</p>
                  ))}
              </div>
            )}
            {arr(sec.bulletsFr).length > 0 && (
              <ul className="mt-3 space-y-2">
                {(locale === 'en' ? strArr(sec.bulletsEn) : strArr(sec.bulletsFr)).map((b: string, j: number) => (
                  <li key={j} className="flex gap-2 text-slate-600">
                    <span className="text-[#007DA5]">•</span> {b}
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}

        {/* Callout */}
        {a.callout && pick(a.callout.titleFr, a.callout.titleEn, locale) && (
          <aside className="mt-10 rounded-xl border-l-4 border-[#007DA5] bg-[#f0f9fc] p-6">
            <h3 className="font-semibold text-[#102B3B]">
              {pick(a.callout.titleFr, a.callout.titleEn, locale)}
            </h3>
            {pick(a.callout.descriptionFr, a.callout.descriptionEn, locale) && (
              <p className="mt-2 text-sm text-slate-600">
                {pick(a.callout.descriptionFr, a.callout.descriptionEn, locale)}
              </p>
            )}
            {a.callout.linkUrl && (
              <CmsLink href={localizePath(a.callout.linkUrl, locale)} className="mt-3 inline-block text-sm font-medium text-[#007DA5] hover:underline">
                {pick(a.callout.linkTextFr, a.callout.linkTextEn, locale) || (locale === 'en' ? 'Learn more' : 'En savoir plus')} →
              </CmsLink>
            )}
          </aside>
        )}

        {/* CTA buttons */}
        {a.ctaButtons && (
          <div className="mt-10 flex flex-wrap gap-3">
            {(a.ctaButtons.primaryUrl || a.ctaButtons.primaryTextFr) && (
              <CmsLink
                href={localizePath(a.ctaButtons.primaryUrl || '/contact', locale)}
                className="rounded-md bg-[#007DA5] px-6 py-3 text-sm font-semibold text-white hover:bg-[#006589]"
              >
                {pick(a.ctaButtons.primaryTextFr, a.ctaButtons.primaryTextEn, locale)}
              </CmsLink>
            )}
            {(a.ctaButtons.secondaryUrl || a.ctaButtons.secondaryTextFr) && (
              <CmsLink
                href={localizePath(a.ctaButtons.secondaryUrl || '/contact', locale)}
                className="rounded-md border border-[#007DA5] px-6 py-3 text-sm font-semibold text-[#007DA5] hover:bg-[#007DA5]/5"
              >
                {pick(a.ctaButtons.secondaryTextFr, a.ctaButtons.secondaryTextEn, locale)}
              </CmsLink>
            )}
          </div>
        )}

        {/* Tags */}
        {displayTags.length > 0 && (
          <div className="mt-10 flex flex-wrap gap-2">
            {displayTags.map((t: string, i: number) => (
              <span key={i} className="rounded-full bg-slate-100 px-3 py-1 text-xs text-slate-600">
                {t}
              </span>
            ))}
          </div>
        )}

        {/* Bottom banner */}
        {a.bottomBanner && pick(a.bottomBanner.titleFr, a.bottomBanner.titleEn, locale) && (
          <section className="mt-12 rounded-xl bg-[#102B3B] p-8 text-white">
            <h2 className="text-xl font-bold">{pick(a.bottomBanner.titleFr, a.bottomBanner.titleEn, locale)}</h2>
            {pick(a.bottomBanner.descriptionFr, a.bottomBanner.descriptionEn, locale) && (
              <p className="mt-2 text-sm text-slate-300">
                {pick(a.bottomBanner.descriptionFr, a.bottomBanner.descriptionEn, locale)}
              </p>
            )}
            {a.bottomBanner.buttonUrl && (
              <CmsLink
                href={localizePath(a.bottomBanner.buttonUrl, locale)}
                className="mt-4 inline-block rounded-md bg-[#007DA5] px-5 py-2.5 text-sm font-semibold hover:bg-[#006589]"
              >
                {pick(a.bottomBanner.buttonTextFr, a.bottomBanner.buttonTextEn, locale)}
              </CmsLink>
            )}
          </section>
        )}

        {/* Related articles */}
        {related.length > 0 && (
          <section className="mt-14">
            <h2 className="text-xl font-bold text-[#102B3B]">
              {locale === 'en' ? 'Related Articles' : 'Articles Associés'}
            </h2>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              {related.slice(0, 4).map((r) => (
                <Link
                  key={r.id}
                  href={entityHref('article', r.slugFr, r.slugEn, locale)}
                  className="rounded-xl border border-slate-100 p-4 transition hover:shadow-md"
                >
                  <p className="font-semibold text-[#102B3B]">{pick(r.titleFr, r.titleEn, locale)}</p>
                  {pick(r.subtitleFr, r.subtitleEn, locale) && (
                    <p className="mt-1 line-clamp-2 text-sm text-slate-500">
                      {pick(r.subtitleFr, r.subtitleEn, locale)}
                    </p>
                  )}
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </article>
  );
}
