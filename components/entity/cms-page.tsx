import sanitizeHtml from 'sanitize-html';
import { CmsLink } from '@/components/cms-link';
import { pick } from '@/lib/i18n/pick';
import { localizePath } from '@/lib/i18n/paths';
import type { AppLocale } from '@/i18n/routing';

type Json = Record<string, any>;
const arr = (v: unknown): Json[] => (Array.isArray(v) ? v : []);
const strArr = (v: unknown): string[] => (Array.isArray(v) ? v.filter((x) => typeof x === 'string') : []);

function Rich({ html, className = '' }: { html: string; className?: string }) {
  const clean = sanitizeHtml(html, {
    allowedTags: sanitizeHtml.defaults.allowedTags.concat(['img', 'h1', 'h2', 'span']),
    allowedAttributes: { ...sanitizeHtml.defaults.allowedAttributes, img: ['src', 'alt', 'class'] },
  });
  return <div className={className} dangerouslySetInnerHTML={{ __html: clean }} />;
}

function Block({ block, locale }: { block: Json; locale: AppLocale }) {
  const title = pick(block.titleFr, block.titleEn, locale);
  const subtitle = pick(block.subtitleFr, block.subtitleEn, locale);
  const content = pick(block.contentFr, block.contentEn, locale);
  const shortDesc = pick(block.shortDescFr, block.shortDescEn, locale);
  const linkLabel = pick(block.linkLabelFr, block.linkLabelEn, locale);
  const secLinkLabel = pick(block.secondaryLinkLabelFr, block.secondaryLinkLabelEn, locale);
  const img = block.imageUrl;
  const secImg = block.secondaryImageUrl;
  const bgImg = block.backgroundImageUrl;
  const gallery = strArr(block.gallery);
  const metrics = arr(block.metrics);

  const linkBtn = (url: string | undefined, label: string, primary: boolean) =>
    url && label ? (
      <CmsLink
        key={url}
        href={localizePath(url, locale)}
        className={
          primary
            ? 'rounded-md bg-[#007DA5] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#006589]'
            : 'rounded-md border border-current px-5 py-2.5 text-sm font-semibold hover:bg-white/10'
        }
      >
        {label}
      </CmsLink>
    ) : null;

  if (block.type === 'hero') {
    return (
      <section className="relative overflow-hidden rounded-3xl bg-[#102B3B] p-8 text-white shadow-lg md:p-12">
        {bgImg && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={bgImg} alt={title} className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-20" />
        )}
        <div className="relative z-10 grid items-center gap-8 lg:grid-cols-12">
          <div className={img ? 'space-y-4 lg:col-span-7' : 'space-y-4 lg:col-span-12'}>
            {block.number && (
              <span className="inline-flex rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-semibold text-cyan-300">
                {block.number}
              </span>
            )}
            {title && <h2 className="text-2xl font-extrabold md:text-4xl">{title}</h2>}
            {subtitle && <p className="text-base text-slate-200 md:text-lg">{subtitle}</p>}
            {content && <Rich html={content} className="text-sm text-slate-300" />}
            {(linkLabel || secLinkLabel) && (
              <div className="flex flex-wrap gap-3 pt-2">
                {linkBtn(block.linkUrl, linkLabel, true)}
                {linkBtn(block.secondaryLinkUrl, secLinkLabel, false)}
              </div>
            )}
          </div>
          {img && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={img} alt={title} className="h-64 w-full rounded-2xl object-cover md:h-80" />
          )}
        </div>
      </section>
    );
  }

  if (block.type === 'cta') {
    return (
      <section className="flex flex-col justify-between gap-6 rounded-2xl bg-gradient-to-r from-[#102B3B] to-[#007DA5] p-8 text-white shadow-md md:flex-row md:items-center md:p-10">
        <div className="max-w-2xl space-y-2">
          {title && <h3 className="text-xl font-extrabold md:text-2xl">{title}</h3>}
          {subtitle && <p className="text-sm text-cyan-100 md:text-base">{subtitle}</p>}
          {content && <Rich html={content} className="text-sm text-white/90" />}
        </div>
        <div className="flex shrink-0 flex-wrap gap-3">
          {linkBtn(block.linkUrl, linkLabel, true)}
          {linkBtn(block.secondaryLinkUrl, secLinkLabel, false)}
        </div>
      </section>
    );
  }

  if (block.type === 'stats' && metrics.length > 0) {
    return (
      <section className="space-y-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">
        {(title || subtitle) && (
          <div className="mx-auto max-w-2xl space-y-1 text-center">
            {title && <h3 className="text-xl font-extrabold text-[#102B3B] md:text-2xl">{title}</h3>}
            {subtitle && <p className="text-sm text-slate-600">{subtitle}</p>}
          </div>
        )}
        <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
          {metrics.map((m: Json, i: number) => (
            <div key={i} className="rounded-xl border border-slate-100 bg-slate-50 p-4 text-center">
              <div className="text-2xl font-extrabold text-[#007DA5] md:text-3xl">{m.value}</div>
              <div className="mt-1 text-xs font-medium text-slate-600">{pick(m.labelFr, m.labelEn, locale)}</div>
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (block.type === 'gallery' && gallery.length > 0) {
    return (
      <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">
        {(title || subtitle) && (
          <div className="space-y-1">
            {title && <h3 className="text-xl font-extrabold text-[#102B3B]">{title}</h3>}
            {subtitle && <p className="text-sm text-slate-600">{subtitle}</p>}
          </div>
        )}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {gallery.map((url, i) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={i} src={url} alt={title || `Gallery ${i + 1}`} className="aspect-[4/3] w-full rounded-xl border border-slate-200 object-cover" />
          ))}
        </div>
      </section>
    );
  }

  // Default rich block: text | pillar | guarantee | card | faq
  return (
    <section className="space-y-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className={img ? 'space-y-3 lg:col-span-7' : 'space-y-3 lg:col-span-12'}>
          <div className="flex items-center gap-3">
            {block.number && (
              <span className="inline-flex rounded-lg bg-[#007DA5]/10 px-2.5 py-1 text-xs font-extrabold text-[#007DA5]">
                {block.number}
              </span>
            )}
            {title && <h3 className="text-lg font-extrabold text-[#102B3B] md:text-xl">{title}</h3>}
          </div>
          {shortDesc && <p className="text-sm font-medium text-slate-500">{shortDesc}</p>}
          {subtitle && <p className="text-sm text-slate-600">{subtitle}</p>}
          {content && <Rich html={content} className="text-sm leading-relaxed text-slate-600" />}
          {(linkLabel || secLinkLabel) && (
            <div className="flex flex-wrap gap-3 pt-1">
              {linkBtn(block.linkUrl, linkLabel, true)}
              {linkBtn(block.secondaryLinkUrl, secLinkLabel, false)}
            </div>
          )}
        </div>
        {img && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={img} alt={title} className="h-56 w-full rounded-xl object-cover lg:col-span-5" />
        )}
        {secImg && !img && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={secImg} alt={title} className="h-56 w-full rounded-xl object-cover lg:col-span-5" />
        )}
      </div>
    </section>
  );
}

/** Renders the extra CMS blocks attached to a Page (contact, thank-you…). */
export function CmsExtraBlocks({ blocks, locale }: { blocks: unknown; locale: AppLocale }) {
  const list = arr(blocks)
    .filter((b: Json) => b.active !== false)
    .sort((a: Json, b: Json) => (a.order ?? 0) - (b.order ?? 0));
  if (!list.length) return null;
  return (
    <>
      {list.map((b: Json) => (
        <Block key={b.id} block={b} locale={locale} />
      ))}
    </>
  );
}

/** Custom CMS page — /{slugFr|slugEn} (systemKey == null) */
export function CmsPage({ page, locale }: { page: any; locale: AppLocale }) {
  const p = page as any;
  const blocks = arr(p.blocks)
    .filter((b: Json) => b.active !== false)
    .sort((a: Json, b: Json) => (a.order ?? 0) - (b.order ?? 0));

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-10 md:px-8 md:py-14">
      {/* Page hero */}
      {(pick(p.heroBadgeFr, p.heroBadgeEn, locale) || pick(p.titleFr, p.titleEn, locale)) && (
        <header className="space-y-3 text-center">
          {pick(p.heroBadgeFr, p.heroBadgeEn, locale) && (
            <span className="inline-block rounded-full bg-[#007DA5]/10 px-4 py-1 text-xs font-semibold uppercase tracking-wider text-[#007DA5]">
              {pick(p.heroBadgeFr, p.heroBadgeEn, locale)}
            </span>
          )}
          <h1 className="text-3xl font-bold text-[#102B3B] md:text-4xl">
            {pick(p.titleFr, p.titleEn, locale)}
          </h1>
          {pick(p.subtitleFr, p.subtitleEn, locale) && (
            <p className="mx-auto max-w-2xl text-lg text-slate-600">
              {pick(p.subtitleFr, p.subtitleEn, locale)}
            </p>
          )}
        </header>
      )}

      {/* Body HTML */}
      {pick(p.bodyHtmlFr, p.bodyHtmlEn, locale) && (
        <Rich html={pick(p.bodyHtmlFr, p.bodyHtmlEn, locale)} className="prose max-w-none text-slate-600" />
      )}

      {/* Blocks */}
      {blocks.map((b: Json) => (
        <Block key={b.id} block={b} locale={locale} />
      ))}
    </div>
  );
}
