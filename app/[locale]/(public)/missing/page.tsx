import { getT } from '@/i18n/server';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

/**
 * proxy.ts sends every unknown address here. This page is prerendered, so
 * notFound() runs before anything is sent and the 404 status is kept.
 * (Rendering the content directly would answer 200.)
 */
export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getT(locale);
  return { title: t('notFound.pageNotFound') };
}

// This page never renders, so Next.js can't check that it opens instantly.
export const instant = false;

export default function MissingPage() {
  notFound();
}
