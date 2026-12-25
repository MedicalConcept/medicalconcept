import { useTranslations } from 'next-intl';
import type { ReactNode } from 'react';
import sanitizeHtml from 'sanitize-html';
import { PageHero } from '@/components/common/page-hero';
import { CmsExtraBlocks } from '@/components/entity/cms-page';
import type { getPageBySystemKey } from '@/lib/queries';
import { pick } from '@/lib/i18n/pick';
import type { AppLocale } from '@/i18n/routing';

interface LegalDocumentProps {
  page: Awaited<ReturnType<typeof getPageBySystemKey>>;
  locale: AppLocale;
  crumb: string;
  defaultTitle: string;
  defaultSubtitle: string;
  /** Placeholder CMS bodies that should not be displayed. */
  seedBodies: string[];
  children: ReactNode;
}

/** Shared shell for the legal notice and privacy policy pages. */
export function LegalDocument({
  page,
  locale,
  crumb,
  defaultTitle,
  defaultSubtitle,
  seedBodies,
  children,
}: LegalDocumentProps) {
  const t = useTranslations();
  const rawBody = pick(page?.bodyHtmlFr, page?.bodyHtmlEn, locale)?.trim() || '';
  const bodyHtml =
    rawBody && !seedBodies.includes(rawBody)
      ? sanitizeHtml(rawBody, {
          allowedTags: sanitizeHtml.defaults.allowedTags.concat(['img', 'h1', 'h2', 'span']),
          allowedAttributes: { ...sanitizeHtml.defaults.allowedAttributes, img: ['src', 'alt', 'class'] },
        })
      : '';

  return (
    <div className="min-h-screen bg-white">
      <PageHero
        badge={pick(page?.heroBadgeFr, page?.heroBadgeEn, locale)}
        title={pick(page?.titleFr, page?.titleEn, locale) || defaultTitle}
        subtitle={pick(page?.subtitleFr, page?.subtitleEn, locale) || defaultSubtitle}
        crumbs={[{ label: t('common.home'), href: '/' }, { label: crumb }]}
      />

      <section className="mx-auto max-w-7xl px-4 py-10 md:px-8 md:py-12">
        <div className="max-w-4xl space-y-8 text-slate-700">
          {bodyHtml && (
            <div
              className="prose prose-slate max-w-none rounded-2xl border border-slate-200 bg-[#f8fbfd] p-6"
              dangerouslySetInnerHTML={{ __html: bodyHtml }}
            />
          )}
          {children}
          {page?.blocks && <CmsExtraBlocks blocks={page.blocks} locale={locale} />}
        </div>
      </section>
    </div>
  );
}
