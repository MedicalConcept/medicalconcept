import { BrandLogo } from '@/components/common/brand-logo';
import { ThemeSwitch } from '@/components/common/theme-switch';
import t from '@/locales/fr/login.json';

/** Centred card used by the sign-in and password pages. */
export function AccountCard({ heading, intro, children }: { heading: string; intro: string; children: React.ReactNode }) {
  return (
    <main className="flex flex-1 items-center justify-center p-4">
      <div className="w-full max-w-md">
        <BrandLogo className="mx-auto mb-6 h-16 w-auto object-contain" />
        <div className="rounded-2xl border border-line bg-surface p-6 shadow-xs md:p-8">
          <h1 className="text-2xl font-bold text-heading">{heading}</h1>
          <p className="mb-6 mt-2 text-sm text-ink-soft">{intro}</p>
          {children}
        </div>
        <div className="mt-6 text-center"><ThemeSwitch labels={t.theme} /></div>
      </div>
    </main>
  );
}
