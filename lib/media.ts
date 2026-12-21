import type { MediaVariants } from '@/lib/queries';

/**
 * Build a srcset for a CMS media URL using the MediaAsset variant map.
 * Returns undefined when the URL isn't a known media file (external images,
 * static assets) — callers should then render a plain src.
 */
export function mediaSrcSet(
  url: string | null | undefined,
  variants: Record<string, MediaVariants>,
): string | undefined {
  if (!url) return undefined;
  const file = url.split('/').pop();
  if (!file) return undefined;
  const v = variants[file];
  if (!v?.thumb || !v.large) return undefined;
  return `${v.thumb} 400w, ${v.large} 1400w`;
}
