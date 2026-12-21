import type { PrismaClient } from '../../generated/prisma/client';
import { collectionItems, str, strOrNull, bool, num } from './helpers';

interface LegacyFaq {
  id: string;
  scope?: string;
  [key: string]: unknown;
}

export async function seedFaq(prisma: PrismaClient) {
  const items = collectionItems<LegacyFaq>('faq.json');

  for (const f of items) {
    const data = {
      scope: str(f.scope, 'general'),
      questionFr: str(f.questionFr),
      questionEn: str(f.questionEn, str(f.questionFr)),
      answerFr: str(f.answerFr),
      answerEn: str(f.answerEn, str(f.answerFr)),
      order: num(f.order) ?? 0,
      active: bool(f.active, true),
    };
    await prisma.faqItem.upsert({ where: { id: f.id }, create: { id: f.id, ...data }, update: data });
  }

  console.log(`  FaqItem: ${items.length}`);
}
