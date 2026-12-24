import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ArrowLeft, BookOpen } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { allCategories, articleCategories } from '@/lib/articles';
import { getAllArticles, getContact, getMediaVariants, getPageBySystemKey } from '@/lib/queries';
import { articleTime } from '@/lib/events';
import { mediaSrcSet } from '@/lib/media';
import { pick } from '@/lib/i18n/pick';
import { entityHref } from '@/lib/i18n/paths';
import { CtaBanner } from '@/components/common/cta-banner';
import { PageHero } from '@/components/common/page-hero';
import { ArticleBrowser, type ArticleListItem } from '@/components/listing/article-browser';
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

type SearchParams = Promise<Record<string, string | string[] | undefined>>;
type ListProps = Pick<Parameters<typeof ArticleBrowser>[0], 'items' | 'categories' | 'isEn'>;

export default async function ArticlesPage({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: SearchParams }) {
  const { locale } = await params;
  const loc = locale as AppLocale;
  const tt = (fr: string, en: string) => (loc === 'en' ? en : fr);
  const [page, articles, variants, contact] = await Promise.all([
    getPageBySystemKey('articles-overview'),
    getAllArticles(),
    getMediaVariants(),
    getContact(),
  ]);

  const items: ArticleListItem[] = articles.map((a) => {
    const image = a.coverImageUrl || a.imageUrl;
    const title = pick(a.titleFr, a.titleEn, loc);
    const gallery = (Array.isArray(a.gallery) ? a.gallery : []) as { url?: string }[];
    return {
      id: a.id,
      href: entityHref('article', a.slugFr, a.slugEn, loc),
      title,
      subtitle: pick(a.subtitleFr, a.subtitleEn, loc),
      meta: pick(a.metaFr, a.metaEn, loc),
      date: new Date(articleTime(a)).toISOString().slice(0, 10),
      dateLabel: pick(a.publishedDateLabelFr, a.publishedDateLabelEn, loc),
      categories: articleCategories(a, loc),
      image,
      imageSrcSet: mediaSrcSet(image, variants),
      imageAlt: pick(a.imageAltFr, a.imageAltEn, loc) || title,
      thumbs: gallery.flatMap((g) => g.url ?? []).slice(0, 3),
      searchText: [
        a.titleFr, a.titleEn, a.subtitleFr, a.subtitleEn, a.introFr, a.introEn, a.metaFr, a.metaEn,
        ...a.tagsFr, ...a.tagsEn, ...a.categoriesFr, ...a.categoriesEn,
      ].join(' '),
    };
  });
  const list: ListProps = { items, categories: allCategories(articles, loc), isEn: loc === 'en' };

  return (
    <>
      <PageHero
        badge={
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#007DA5]">
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            {pick(page?.heroBadgeFr, page?.heroBadgeEn, loc) || tt('Bibliothèque complète', 'Full library')} · {items.length} publications
          </div>
        }
        title={pick(page?.titleFr, page?.titleEn, loc) || tt('Ensemble des articles et dossiers', 'All Articles & Clinical Reports')}
        subtitle={pick(page?.subtitleFr, page?.subtitleEn, loc)}
        crumbs={[
          { label: tt('Accueil', 'Home'), href: '/' },
          { label: 'Blog', href: '/blog' },
          { label: tt('Tous les articles', 'All articles') },
        ]}
        aside={
          <Link href="/blog" className="inline-flex min-h-[40px] items-center gap-2 text-sm font-semibold text-[#007DA5] hover:underline">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            {tt('Retour à la page Blog', 'Back to Blog')}
          </Link>
        }
      />

      <div className="mx-auto max-w-7xl px-4 py-10 md:px-8 md:py-14">
        {/* The full list is prerendered; filters from the URL stream in. */}
        <Suspense fallback={<ArticleBrowser {...list} />}>
          <FilteredBrowser list={list} searchParams={searchParams} />
        </Suspense>
      </div>

      <CtaBanner
        locale={loc}
        title={tt('Testez nos technologies en cabinet ou en studio', 'Test our technologies in your clinic or studio')}
        text={tt(
          'Planifiez une démonstration personnalisée avec nos spécialistes produits à La Soukra ou sur site.',
          'Schedule a personalized demo with our product specialists in La Soukra or at your facility.'
        )}
        whatsapp={contact?.whatsapp}
        whatsappDisplay={contact?.whatsappDisplay}
        whatsappText={tt('Bonjour Medical Concept', 'Hello Medical Concept')}
      />
    </>
  );
}

async function FilteredBrowser({ list, searchParams }: { list: ListProps; searchParams: SearchParams }) {
  const sp = await searchParams;
  const param = (v: string | string[] | undefined) => (typeof v === 'string' ? v.trim().slice(0, 100) : '');
  const query = param(sp.q);
  const category = list.categories.find((c) => c.key === param(sp.category))?.key ?? '';
  return <ArticleBrowser key={`${category}|${query}`} {...list} initialCategory={category} initialQuery={query} />;
}
