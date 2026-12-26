import sanitizeHtml from 'sanitize-html';
import type { AppLocale } from '@/i18n/routing';
import { localizePath } from './i18n/paths';
import { isSafeLink } from './links';

const allowed = {
  allowedTags: ['p', 'br', 'strong', 'em', 'h3', 'ul', 'ol', 'li', 'a'],
  allowedAttributes: { a: ['href', 'target', 'rel'] },
  allowedSchemes: ['https'],
};

/** What the text editor may store: a few kinds of formatting and nothing else. */
export function cleanRichText(html: string) {
  const clean = sanitizeHtml(html, {
    ...allowed,
    transformTags: {
      b: 'strong', i: 'em', h1: 'h3', h2: 'h3', h4: 'h3',
      a: (_, { href = '' }) => (isSafeLink(href) ? { tagName: 'a', attribs: { href } } : { tagName: 'span', attribs: {} }) as sanitizeHtml.Tag,
    },
  });
  return clean
    // The editor writes a paragraph inside each point of a list.
    .replace(/<li><p>((?:(?!<\/?(?:p|li)>)[\s\S])*)<\/p>(?=<\/li>|<[uo]l>)/g, '<li>$1')
    .replace(/<(p|h3|li|ul|ol)>(?:\s|&nbsp;|<br \/>)*<\/\1>/g, '')
    .trim();
}

/** Ready to show: cleaned again, with its links in the visitor's language. */
export const showRichText = (html: string, locale: AppLocale) =>
  sanitizeHtml(html, {
    ...allowed,
    transformTags: {
      a: (_, { href = '' }) => {
        if (!isSafeLink(href)) return { tagName: 'span', attribs: {} } as sanitizeHtml.Tag;
        const attribs: Record<string, string> = href.startsWith('/')
          ? { href: `${locale === 'en' ? '/en' : ''}${localizePath(href, locale)}` }
          : { href, target: '_blank', rel: 'noopener noreferrer' };
        return { tagName: 'a', attribs };
      },
    },
  });

export const plainText = (html: string) => sanitizeHtml(html.replace(/<\/(p|li|h3)>|<br \/>/g, ' '), { allowedTags: [], allowedAttributes: {} }).replace(/\s+/g, ' ').trim();
