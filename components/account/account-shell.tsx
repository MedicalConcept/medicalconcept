import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { darkLogo } from '@/components/common/themed-logo';
import { getBrands } from '@/lib/queries';
import { ThemeSwitch } from '@/components/common/theme-switch';
import t from '@/locales/fr/login.json';

/** Heights chosen by eye: some files have empty margins, and the names should look equally big. */
const LOGO_HEIGHTS: Record<string, string> = {
  inbody: 'h-7', zamar: 'h-10', lojer: 'h-5', 'mad-up': 'h-9', proicon: 'h-7', omeoenergetica: 'h-7', humantecar: 'h-5',
};

/**
 * Split page used to sign in and to change a password: photo on one side, form on the other.
 * Below `lg`, the photo becomes a band above the form. The photo side is dark in both themes.
 */
export async function AccountShell({ heading, intro, children }: { heading: string; intro: string; children: React.ReactNode }) {
  // The photo is dark: a brand without a logo for dark backgrounds is left out.
  const logos = (await getBrands()).flatMap(({ id, logoUrl }) => {
    const src = darkLogo(logoUrl);
    return src ? [{ id, src }] : [];
  });
  return (
    <div className="grid flex-1 grid-rows-[auto_1fr] bg-surface lg:grid-cols-2 lg:grid-rows-1 xl:grid-cols-[1.1fr_1fr]">
      <div className="relative isolate flex h-44 flex-col justify-between overflow-hidden bg-[#102B3B] p-5 text-white sm:h-56 sm:p-8 max-lg:[@media(max-height:500px)]:h-28 max-lg:[@media(max-height:500px)]:p-4 lg:sticky lg:top-0 lg:h-dvh lg:p-12">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/media/optimized/prof-cliniques-hero.webp" alt="" fetchPriority="high"
          className="absolute inset-0 -z-20 h-full w-full object-cover object-[50%_60%]"
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-t from-[#102B3B] via-[#102B3B]/70 to-[#007DA5]/45" />
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(circle_at_top_left,#102B3B_0%,transparent_60%)] opacity-90" />
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/media/dark/medical-concept.webp" alt={t.title} className="h-14 w-auto self-start object-contain sm:h-16 lg:h-20" />
        <div className="hidden lg:block">
          <p className="max-w-lg font-display text-3xl font-bold leading-tight xl:text-4xl">{t.tagline}</p>
          <div className="mt-8 flex max-w-xl flex-wrap items-center gap-x-8 gap-y-3 border-t border-white/20 pt-6" aria-hidden="true">
            {logos.map(({ id, src }) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={id} loading="lazy" src={src} alt="" className={`${LOGO_HEIGHTS[id] ?? 'h-7'} w-auto object-contain`} />
            ))}
          </div>
        </div>
      </div>

      {/* On small screens the form slides over the bottom of the photo. */}
      <div className="relative -mt-6 flex flex-col rounded-t-3xl bg-surface px-5 pb-6 pt-5 sm:px-8 lg:mt-0 lg:min-h-dvh lg:rounded-none lg:px-12 lg:py-8">
        <div className="flex items-center justify-between gap-4">
          <Link href="/" className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-ink-soft transition-colors hover:text-brand">
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            {t.backToSite}
          </Link>
          <ThemeSwitch labels={t.theme} />
        </div>
        <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-start py-8 sm:py-12 lg:justify-center">
          <h1 className="text-3xl font-bold tracking-tight text-heading">{heading}</h1>
          <p className="mb-8 mt-2 text-base text-ink-soft">{intro}</p>
          {children}
        </main>
        <p className="text-center text-xs text-ink-muted">© {t.title}</p>
      </div>
    </div>
  );
}
