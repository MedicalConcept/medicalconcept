import { getT } from '@/i18n/server';
import type { Metadata } from 'next';
import { ArrowRight } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { CtaBanner } from '@/components/common/cta-banner';
import { PageHero } from '@/components/common/page-hero';
import { SocialIcon } from '@/components/common/social-icons';
import { CmsExtraBlocks } from '@/components/entity/cms-page';
import { InstagramSection } from '@/components/instagram-section';
import { ArticleGrid } from '@/components/listing/article-grid';
import { FeaturedArticles } from '@/components/listing/featured-articles';
import { EventCard } from '@/components/listing/event-card';
import { articleTime, getEventsTimeline } from '@/lib/events';
import { getAllArticles, getBlog, getContact, getMediaVariants, getPageBySystemKey } from '@/lib/queries';
import { pick } from '@/lib/i18n/pick';
import type { AppLocale } from '@/i18n/routing';

interface SocialAccount {
  id: string;
  label: string;
  handle: string;
  url: string;
  order?: number;
  active?: boolean;
}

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
  const t = await getT(loc);
  const [allArticles, { upcoming, past }, page, contact, variants, blog] = await Promise.all([
    getAllArticles(),
    getEventsTimeline(),
    getPageBySystemKey('blog-overview'),
    getContact(),
    getMediaVariants(),
    getBlog(),
  ]);

  // Event recaps have their own section below.
  const articles = allArticles.filter((a) => a.type === 'article').sort((a, b) => articleTime(b) - articleTime(a));
  // The article chosen as the large one, then those marked as featured; recent ones fill the four places.
  const rank = (a: (typeof articles)[number]) => (a.id === blog?.leadId ? 0 : a.featured ? 1 : 2);
  const featured = articles.toSorted((a, b) => rank(a) - rank(b)).slice(0, 4);
  const latest = articles.filter((a) => !featured.includes(a)).slice(0, 3);
  const events = [...upcoming, ...past].slice(0, 3);

  const socials = ((contact?.socialAccounts ?? []) as SocialAccount[])
    .filter((a) => a.active !== false && a.url)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  const h2 = 'text-2xl font-extrabold tracking-tight text-heading sm:text-3xl';
  const moreLink =
    'inline-flex min-h-[36px] shrink-0 items-center gap-1.5 text-sm font-semibold text-brand hover:underline';

  return (
    <div className="bg-surface">
      <PageHero
        badge={
          pick(page?.heroBadgeFr, page?.heroBadgeEn, loc) ||
          t('blog.blogClinicalPublications')
        }
        title={pick(page?.titleFr, page?.titleEn, loc) || t('blog.blogInsightsNews')}
        subtitle={pick(page?.subtitleFr, page?.subtitleEn, loc)}
        crumbs={[{ label: t('common.home'), href: '/' }, { label: 'Blog' }]}
      />

      {/* Featured */}
      <section className="mx-auto max-w-7xl space-y-6 px-4 py-12 sm:py-16 md:px-8">
        <h2 className={h2}>{t('blog.featured')}</h2>
        <FeaturedArticles articles={featured} locale={loc} variants={variants} />
      </section>

      {/* Latest */}
      {latest.length > 0 && (
        <section className="mx-auto max-w-7xl space-y-6 px-4 pb-12 sm:pb-16 md:px-8">
          <h2 className={h2}>{t('blog.moreArticles')}</h2>
          <ArticleGrid articles={latest} locale={loc} variants={variants} showFeatured={false} />
          <div className="flex justify-center pt-4">
            <Link
              href="/articles"
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-[#007DA5] px-7 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#006687] sm:w-auto sm:text-base"
            >
              {t('blog.viewAllArticles')}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </section>
      )}

      {/* Events */}
      {events.length > 0 && (
        <section className="bg-tint py-12 sm:py-16">
          <div className="mx-auto max-w-7xl space-y-6 px-4 md:px-8">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
              <h2 className={h2}>
                {upcoming.length > 0
                  ? t('blog.eventsTrainings')
                  : t('blog.latestEvents')}
              </h2>
              <Link href="/events" className={moreLink}>
                {t('blog.allEvents')}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {events.map((e) => (
                <EventCard key={e.id} event={e} locale={loc} variants={variants} />
              ))}
            </div>
          </div>
        </section>
      )}

      <InstagramSection locale={loc} />

      {/* Social accounts */}
      {socials.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-12 sm:py-16 md:px-8">
          <div className="flex flex-col justify-between gap-5 rounded-2xl border border-line/80 bg-soft p-6 sm:p-8 lg:flex-row lg:items-center">
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-heading">
                {t('blog.followUsSocialMedia')}
              </h2>
              <p className="text-sm text-ink-soft">
                {t('blog.demosTrainingsInstallationsAcrossTunisia')}
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              {socials.map((a) => (
                <a
                  key={a.id}
                  href={a.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-line bg-surface px-4 py-2.5 text-sm font-semibold text-heading transition-colors hover:border-brand hover:text-brand"
                >
                  <SocialIcon id={a.id} />
                  {a.label}
                  <span className="font-medium text-ink-muted">{a.handle}</span>
                </a>
              ))}
            </div>
          </div>
        </section>
      )}

      {page?.blocks && <CmsExtraBlocks blocks={page.blocks} locale={loc} />}

      <CtaBanner
        locale={loc}
        title={t('blog.wantTryEquipment')}
        text={t('blog.personalizedDemonstrationLaSoukraShowroom')}
        whatsapp={contact?.whatsapp}
        whatsappDisplay={contact?.whatsappDisplay}
        whatsappText={t('common.whatsappMessage')}
      />
    </div>
  );
}
