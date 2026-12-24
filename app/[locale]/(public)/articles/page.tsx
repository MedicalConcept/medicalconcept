import type { Metadata } from 'next';
import { getAllArticles, getMediaVariants, getPageBySystemKey } from '@/lib/queries';
import { articleTime } from '@/lib/events';
import { pick } from '@/lib/i18n/pick';
import { PageHero } from '@/components/common/page-hero';
import { ArticleGrid } from '@/components/listing/article-grid';
import type { AppLocale } from '@/i18n/routing';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const page = await getPageBySystemKey('articles-overview');
  const loc = locale as AppLocale;
  return {
    title: page ? pick(page.titleFr, page.titleEn, loc) : undefined,
    description: page ? pick(page.subtitleFr, page.subtitleEn, loc) || undefined : undefined,
  };
}

export default async function ArticlesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const loc = locale as AppLocale;
  const tt = (fr: string, en: string) => (loc === 'en' ? en : fr);
  const [articles, page, variants] = await Promise.all([
    getAllArticles(),
    getPageBySystemKey('articles-overview'),
    getMediaVariants(),
  ]);
  // Order by the date visitors see on the cards.
  const sorted = [...articles].sort((a, b) => articleTime(b) - articleTime(a));

  return (
    <>
      <PageHero
        badge={pick(page?.heroBadgeFr, page?.heroBadgeEn, loc)}
        title={pick(page?.titleFr, page?.titleEn, loc) || tt('Tous les articles', 'All articles')}
        subtitle={pick(page?.subtitleFr, page?.subtitleEn, loc)}
        crumbs={[
          { label: tt('Accueil', 'Home'), href: '/' },
          { label: 'Blog', href: '/blog' },
          { label: tt('Tous les articles', 'All articles') },
        ]}
      />

      <section className="mx-auto max-w-7xl px-4 py-12 md:px-8">
        <ArticleGrid articles={sorted} locale={loc} variants={variants} showType />
      </section>
    </>
  );
}
