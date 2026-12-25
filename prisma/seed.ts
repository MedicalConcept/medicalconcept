import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client';
import { cleanWording } from './content/wording';

import { seedSiteConfig } from './seeders/siteConfig';
import { seedRedirects } from './seeders/redirects';
import { seedUsers, seedAuditLogs } from './seeders/users';
import { seedCategories } from './seeders/categories';
import { seedBrands } from './seeders/brands';
import { seedProducts } from './seeders/products';
import { seedProfessions } from './seeders/professions';
import { seedArticles } from './seeders/articles';
import { seedEvents } from './seeders/events';
import { seedReferences } from './seeders/references';
import { seedFaq } from './seeders/faq';
import { seedPages } from './seeders/pages';
import { seedSliders } from './seeders/sliders';
import { seedMedia } from './seeders/media';
import { seedMessages } from './seeders/messages';

/**
 * Seeds the database from legacy-data/ (the React app's JSON store).
 *
 * All seeders use upserts keyed on the legacy ids, so re-running is safe.
 * Run with:  npx prisma db seed   (or: npx tsx prisma/seed.ts)
 *
 * Order matters only for FK constraints: Category + Brand must exist before
 * Product (product.brandId / product.categoryId are Restrict relations).
 */
async function main() {
  const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
  const client = new PrismaClient({ adapter });
  // Every content row goes through the house style. Accounts, logs, messages and redirects are kept as they are.
  const prisma = client.$extends({
    query: {
      $allModels: {
        upsert({ model, args, query }) {
          if (/^(User|AuditLog|Message|RedirectRule)$/.test(model)) return query(args);
          return query({ ...args, create: cleanWording(args.create), update: cleanWording(args.update) } as typeof args);
        },
      },
    },
  }) as unknown as PrismaClient;

  try {
    console.log('Seeding Medical Concept…');

    // Singletons & auth (order irrelevant)
    await seedSiteConfig(prisma);
    await seedRedirects(prisma);
    await seedUsers(prisma);
    await seedAuditLogs(prisma);

    // Catalog — FK order: Category & Brand before Product
    await seedCategories(prisma);
    await seedBrands(prisma);
    await seedProducts(prisma);

    // Editorial & content
    await seedProfessions(prisma);
    await seedArticles(prisma);
    await seedEvents(prisma);
    await seedReferences(prisma);
    await seedFaq(prisma);
    await seedPages(prisma);
    await seedSliders(prisma);
    await seedMedia(prisma);
    await seedMessages(prisma);

    console.log('Seed complete.');
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
