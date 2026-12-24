import type { Metadata } from "next";
import localFont from "next/font/local";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import "../globals.css";

// Brand fonts — same as the legacy site (Plus Jakarta Sans body, Manrope headings)
// Self-hosted variable fonts from app/fonts/ (no runtime Google Fonts request)
const plusJakarta = localFont({
  src: "../fonts/plus-jakarta-sans-var.ttf",
  variable: "--font-plus-jakarta",
  weight: "200 800",
  display: "swap",
});

const manrope = localFont({
  src: "../fonts/manrope-var.ttf",
  variable: "--font-manrope",
  weight: "200 800",
  display: "swap",
});

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return {
    // Turns relative canonical and share-image paths into full URLs.
    metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
    title: { default: "Medical Concept Tunisie", template: "%s | Medical Concept" },
    description: "Distributeur exclusif de technologies médicales et sportives en Tunisie.",
    alternates: { languages: { fr: "/", en: "/en" } },
  };
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();

  setRequestLocale(locale);
  const messages = await getMessages();

  return (
    <html
      lang={locale}
      className={`${plusJakarta.variable} ${manrope.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col bg-white text-slate-900">
        <NextIntlClientProvider messages={messages}>
          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
