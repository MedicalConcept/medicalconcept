import type { Prisma, PrismaClient } from '../../generated/prisma/client';
import { singletonData, str, bool } from './helpers';
import fixes from '../content/site-config-fixes.json';

interface LegacySettings {
  smtpPass?: string;
  [key: string]: unknown;
}

/**
 * Singleton documents seeded into SiteConfig.
 * Keys match the schema comment: settings | homepage | header | footer |
 * navigation | contact | seo.
 *
 * - settings: smtpPass is stripped — mail secrets live in env vars only.
 * - seo: `redirects` is excluded; they become RedirectRule rows instead.
 * - homepage/footer/contact: corrections to the CMS export come from site-config-fixes.json.
 * - navigation.json has no .data wrapper; its whole document is stored.
 */
export async function seedSiteConfig(prisma: PrismaClient) {
  const settings = { ...singletonData<LegacySettings>('settings.json') };
  delete settings.smtpPass;

  const seo = { ...singletonData<Record<string, unknown>>('seo.json') };
  delete seo.redirects;

  // Brands, professions, testimonials and news are shown from their own records, not from copies.
  const homepage: Record<string, unknown> = { ...singletonData<Record<string, unknown>>('homepage.json'), ...fixes.homepage };
  delete homepage.testimonials;
  const footer: Record<string, unknown> = { ...singletonData<Record<string, unknown>>('footer.json'), ...fixes.footer };
  delete footer.brandsLinks;
  // The phone number and address come from the contact details.
  for (const key of ['addressFr', 'addressEn', 'addressAr']) delete footer[key];
  const header = singletonData<Record<string, unknown>>('header.json');
  const { addressShort } = header;
  for (const key of ['phone', 'addressShort', 'addressFullFr', 'addressFullEn', 'addressFullAr']) delete header[key];

  const navigation = singletonData<Record<string, unknown>>('navigation.json');

  const entries: Array<{ key: string; data: object }> = [
    { key: 'settings', data: settings },
    { key: 'homepage', data: homepage },
    { key: 'header', data: header },
    { key: 'footer', data: footer },
    { key: 'navigation', data: navigation },
    { key: 'contact', data: { ...singletonData<object>('contact.json'), addressShort, ...fixes.contact } },
    { key: 'seo', data: seo },
  ];

  for (const { key, data } of entries) {
    await prisma.siteConfig.upsert({
      where: { key },
      create: { key, data: data as Prisma.InputJsonValue },
      update: { data: data as Prisma.InputJsonValue },
    });
  }

  console.log(`  SiteConfig: ${entries.length} keys`);
}
