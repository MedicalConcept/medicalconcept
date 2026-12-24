import type { Metadata } from 'next';
import { Suspense } from 'react';
import { notFound } from 'next/navigation';
import { redirect } from '@/i18n/navigation';
import { findArticleBySlug } from '@/lib/queries';
import { entityHref, entityUrl } from '@/lib/i18n/paths';
import { ArticlePage } from '@/components/entity/article-page';
import type { AppLocale } from '@/i18n/routing';

type Params = Promise<{ locale: string; slug: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, slug } = await params;
  const article = await findArticleBySlug(slug);
  if (!article) return {};
  const loc = locale as AppLocale;
  const title = loc === 'en'
    ? article.seoTitleEn || article.seoTitleFr || article.titleEn || article.titleFr
    : article.seoTitleFr || article.seoTitleEn || article.titleFr || article.titleEn;
  const description = loc === 'en'
    ? article.seoDescriptionEn || article.subtitleEn || article.subtitleFr
    : article.seoDescriptionFr || article.subtitleFr || article.subtitleEn;
  const image = article.ogImage || article.coverImageUrl || article.imageUrl;
  return {
    title,
    description: description || undefined,
    openGraph: {
      type: 'article',
      title,
      description: description || undefined,
      images: image ? [image] : undefined,
    },
    alternates: {
      canonical: entityUrl('article', article.slugFr, article.slugEn, loc),
      languages: {
        fr: entityUrl('article', article.slugFr, article.slugEn, 'fr'),
        en: entityUrl('article', article.slugFr, article.slugEn, 'en'),
      },
    },
  };
}

export default function ArticleSlugPage({ params }: { params: Params }) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#f0f6fa]" />}>
      <ArticleSlugContent params={params} />
    </Suspense>
  );
}

async function ArticleSlugContent({ params }: { params: Params }) {
  const { locale, slug } = await params;
  const loc = locale as AppLocale;
  const article = await findArticleBySlug(slug);

  if (!article) notFound();

  const canonical = loc === 'en' ? article.slugEn : article.slugFr;
  if (slug !== canonical) {
    redirect({ href: entityHref('article', article.slugFr, article.slugEn, loc), locale: loc });
  }

  return <ArticlePage article={article} locale={loc} />;
}
