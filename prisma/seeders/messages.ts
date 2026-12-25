import type { PrismaClient } from '../../generated/prisma/client';
import { collectionItems, str, strOrNull, jsonOrDbNull, dateOrNull } from './helpers';

interface LegacyMessage {
  id?: string;
  referenceId: string;
  formCategory?: string;
  [key: string]: unknown;
}

const FORM_CATEGORIES = new Set(['CONTACT', 'DEMO', 'QUOTE', 'SAV']);
const MESSAGE_STATUSES = new Set(['unread', 'read', 'archived']);

export async function seedMessages(prisma: PrismaClient) {
  // Requests live in the CMS from now on: importing again must not bring back deleted ones or undo changes.
  if (await prisma.auditLog.count({ where: { entity: 'request' } })) {
    console.log('  Message: already managed in the CMS, skipped');
    return;
  }
  const items = collectionItems<LegacyMessage>('messages.json');

  for (const m of items) {
    const data = {
      referenceId: str(m.referenceId, m.id ?? ''),
      formCategory: (FORM_CATEGORIES.has(str(m.formCategory)) ? m.formCategory : 'CONTACT') as
        | 'CONTACT' | 'DEMO' | 'QUOTE' | 'SAV',
      status: (MESSAGE_STATUSES.has(str(m.status)) ? m.status : 'unread') as 'unread' | 'read' | 'archived',

      fullName: str(m.fullName),
      company: strOrNull(m.company),
      phone: strOrNull(m.phone),
      email: strOrNull(m.email),
      profession: strOrNull(m.profession),
      city: strOrNull(m.city),
      device: strOrNull(m.device),
      requestType: strOrNull(m.requestType),
      serialNumber: strOrNull(m.serialNumber),
      urgency: strOrNull(m.urgency),
      message: str(m.message),
      attachmentMeta: jsonOrDbNull(m.attachmentMeta),
      smtpDelivered: m.smtpDelivered === true,
      adminNotes: strOrNull(m.adminNotes),
      createdAt: dateOrNull(m.createdAt) ?? new Date(),
    };
    await prisma.message.upsert({
      where: { referenceId: data.referenceId },
      create: { ...(m.id ? { id: m.id } : {}), ...data },
      update: data,
    });
  }

  console.log(`  Message: ${items.length}`);
}
