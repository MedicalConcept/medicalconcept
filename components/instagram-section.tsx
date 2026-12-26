import { getT } from '@/i18n/server';
import { ArrowRight, ArrowUpRight, Play } from 'lucide-react';
import { SocialIcon } from '@/components/common/social-icons';
import { Link } from '@/i18n/navigation';
import { blockText, instagramCode, readBlocks } from '@/lib/blocks';
import { entityHref } from '@/lib/i18n/paths';
import { getInstagramFeed } from '@/lib/instagram';
import { getAllArticles } from '@/lib/queries';
import type { AppLocale } from '@/i18n/routing';

/** Latest Instagram posts. Renders nothing until the account is connected. */
export async function InstagramSection({ locale }: { locale: AppLocale }) {
  const [feed, articles] = await Promise.all([getInstagramFeed(), getAllArticles()]);
  if (!feed) return null;
  const isEn = locale === 'en';
  const t = await getT(locale);
  /** The most recent article that shows this post. */
  const articleOf = (permalink: string) =>
    articles.find(({ blocks }) => readBlocks(blocks).some((block) => block.type === 'instagram' && instagramCode(blockText(block, 'url')) === instagramCode(permalink)));
  const date = new Intl.DateTimeFormat(isEn ? 'en-GB' : 'fr-FR', { dateStyle: 'long', timeZone: 'Africa/Tunis' });

  return (
    <section className="mx-auto max-w-7xl space-y-6 px-4 pt-12 sm:pt-16 md:px-8">
      <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
        <div className="space-y-2">
          <h2 className="text-2xl font-extrabold tracking-tight text-heading sm:text-3xl">
            {t('blog.latestInstagramPosts')}
          </h2>
          <p className="text-sm leading-relaxed text-ink-soft">
            {t('blog.followFieldHighlightsShowroomDemos')}
          </p>
        </div>
        <a
          href={`https://www.instagram.com/${feed.username}/`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-lg bg-[#102B3B] dark:bg-[#007DA5] px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[#007DA5]"
        >
          <SocialIcon id="instagram" />
          {t('blog.follow')} @{feed.username}
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </a>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
        {feed.posts.map((post) => {
          const article = articleOf(post.permalink);
          return (
          <div
            key={post.id}
            className="group relative flex flex-col overflow-hidden rounded-2xl border border-line/90 bg-surface shadow-xs transition-shadow hover:shadow-md"
          >
            <div className="relative aspect-[4/5] overflow-hidden bg-accent">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={`/api/instagram/${post.id}`}
                alt=""
                width={640}
                height={800}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
              {post.isVideo && (
                <span className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-slate-900/70 text-white">
                  <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                  <span className="sr-only">{t('blog.video')}</span>
                </span>
              )}
            </div>
            <div className="flex flex-1 flex-col justify-between gap-4 p-5">
              <div className="space-y-2">
                <time dateTime={post.timestamp} className="text-xs font-medium text-ink-soft">
                  {date.format(new Date(post.timestamp))}
                </time>
                {/* Captions are written in French. */}
                <p lang="fr" className="line-clamp-3 text-sm font-medium leading-relaxed text-heading">{post.caption}</p>
              </div>
              <div className="flex flex-wrap items-center gap-x-5 gap-y-1">
                {/* Covers the whole card, except the link to the article. */}
                <a
                  href={post.permalink} target="_blank" rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-bold text-brand after:absolute after:inset-0 after:rounded-2xl group-hover:underline"
                >
                  {t('blog.viewPost')}
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </a>
                {article && (
                  <Link
                    href={entityHref('article', article.slugFr, article.slugEn, locale)}
                    className="relative z-10 inline-flex min-h-[44px] items-center gap-1.5 text-sm font-bold text-brand hover:underline"
                  >
                    {t('blog.readArticle')}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                )}
              </div>
            </div>
          </div>
          );
        })}
      </div>
    </section>
  );
}
