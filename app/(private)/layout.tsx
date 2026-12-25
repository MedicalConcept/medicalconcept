import type { Metadata } from 'next';
import t from '@/locales/fr/login.json';
import { ThemeScript } from '@/components/common/theme-script';
import { manrope, plusJakarta } from '../brand-fonts';
import '../globals.css';

export const metadata: Metadata = {
  title: { default: t.title, template: `%s | ${t.title}` },
  robots: { index: false, follow: false },
};

// Admin pages wait for the account check, so a refused visitor gets a real redirect and nothing else.
export const instant = false;

/** No account check here: a layout is not run again on every navigation. Each page calls requireUser(). */
export default function PrivateLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" suppressHydrationWarning className={`${plusJakarta.variable} ${manrope.variable} h-full antialiased`}>
      <head><ThemeScript /></head>
      <body className="flex min-h-full flex-col text-ink-strong">
        <div className="flex flex-1 flex-col bg-soft">{children}</div>
      </body>
    </html>
  );
}
