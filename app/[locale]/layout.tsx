import type { Metadata } from "next";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { getMessages, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import { manrope, plusJakarta } from "../brand-fonts";
import "../globals.css";

/** Add a file here when a 'use client' component starts using it. */
const CLIENT_NAMESPACES = [
  "common", "navigation", "forms", "validation", "articles", "article", "brands", "solutions", "thankYou", "notFound",
];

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
  // Only the texts used by browser components are sent to the visitor.
  const messages = Object.fromEntries(Object.entries(await getMessages()).filter(([name]) => CLIENT_NAMESPACES.includes(name)));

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
