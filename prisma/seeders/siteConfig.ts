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
 * - homepage/contact: corrections to the CMS export come from site-config-fixes.json.
 * - navigation.json has no .data wrapper; its whole document is stored.
 */
export async function seedSiteConfig(prisma: PrismaClient) {
  const settings = { ...singletonData<LegacySettings>('settings.json') };
  delete settings.smtpPass;

  const seo = { ...singletonData<Record<string, unknown>>('seo.json') };
  delete seo.redirects;

  const navigation = singletonData<Record<string, unknown>>('navigation.json');

  const entries: Array<{ key: string; data: object }> = [
    { key: 'settings', data: settings },
    { key: 'homepage', data: { ...singletonData<object>('homepage.json'), ...fixes.homepage } },
    { key: 'header', data: singletonData('header.json') },
    { key: 'footer', data: singletonData('footer.json') },
    { key: 'navigation', data: navigation },
    { key: 'contact', data: { ...singletonData<object>('contact.json'), ...fixes.contact } },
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
