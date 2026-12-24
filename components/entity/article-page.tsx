import type { ReactNode } from 'react';
import sanitizeHtml from 'sanitize-html';
import { Download } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { CmsLink } from '@/components/cms-link';
import { CtaBanner } from '@/components/common/cta-banner';
import { PageHero } from '@/components/common/page-hero';
import { ArticleGallery, type ArticlePhoto } from '@/components/entity/article-gallery';
import { allCategories, articleCategories } from '@/lib/articles';
import { getAllArticles, getArticlesBySlugs, getContact, getMediaVariants } from '@/lib/queries';
import { mediaSrcSet } from '@/lib/media';
import { pick } from '@/lib/i18n/pick';
import { localizePath, entityHref, entityUrl } from '@/lib/i18n/paths';
import type { AppLocale } from '@/i18n/routing';

type Json = Record<string, any>;
const arr = (v: unknown): Json[] => (Array.isArray(v) ? v : []);
const strArr = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x) => typeof x === 'string') : []);

function SideCard({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs">
      <h2 className="mb-3 text-base font-bold text-[#102B3B]">{title}</h2>
      {children}
    </section>
  );
}

/** Article detail page: /blog/articles/{slugFr}, /en/articles/{slugEn} */
export async function ArticlePage({ article, locale }: { article: any; locale: AppLocale }) {
  const a = article as any;
  const isEn = locale === 'en';
  const tt = (fr: string, en: string) => (isEn ? en : fr);
  const relatedSlugs = strArr(a.relatedSlugs);
  const [found, articles, variants, contact] = await Promise.all([
    getArticlesBySlugs(relatedSlugs),
    getAllArticles(),
    getMediaVariants(),
    getContact(),
  ]);
  // Keep the order chosen in the CMS.
  const related = relatedSlugs.flatMap((slug) => found.find((r) => r.slugFr === slug || r.slugEn === slug) ?? []);

  const title = pick(a.titleFr, a.titleEn, locale);
  // The meta line normally already contains the date.
  const meta =
    pick(a.metaFr, a.metaEn, locale) || pick(a.publishedDateLabelFr, a.publishedDateLabelEn, locale);
  const tagsEn = strArr(a.tagsEn);
  const tags = isEn && tagsEn.length ? tagsEn : strArr(a.tagsFr);
  const categories = articleCategories(a, locale);
  const activeKeys = new Set(categories.map((c) => c.key));

  const image = a.coverImageUrl || a.imageUrl;
  const imageAlt = pick(a.imageAltFr, a.imageAltEn, locale) || title;
  const gallery: ArticlePhoto[] = arr(a.gallery).map((g) => ({
    url: g.url,
    alt: pick(g.altFr, g.altEn, locale) || title,
    caption: pick(g.captionFr, g.captionEn, locale) || undefined,
  }));

  const sections = arr(a.sections).map((sec, i) => {
    const bulletsEn = strArr(sec.bulletsEn);
    return {
      id: String(sec.id ?? `section-${i + 1}`),
      title: pick(sec.titleFr, sec.titleEn, locale),
      paragraphs: pick(sec.contentFr, sec.contentEn, locale).split(/\n{2,}/).filter(Boolean),
      bullets: isEn && bulletsEn.length ? bulletsEn : strArr(sec.bulletsFr),
    };
  });
  const bodyHtml = pick(a.bodyHtmlFr, a.bodyHtmlEn, locale);
  const intro = pick(a.introFr, a.introEn, locale);

  const callout = a.callout as Json | null;
  const calloutTitle = pick(callout?.titleFr, callout?.titleEn, locale);
  const calloutLink = (pick(callout?.linkTextFr, callout?.linkTextEn, locale) || tt('En savoir plus', 'Learn more')).replace(/\s*→\s*$/, '');
  const cta = a.ctaButtons as Json | null;
  const primaryCta = pick(cta?.primaryTextFr, cta?.primaryTextEn, locale);
  const secondaryCta = pick(cta?.secondaryTextFr, cta?.secondaryTextEn, locale);

  const banner = a.bottomBanner as Json | null;
  const shareUrl = encodeURIComponent(
    `${(process.env.NEXT_PUBLIC_SITE_URL ?? '').replace(/\/$/, '')}${entityUrl('article', a.slugFr, a.slugEn, locale)}`
  );
  const shareLinks = [
    { label: 'WhatsApp', href: `https://api.whatsapp.com/send?text=${encodeURIComponent(`${title} - `)}${shareUrl}`, className: 'bg-emerald-50 text-emerald-800 hover:bg-emerald-100' },
    { label: 'Facebook', href: `https://www.facebook.com/sharer/sharer.php?u=${shareUrl}`, className: 'bg-blue-50 text-blue-700 hover:bg-blue-100' },
    { label: 'LinkedIn', href: `https://www.linkedin.com/sharing/share-offsite/?url=${shareUrl}`, className: 'bg-sky-50 text-sky-800 hover:bg-sky-100' },
  ];

  const text = 'text-base leading-relaxed text-slate-700';

  return (
    <>
      <article>
        <PageHero
          badge={
            <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#007DA5]">
              {categories.map((c, i) => (
                <span key={c.key} className="flex items-center gap-2">
                  {i > 0 && <span aria-hidden="true" className="text-slate-300">/</span>}
                  <Link href={{ pathname: '/articles', query: { category: c.key } }} className="hover:underline">
                    {c.label}
                  </Link>
                </span>
              ))}
            </div>
          }
          title={title}
          wideTitle
          subtitle={pick(a.subtitleFr, a.subtitleEn, locale)}
          crumbs={[
            { label: tt('Accueil', 'Home'), href: '/' },
            { label: 'Blog', href: '/blog' },
            { label: tt('Tous les articles', 'All articles'), href: '/articles' },
            { label: title },
          ]}
        >
          {meta && <p className="text-[13px] font-semibold text-slate-600">{meta}</p>}
        </PageHero>

        <div className="mx-auto grid max-w-7xl items-start gap-10 px-4 py-12 md:px-8 md:py-16 lg:grid-cols-12 lg:gap-12">
          <div className="min-w-0 space-y-10 lg:col-span-8">
            {gallery.length > 0 ? (
              <ArticleGallery photos={[...(image ? [{ url: image, alt: imageAlt }] : []), ...gallery]} isEn={isEn} />
            ) : (
              image && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={image}
                  srcSet={mediaSrcSet(image, variants)}
                  sizes="(max-width: 1024px) 100vw, 800px"
                  alt={imageAlt}
                  fetchPriority="high"
                  className="aspect-video w-full rounded-2xl border border-slate-200 bg-[#e9f4f8] object-contain"
                />
              )
            )}

            {intro && <p className={text}>{intro}</p>}
            {bodyHtml && (
              <div className="prose prose-slate max-w-none" dangerouslySetInnerHTML={{ __html: sanitizeHtml(bodyHtml) }} />
            )}

            {sections.map((sec) => (
              <section key={sec.id} id={sec.id} className="scroll-mt-28 space-y-3">
                {sec.title && (
                  <h2 className="text-xl font-extrabold tracking-tight text-[#102B3B] sm:text-2xl">{sec.title}</h2>
                )}
                {sec.paragraphs.map((para, i) => (
                  <p key={i} className={text}>{para}</p>
                ))}
                {sec.bullets.length > 0 && (
                  <ul className={`list-disc space-y-2 pl-6 marker:text-[#007DA5] ${text}`}>
                    {sec.bullets.map((bullet, i) => (
                      <li key={i}>{bullet}</li>
                    ))}
                  </ul>
                )}
              </section>
            ))}

            {a.videoUrl && <video src={a.videoUrl} controls preload="metadata" className="w-full rounded-2xl bg-black" />}

            {a.pdfUrl && (
              <a
                href={a.pdfUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 font-bold text-[#007DA5] hover:underline"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                {tt('Télécharger le document (PDF)', 'Download the document (PDF)')}
              </a>
            )}

            {calloutTitle && (
              <aside className="space-y-2.5 rounded-2xl border border-slate-200/80 bg-[#f0f6fa] p-6 sm:p-7">
                <h2 className="text-lg font-bold text-[#102B3B]">{calloutTitle}</h2>
                <p className="text-sm leading-relaxed text-slate-600">
                  {pick(callout?.descriptionFr, callout?.descriptionEn, locale)}
                </p>
                {callout?.linkUrl && (
                  <CmsLink
                    href={localizePath(callout.linkUrl, locale)}
                    className="inline-flex min-h-[36px] items-center text-sm font-bold text-[#007DA5] hover:underline"
                  >
                    {calloutLink} →
                  </CmsLink>
                )}
              </aside>
            )}

            {(primaryCta || secondaryCta) && (
              <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                {primaryCta && (
                  <CmsLink
                    href={localizePath(cta?.primaryUrl || '/contact?type=demo', locale)}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#007DA5] px-6 py-3 text-sm font-bold text-white shadow-xs transition-colors hover:bg-[#006589]"
                  >
                    {primaryCta}
                  </CmsLink>
                )}
                {secondaryCta && (
                  <CmsLink
                    href={localizePath(cta?.secondaryUrl || '/marques', locale)}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-slate-300 bg-slate-50 px-6 py-3 text-sm font-bold text-[#102B3B] transition-colors hover:bg-slate-100"
                  >
                    {secondaryCta}
                  </CmsLink>
                )}
              </div>
            )}
          </div>

          <aside className="space-y-6 lg:col-span-4">
            {sections.some((s) => s.title) && (
              <SideCard title={pick(a.sidebarTitleFr, a.sidebarTitleEn, locale) || tt('Dans cet article', 'In this article')}>
                <nav aria-label={tt('Sommaire', 'Contents')} className="text-sm font-medium text-[#007DA5]">
                  {sections.filter((s) => s.title).map((s) => (
                    <a key={s.id} href={`#${s.id}`} className="block py-2 leading-snug hover:underline">{s.title}</a>
                  ))}
                  {gallery.length > 0 && (
                    <a href="#galerie-photos" className="block py-2 font-semibold leading-snug hover:underline">{tt('Galerie photos', 'Photo gallery')}</a>
                  )}
                </nav>
              </SideCard>
            )}

            <SideCard title={tt('Catégories', 'Categories')}>
              <div className="flex flex-wrap gap-2">
                {allCategories(articles, locale).map((c) => (
                  <Link
                    key={c.key}
                    href={{ pathname: '/articles', query: { category: c.key } }}
                    className={`rounded-full border px-3.5 py-2 text-[13px] transition-colors ${
                      activeKeys.has(c.key)
                        ? 'border-[#007DA5] bg-[#007DA5] font-bold text-white'
                        : 'border-slate-200 font-medium text-[#007DA5] hover:border-[#007DA5]'
                    }`}
                  >
                    {c.label}
                  </Link>
                ))}
              </div>
            </SideCard>

            {tags.length > 0 && (
              <SideCard title={'TAGS'}>
                <div className="flex flex-wrap gap-2">
                  {tags.map((tag) => (
                    <Link
                      key={tag}
                      href={{ pathname: '/articles', query: { q: tag } }}
                      className="rounded-full bg-[#e9f4f8] px-3.5 py-2 text-[13px] font-medium text-[#006589] transition-colors hover:bg-[#d5ebf3]"
                    >
                      {tag}
                    </Link>
                  ))}
                </div>
              </SideCard>
            )}

            <section className="rounded-2xl border border-slate-200/90 bg-white p-6 shadow-xs">
              <div className="flex items-center gap-3">
                <span aria-hidden="true" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#007DA5]/10 font-extrabold text-[#007DA5]">MC</span>
                <div>
                  <p className="text-sm font-bold text-[#102B3B]">Medical Concept</p>
                  <p className="text-xs text-slate-600">{tt('Équipe éditoriale & Experts cliniques', 'Editorial team and clinical specialists')}</p>
                </div>
              </div>
              <p className="mt-4 text-[13px] leading-relaxed text-slate-600">
                {tt(
                  "Retrouvez nos analyses cliniques, retours d'expérience et actualités sur les équipements de pointe en Tunisie.",
                  'Read our clinical analyses, field reports and news on advanced medical equipment in Tunisia.'
                )}
              </p>
            </section>

            <SideCard title={tt("PARTAGER L'ARTICLE", 'SHARE THIS ARTICLE')}>
              <div className="flex gap-2">
                {shareLinks.map((s) => (
                  <a
                    key={s.label}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`flex min-h-[44px] flex-1 items-center justify-center rounded-xl text-[13px] font-bold transition-colors ${s.className}`}
                  >
                    {s.label}
                  </a>
                ))}
              </div>
            </SideCard>
          </aside>
        </div>
      </article>

      {related.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 pb-12 md:px-8 md:pb-16">
          <h2 className="border-t border-slate-200 pt-8 text-2xl font-extrabold tracking-tight text-[#102B3B] sm:text-3xl">
            {tt('À lire aussi', 'Related reading')}
          </h2>
          <div className="mt-6 grid gap-6 md:grid-cols-3">
            {related.slice(0, 3).map((r) => {
              const cover = r.coverImageUrl || r.imageUrl;
              return (
                <Link
                  key={r.id}
                  href={entityHref('article', r.slugFr, r.slugEn, locale)}
                  className="group rounded-2xl border border-slate-200/90 bg-white p-5 shadow-xs transition-shadow hover:shadow-md"
                >
                  <div className="mb-4 aspect-[16/10] overflow-hidden rounded-xl bg-[#e9f4f8]">
                    {cover && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={cover}
                        srcSet={mediaSrcSet(cover, variants)}
                        sizes="(max-width: 768px) 100vw, 33vw"
                        alt=""
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    )}
                  </div>
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#007DA5]">
                    {pick(r.badgeFr, r.badgeEn, locale)}
                  </p>
                  <h3 className="mt-1.5 font-bold leading-snug text-[#102B3B] transition-colors group-hover:text-[#007DA5]">
                    {pick(r.titleFr, r.titleEn, locale)}
                  </h3>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      <CtaBanner
        locale={locale}
        title={pick(banner?.titleFr, banner?.titleEn, locale) || tt("Besoin d'un conseil ou d'une démonstration ?", 'Need advice or a demonstration?')}
        text={
          pick(banner?.descriptionFr, banner?.descriptionEn, locale) ||
          tt('Notre équipe vous accompagne partout en Tunisie.', 'Our team supports you across Tunisia.')
        }
        primary={{
          href: banner?.buttonUrl || '/contact?type=demo',
          label: pick(banner?.buttonTextFr, banner?.buttonTextEn, locale) || tt('Demander une démo', 'Request a demo'),
        }}
        whatsapp={contact?.whatsapp}
        whatsappDisplay={contact?.whatsappDisplay}
        whatsappText={pick(banner?.whatsappMsgFr, banner?.whatsappMsgEn, locale) || tt('Bonjour Medical Concept', 'Hello Medical Concept')}
      />
    </>
  );
}
