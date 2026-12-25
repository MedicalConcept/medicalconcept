import { getT } from '@/i18n/server';
import { ArrowUpRight, Play } from 'lucide-react';
import { SocialIcon } from '@/components/common/social-icons';
import { getInstagramFeed } from '@/lib/instagram';
import type { AppLocale } from '@/i18n/routing';

/** Latest Instagram posts. Renders nothing until the account is connected. */
export async function InstagramSection({ locale }: { locale: AppLocale }) {
  const feed = await getInstagramFeed();
  if (!feed) return null;
  const isEn = locale === 'en';
  const t = await getT(locale);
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
        {feed.posts.map((post) => (
          <a
            key={post.id}
            href={post.permalink}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex flex-col overflow-hidden rounded-2xl border border-line/90 bg-surface shadow-xs transition-shadow hover:shadow-md"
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
              <span className="inline-flex items-center gap-1.5 text-sm font-bold text-brand group-hover:underline">
                {t('blog.viewPost')}
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </span>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}
