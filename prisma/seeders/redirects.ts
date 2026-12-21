import type { PrismaClient } from '../../generated/prisma/client';
import { singletonData } from './helpers';

interface LegacyRedirect {
  fromPath?: string;
  toPath?: string;
  statusCode?: number;
  active?: boolean;
}

/** seo.json `redirects` array -> RedirectRule rows. */
export async function seedRedirects(prisma: PrismaClient) {
  const seo = singletonData<{ redirects?: LegacyRedirect[] }>('seo.json');
  const redirects = seo.redirects ?? [];

  for (const r of redirects) {
    if (!r.fromPath || !r.toPath) continue;
    await prisma.redirectRule.upsert({
      where: { fromPath: r.fromPath },
      create: {
        fromPath: r.fromPath,
        toPath: r.toPath,
        statusCode: r.statusCode ?? 301,
        active: r.active ?? true,
      },
      update: {
        toPath: r.toPath,
        statusCode: r.statusCode ?? 301,
        active: r.active ?? true,
      },
    });
  }

  console.log(`  RedirectRule: ${redirects.length}`);
}
