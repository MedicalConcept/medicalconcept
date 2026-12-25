/**
 * Logos with a version made for dark backgrounds, in public/media/dark/<name>.webp.
 * Any other logo keeps a white box in dark mode, because its letters could disappear.
 */
const DARK_LOGOS = new Set([
  ...['humantecar', 'inbody', 'lojer', 'madup', 'omeoenergetica', 'proicon', 'zamar'].map((name) => `brand-${name}`),
  ...Array.from({ length: 24 }, (_, i) => `partner-${i + 1}`),
]);

/** A brand or client logo in its box. boxClassName sets the size and shape, never the colours. */
export function ThemedLogo({ src, alt, boxClassName, className, lazy = false }: {
  src: string;
  alt: string;
  boxClassName: string;
  className: string;
  lazy?: boolean;
}) {
  const name = src.split('/').pop()?.replace(/\.\w+$/, '') ?? '';
  const hasDark = DARK_LOGOS.has(name);
  return (
    <div className={`${boxClassName} border-slate-200/80 bg-white ${hasDark ? 'dark:border-line dark:bg-surface' : ''}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img loading={lazy ? 'lazy' : undefined} src={src} alt={alt} className={`${className} ${hasDark ? 'dark:hidden' : ''}`} />
      {hasDark && (
        // Lazy, so that light mode never downloads it. React needs "loading" before "src" for that.
        // eslint-disable-next-line @next/next/no-img-element
        <img loading="lazy" src={`/media/dark/${name}.webp`} alt={alt} className={`${className} hidden dark:block`} />
      )}
    </div>
  );
}
