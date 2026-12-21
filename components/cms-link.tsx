import { Link } from '@/i18n/navigation';
import type { ComponentProps, ReactNode } from 'react';

type LinkHref = ComponentProps<typeof Link>['href'];

interface CmsHrefObject {
  pathname: string;
  params?: Record<string, string>;
  query?: Record<string, string>;
}

/**
 * Link for CMS-stored literal paths (already locale-localized by
 * localizePath). next-intl's typed Href only accepts pathname keys, so the
 * values are cast — at runtime next-intl prefixes the locale and the
 * middleware rewrites the localized path to its internal route.
 *
 * String hrefs containing a query string ("/contact?type=demo") are
 * converted to next-intl's { pathname, query } object form — the supported
 * way to pass search params through the typed Link.
 */
export function CmsLink({
  href,
  children,
  className,
  onClick,
}: {
  href: string | CmsHrefObject;
  children?: ReactNode;
  className?: string;
  onClick?: () => void;
}) {
  let resolved: string | CmsHrefObject = href;
  if (typeof href === 'string' && href.includes('?')) {
    const [pathname, qs] = href.split('?');
    resolved = {
      pathname,
      query: Object.fromEntries(new URLSearchParams(qs)),
    };
  }
  return (
    <Link href={resolved as LinkHref} className={className} onClick={onClick}>
      {children}
    </Link>
  );
}
