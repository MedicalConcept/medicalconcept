import { getT } from '@/i18n/server';
import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ArrowLeft, BookOpen } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { allCategories, articleCategories } from '@/lib/articles';
import { getAllArticles, getContact, getMediaVariants, getPageBySystemKey } from '@/lib/queries';
import { blockPhotos, blockText, readBlocks } from '@/lib/blocks';
import { plainText } from '@/lib/rich-text';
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
type ListProps = Pick<Parameters<typeof ArticleBrowser>[0], 'items' | 'categories'>;

export default async function ArticlesPage({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: SearchParams }) {
  const { locale } = await params;
  const loc = locale as AppLocale;
  const t = await getT(loc);
  const [page, articles, variants, contact] = await Promise.all([
    getPageBySystemKey('articles-overview'),
    getAllArticles(),
    getMediaVariants(),
    getContact(),
  ]);

  const items: ArticleListItem[] = articles.map((a) => {
    const image = a.coverImageUrl || a.imageUrl;
    const title = pick(a.titleFr, a.titleEn, loc);
    const blocks = readBlocks(a.blocks);
    const opening = blocks.find(({ type }) => type === 'text');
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
      thumbs: blocks.flatMap(blockPhotos).map(({ url }) => url).slice(0, 3),
      searchText: [
        a.titleFr, a.titleEn, a.subtitleFr, a.subtitleEn, ...(opening ? [plainText(blockText(opening, 'htmlFr')), plainText(blockText(opening, 'htmlEn'))] : []), a.metaFr, a.metaEn,
        ...a.tagsFr, ...a.tagsEn, ...a.categoriesFr, ...a.categoriesEn,
      ].join(' '),
    };
  });
  const list: ListProps = { items, categories: allCategories(articles, loc) };

  return (
    <>
      <PageHero
        badge={
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-brand">
            <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
            {pick(page?.heroBadgeFr, page?.heroBadgeEn, loc) || t('articles.fullLibrary')} · {items.length} publications
          </div>
        }
        title={pick(page?.titleFr, page?.titleEn, loc) || t('articles.allArticlesClinicalReports')}
        subtitle={pick(page?.subtitleFr, page?.subtitleEn, loc)}
        crumbs={[
          { label: t('common.home'), href: '/' },
          { label: 'Blog', href: '/blog' },
          { label: t('articles.allArticles') },
        ]}
        aside={
          <Link href="/blog" className="inline-flex min-h-[40px] items-center gap-2 text-sm font-semibold text-brand hover:underline">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            {t('articles.backBlog')}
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
        title={t('articles.testTechnologiesClinicStudio')}
        text={t('articles.schedulePersonalizedDemoProductSpecialists')}
        whatsapp={contact?.whatsapp}
        whatsappDisplay={contact?.whatsappDisplay}
        whatsappText={t('common.whatsappMessage')}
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
