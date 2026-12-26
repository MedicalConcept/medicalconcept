import type { ReactNode } from 'react';
import { ArrowUpRight, Download, Play } from 'lucide-react';
import { CmsLink } from '@/components/cms-link';
import { SocialIcon } from '@/components/common/social-icons';
import { ArticleGallery, type ArticlePhoto } from '@/components/entity/article-gallery';
import { YoutubeVideo } from '@/components/entity/youtube-video';
import type { AppLocale } from '@/i18n/routing';
import { getT } from '@/i18n/server';
import { blockPhotos, blockText, readRows, youtubeId, type Block } from '@/lib/blocks';
import { localizePath } from '@/lib/i18n/paths';
import { pick } from '@/lib/i18n/pick';
import { mediaSrcSet } from '@/lib/media';
import type { MediaVariants } from '@/lib/queries';
import { showRichText } from '@/lib/rich-text';

const heading = 'text-xl font-extrabold tracking-tight text-heading sm:text-2xl';
const button = 'inline-flex min-h-[44px] items-center justify-center rounded-lg px-6 py-3 text-sm font-bold transition-colors';

export const blockIn = (block: Block, field: string, locale: AppLocale) => pick(blockText(block, `${field}Fr`), blockText(block, `${field}En`), locale);

export const galleryPhotos = (block: Block, title: string, locale: AppLocale): ArticlePhoto[] =>
  blockPhotos(block).map((photo) => ({
    url: photo.url, alt: pick(photo.altFr, photo.altEn, locale) || title, caption: pick(photo.captionFr, photo.captionEn, locale) || undefined,
  }));

/** One block of an article. An unfinished one shows nothing. */
async function BlockView({ block, title, locale, variants, isMainGallery }: {
  block: Block;
  /** Of the article: describes the photos without a description. */
  title: string;
  locale: AppLocale;
  variants: Record<string, MediaVariants>;
  /** The one the table of contents leads to. */
  isMainGallery: boolean;
}): Promise<ReactNode> {
  const t = await getT(locale);
  const text = (field: string) => blockIn(block, field, locale);
  const link = (field: string) => localizePath(blockText(block, field), locale);
  switch (block.type) {
    case 'text': {
      const [name, html] = [text('title'), showRichText(text('html'), locale)];
      if (!name && !html) return null;
      return (
        <section id={blockText(block, 'anchor') || undefined} className="scroll-mt-28 space-y-3">
          {name && <h2 className={heading}>{name}</h2>}
          {html && <div className="rich-text text-base leading-relaxed text-ink" dangerouslySetInnerHTML={{ __html: html }} />}
        </section>
      );
    }
    case 'photo': {
      const url = blockText(block, 'url');
      const caption = text('caption');
      return url && (
        <figure className="space-y-2">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={url} srcSet={mediaSrcSet(url, variants)} sizes="(max-width: 1024px) 100vw, 800px" alt={text('alt') || caption || title} loading="lazy"
            className="max-h-[40rem] w-full rounded-2xl border border-line bg-accent object-contain"
          />
          {caption && <figcaption className="text-sm text-ink-soft">{caption}</figcaption>}
        </figure>
      );
    }
    case 'gallery': {
      const photos = galleryPhotos(block, title, locale);
      return photos.length > 0 && <ArticleGallery photos={photos} isMain={isMainGallery} />;
    }
    case 'youtube': {
      const id = youtubeId(blockText(block, 'url'));
      return id && <YoutubeVideo key={id} id={id} title={text('title')} />;
    }
    case 'instagram': {
      const [id, posted] = [blockText(block, 'postId'), new Date(blockText(block, 'postedAt'))];
      return id && (
        <a
          href={blockText(block, 'url')} target="_blank" rel="noopener noreferrer"
          className="group flex flex-col overflow-hidden rounded-2xl border border-line/90 bg-surface shadow-xs transition-shadow hover:shadow-md sm:flex-row"
        >
          <span className="relative block aspect-[4/5] shrink-0 overflow-hidden bg-accent sm:w-56">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={`/api/embeds/ig-${id}`} alt="" loading="lazy" className="h-full w-full object-cover" />
            {blockText(block, 'isVideo') && (
              <span className="absolute left-1/2 top-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-slate-900/70 text-white">
                <Play className="ml-0.5 h-6 w-6 fill-current" aria-hidden="true" />
                <span className="sr-only">{t('blog.video')}</span>
              </span>
            )}
          </span>
          <span className="flex min-w-0 flex-1 flex-col justify-between gap-4 p-5">
            <span className="space-y-2">
              <span className="flex items-center gap-2 text-xs font-medium text-ink-soft">
                <SocialIcon id="instagram" />
                {!Number.isNaN(posted.getTime()) && new Intl.DateTimeFormat(locale === 'en' ? 'en-GB' : 'fr-FR', { dateStyle: 'long', timeZone: 'Africa/Tunis' }).format(posted)}
              </span>
              {/* Captions are written in French. */}
              <span lang="fr" className="line-clamp-6 whitespace-pre-line text-sm font-medium leading-relaxed text-heading">{blockText(block, 'caption')}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 text-sm font-bold text-brand group-hover:underline">
              {t('article.viewOnInstagram')}
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </span>
          </span>
        </a>
      );
    }
    case 'quote': {
      const author = text('author');
      return text('text') && (
        <figure className="border-l-4 border-brand pl-5 sm:pl-6">
          <blockquote className="whitespace-pre-line text-lg font-medium leading-relaxed text-heading">{text('text')}</blockquote>
          {author && <figcaption className="mt-2 text-sm font-semibold text-ink-soft">{author}</figcaption>}
        </figure>
      );
    }
    case 'table': {
      const french = readRows(blockText(block, 'rowsFr')) ?? [];
      const english = readRows(blockText(block, 'rowsEn')) ?? [];
      // A cell left untranslated shows its French text.
      const [head, ...rows] = french.map((row, line) => row.map((cell, column) => pick(cell, english[line]?.[column], locale))).filter((row, line) => !line || row.some(Boolean));
      const name = text('title');
      return head && (
        <section className="space-y-3">
          {name && <h2 className={heading}>{name}</h2>}
          <div role="region" aria-label={name || t('article.table')} tabIndex={0} className="overflow-x-auto rounded-2xl border border-line">
            <table className="w-full min-w-max text-left text-sm text-ink">
              <thead className="bg-tint text-heading">
                <tr>{head.map((cell, column) => <th key={column} scope="col" className="max-w-xs px-4 py-3 font-bold">{cell}</th>)}</tr>
              </thead>
              <tbody>
                {rows.map((row, line) => (
                  <tr key={line} className="border-t border-line align-top">
                    {row.map((cell, column) => <td key={column} className="max-w-xs whitespace-pre-line px-4 py-3 leading-relaxed">{cell}</td>)}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      );
    }
    case 'box':
      return text('title') && (
        <aside className="space-y-2.5 rounded-2xl border border-line/80 bg-tint p-6 sm:p-7">
          <h2 className="text-lg font-bold text-heading">{text('title')}</h2>
          {text('description') && <p className="whitespace-pre-line text-sm leading-relaxed text-ink-soft">{text('description')}</p>}
          {blockText(block, 'linkUrl') && (
            <CmsLink href={link('linkUrl')} className="inline-flex min-h-[36px] items-center text-sm font-bold text-brand hover:underline">
              {(text('linkText') || t('article.learnMore')).replace(/\s*→\s*$/, '')} →
            </CmsLink>
          )}
        </aside>
      );
    case 'buttons':
      return (text('primaryText') || text('secondaryText')) && (
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          {text('primaryText') && (
            <CmsLink href={blockText(block, 'primaryUrl') ? link('primaryUrl') : localizePath('/contact?type=demo', locale)} className={`${button} bg-[#007DA5] text-white shadow-xs hover:bg-[#006589]`}>
              {text('primaryText')}
            </CmsLink>
          )}
          {text('secondaryText') && (
            <CmsLink href={blockText(block, 'secondaryUrl') ? link('secondaryUrl') : localizePath('/marques', locale)} className={`${button} border border-line-strong bg-soft text-heading hover:bg-muted`}>
              {text('secondaryText')}
            </CmsLink>
          )}
        </div>
      );
    case 'pdf':
      return blockText(block, 'url') && (
        <a href={blockText(block, 'url')} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-[44px] items-center gap-2 font-bold text-brand hover:underline">
          <Download className="h-4 w-4 shrink-0" aria-hidden="true" />
          {text('label') ? `${text('label')} (PDF)` : t('article.downloadDocumentPdf')}
        </a>
      );
  }
}

/** The blocks in their order. `from` skips those already shown elsewhere. */
export function ArticleBlocks({ blocks, from, title, locale, variants }: { blocks: Block[]; from: number; title: string; locale: AppLocale; variants: Record<string, MediaVariants> }) {
  const mainGallery = blocks.findIndex((block) => blockPhotos(block).length > 0);
  return blocks.slice(from).map((block, position) => {
    const index = from + position;
    return (
      // The live preview of the CMS scrolls to these names.
      <div key={`${index}-${block.type}`} data-part={`block-${index}`} className="scroll-mt-28 empty:hidden">
        <BlockView block={block} title={title} locale={locale} variants={variants} isMainGallery={index === mainGallery} />
      </div>
    );
  });
}
