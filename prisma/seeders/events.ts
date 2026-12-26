import type { PrismaClient } from '../../generated/prisma/client';
import { collectionItems, str, strOrNull, num, strArr, intOrNull } from './helpers';
import fixes from '../content/events-fixes.json';

interface LegacyEvent {
  id: string;
  kind?: string;
  [key: string]: unknown;
}

const EVENT_KINDS = new Set(['upcoming', 'training_card', 'past', 'academy']);
const EVENT_STATUSES = new Set(['published', 'draft', 'archived', 'scheduled', 'trash']);

export async function seedEvents(prisma: PrismaClient) {
  // Managed in the CMS from now on: importing again must not undo what the team wrote.
  if (await prisma.auditLog.count({ where: { entity: 'event' } })) {
    console.log('  Event: already managed in the CMS, skipped');
    return;
  }
  // The CMS export has French text in the English fields.
  const items = collectionItems<LegacyEvent>('events.json').map((e) => ({
    ...e,
    ...(fixes as Record<string, Partial<LegacyEvent>>)[e.id],
  }));

  for (const e of items) {
    const data = {
      kind: (EVENT_KINDS.has(str(e.kind)) ? e.kind : 'upcoming') as
        | 'upcoming' | 'training_card' | 'past' | 'academy',

      badgeFr: strOrNull(e.badgeFr),
      badgeEn: strOrNull(e.badgeEn),
      titleFr: str(e.titleFr, e.id),
      titleEn: str(e.titleEn, str(e.titleFr, e.id)),
      typeFr: str(e.typeFr),
      typeEn: str(e.typeEn),
      brandRelated: strOrNull(e.brandRelated),
      dateStart: str(e.dateStart),
      dateEnd: str(e.dateEnd),
      startTime: str(e.startTime),
      locationFr: str(e.locationFr),
      locationEn: str(e.locationEn),
      durationFr: strOrNull(e.durationFr),
      durationEn: strOrNull(e.durationEn),
      instructor: strOrNull(e.instructor),
      instructorRoleFr: strOrNull(e.instructorRoleFr),
      instructorRoleEn: strOrNull(e.instructorRoleEn),
      targetAudienceFr: strOrNull(e.targetAudienceFr),
      targetAudienceEn: strOrNull(e.targetAudienceEn),
      seatsTotal: intOrNull(e.seatsTotal),
      seatsLeft: intOrNull(e.seatsLeft),
      priceFr: strOrNull(e.priceFr),
      priceEn: strOrNull(e.priceEn),
      descriptionFr: str(e.descriptionFr),
      descriptionEn: str(e.descriptionEn),
      objectivesFr: strArr(e.objectivesFr),
      objectivesEn: strArr(e.objectivesEn).length ? strArr(e.objectivesEn) : strArr(e.objectivesFr),
      imageUrl: strOrNull(e.imageUrl),
      imageAltFr: strOrNull(e.imageAltFr),
      imageAltEn: strOrNull(e.imageAltEn),
      ctaLabelFr: strOrNull(e.ctaLabelFr),
      ctaLabelEn: strOrNull(e.ctaLabelEn),
      ctaUrl: strOrNull(e.ctaUrl),

      status: (EVENT_STATUSES.has(str(e.status)) ? e.status : 'published') as
        | 'published' | 'draft' | 'archived' | 'scheduled' | 'trash',
      order: num(e.order) ?? 0,
    };
    // Event.id is cuid-defaulted but legacy ids are kept for stable references.
    await prisma.event.upsert({ where: { id: e.id }, create: { id: e.id, ...data }, update: data });
  }

  console.log(`  Event: ${items.length}`);
}
