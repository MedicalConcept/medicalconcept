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
import { getAllArticles, getContact, getMediaVariants, getPageBySystemKey } from '@/lib/queries';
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
  const tt = (fr: string, en: string) => (loc === 'en' ? en : fr);
  const [allArticles, { upcoming, past }, page, contact, variants] = await Promise.all([
    getAllArticles(),
    getEventsTimeline(),
    getPageBySystemKey('blog-overview'),
    getContact(),
    getMediaVariants(),
  ]);

  // Event recaps have their own section below.
  const articles = allArticles.filter((a) => a.type === 'article').sort((a, b) => articleTime(b) - articleTime(a));
  // Articles marked as featured come first; recent ones fill the four places.
  const featured = [...articles.filter((a) => a.featured), ...articles.filter((a) => !a.featured)].slice(0, 4);
  const latest = articles.filter((a) => !featured.includes(a)).slice(0, 3);
  const events = [...upcoming, ...past].slice(0, 3);

  const socials = ((contact?.socialAccounts ?? []) as SocialAccount[])
    .filter((a) => a.active !== false && a.url)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  const h2 = 'text-2xl font-extrabold tracking-tight text-[#102B3B] sm:text-3xl';
  const moreLink =
    'inline-flex min-h-[36px] shrink-0 items-center gap-1.5 text-sm font-semibold text-[#007DA5] hover:underline';

  return (
    <div className="bg-white">
      <PageHero
        badge={
          pick(page?.heroBadgeFr, page?.heroBadgeEn, loc) ||
          tt('Blog & Publications Cliniques', 'Blog & Clinical Publications')
        }
        title={pick(page?.titleFr, page?.titleEn, loc) || tt('Blog, dossiers et actualités', 'Blog, insights & news')}
        subtitle={pick(page?.subtitleFr, page?.subtitleEn, loc)}
        crumbs={[{ label: tt('Accueil', 'Home'), href: '/' }, { label: 'Blog' }]}
      />

      {/* Featured */}
      <section className="mx-auto max-w-7xl space-y-6 px-4 py-12 sm:py-16 md:px-8">
        <h2 className={h2}>{tt('À la une', 'Featured')}</h2>
        <FeaturedArticles articles={featured} locale={loc} variants={variants} />
      </section>

      {/* Latest */}
      {latest.length > 0 && (
        <section className="mx-auto max-w-7xl space-y-6 px-4 pb-12 sm:pb-16 md:px-8">
          <h2 className={h2}>{tt('Autres articles', 'More articles')}</h2>
          <ArticleGrid articles={latest} locale={loc} variants={variants} showFeatured={false} />
          <div className="flex justify-center pt-4">
            <Link
              href="/articles"
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-lg bg-[#007DA5] px-7 py-3 text-sm font-bold text-white shadow-sm transition-colors hover:bg-[#006687] sm:w-auto sm:text-base"
            >
              {tt('Voir tous les articles', 'View all articles')}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </section>
      )}

      {/* Events */}
      {events.length > 0 && (
        <section className="bg-[#f0f6fa] py-12 sm:py-16">
          <div className="mx-auto max-w-7xl space-y-6 px-4 md:px-8">
            <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
              <h2 className={h2}>
                {upcoming.length > 0
                  ? tt('Événements et formations', 'Events & trainings')
                  : tt('Nos derniers événements', 'Our latest events')}
              </h2>
              <Link href="/events" className={moreLink}>
                {tt('Tous les événements', 'All events')}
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
          <div className="flex flex-col justify-between gap-5 rounded-2xl border border-slate-200/80 bg-[#f8fafc] p-6 sm:p-8 lg:flex-row lg:items-center">
            <div className="space-y-1">
              <h2 className="text-lg font-bold text-[#102B3B]">
                {tt('Suivez-nous sur les réseaux sociaux', 'Follow us on social media')}
              </h2>
              <p className="text-sm text-slate-600">
                {tt(
                  'Démonstrations, formations et installations en Tunisie.',
                  'Demos, trainings and installations across Tunisia.'
                )}
              </p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              {socials.map((a) => (
                <a
                  key={a.id}
                  href={a.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-[#102B3B] transition-colors hover:border-[#007DA5] hover:text-[#007DA5]"
                >
                  <SocialIcon id={a.id} />
                  {a.label}
                  <span className="font-medium text-slate-500">{a.handle}</span>
                </a>
              ))}
            </div>
          </div>
        </section>
      )}

      {page?.blocks && <CmsExtraBlocks blocks={page.blocks} locale={loc} />}

      <CtaBanner
        locale={loc}
        title={tt('Envie de tester un équipement ?', 'Want to try the equipment?')}
        text={tt(
          'Démonstration personnalisée au showroom de La Soukra ou directement dans votre établissement.',
          'Personalized demonstration at our La Soukra showroom or directly at your facility.'
        )}
        whatsapp={contact?.whatsapp}
        whatsappDisplay={contact?.whatsappDisplay}
        whatsappText={tt('Bonjour Medical Concept', 'Hello Medical Concept')}
      />
    </div>
  );
}
