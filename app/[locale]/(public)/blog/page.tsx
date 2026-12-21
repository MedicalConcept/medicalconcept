import type { Metadata } from 'next';
import { getAllArticles, getPageBySystemKey } from '@/lib/queries';
import { pick } from '@/lib/i18n/pick';
import { ArticleGrid } from '@/components/listing/article-grid';
import type { AppLocale } from '@/i18n/routing';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const page = await getPageBySystemKey('blog-overview');
  const loc = locale as AppLocale;
  return {
    title: page ? pick(page.titleFr, page.titleEn, loc) : undefined,
    description: page ? pick(page.subtitleFr, page.subtitleEn, loc) || undefined : undefined,
  };
}

export default async function BlogPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const loc = locale as AppLocale;
  const [articles, page] = await Promise.all([getAllArticles(), getPageBySystemKey('blog-overview')]);

  // News feed: featured first, then everything by date.
  const sorted = [...articles].sort((a, b) => Number(b.featured) - Number(a.featured));

  return (
    <>
      <section className="bg-[#102B3B] text-white">
        <div className="mx-auto max-w-7xl px-4 py-14 md:px-8 md:py-16">
          <h1 className="text-3xl font-extrabold tracking-tight md:text-4xl">
            {page ? pick(page.titleFr, page.titleEn, loc) : 'Actualités'}
          </h1>
          {page && pick(page.subtitleFr, page.subtitleEn, loc) && (
            <p className="mt-3 max-w-2xl text-slate-300">{pick(page.subtitleFr, page.subtitleEn, loc)}</p>
          )}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 md:px-8">
        <ArticleGrid articles={sorted} locale={loc} />
      </section>
    </>
  );
}
