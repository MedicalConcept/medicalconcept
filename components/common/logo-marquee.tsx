import { ThemedLogo } from '@/components/common/themed-logo';
import { pick } from '@/lib/i18n/pick';
import type { AppLocale } from '@/i18n/routing';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Json = Record<string, any>;

/** Auto-scrolling strip of client logos, managed with the homepage content. */
export function LogoMarquee({ logos, locale }: { logos: Json[] | null | undefined; locale: AppLocale }) {
  const items = (logos ?? []).filter((l) => l.active !== false).sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  if (!items.length) return null;
  return (
    <div className="relative mx-auto max-w-7xl overflow-hidden px-4 py-4 md:px-8">
      <div className="pointer-events-none absolute bottom-0 left-0 top-0 z-10 w-16 bg-gradient-to-r from-soft via-soft/65 to-transparent backdrop-blur-[1.5px] sm:w-32" />
      <div className="pointer-events-none absolute bottom-0 right-0 top-0 z-10 w-16 bg-gradient-to-l from-soft via-soft/65 to-transparent backdrop-blur-[1.5px] sm:w-32" />

      <div className="animate-marquee-logos flex items-center gap-4 sm:gap-5">
        {/* The second copy makes the loop seamless. */}
        {[...items, ...items].map((logo, idx) => (
          <div key={`${logo.id}-${idx}`} aria-hidden={idx >= items.length || undefined} className="group shrink-0">
            <ThemedLogo
              src={logo.src}
              alt={pick(logo.altFr, logo.altEn, locale)}
              lazy
              boxClassName="flex h-[148px] w-[126px] items-center justify-center overflow-hidden rounded-2xl border p-2 shadow-xs transition-all duration-300 hover:border-[#007DA5]/40 hover:shadow-md sm:h-[172px] sm:w-[148px]"
              className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
