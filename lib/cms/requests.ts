import 'server-only';
import type { MessageStatus } from '@/generated/prisma/enums';
import type { Tone } from '@/components/cms/parts';
import { getPrisma } from '@/lib/db';

export const REQUESTS_PATH = '/espace/demandes';
export const STATUS_TONES: Record<MessageStatus, Tone> = { unread: 'info', read: 'neutral', archived: 'neutral' };

export const countUnread = () => getPrisma().message.count({ where: { status: 'unread' } });

/** Digits for a wa.me link, or null when the country can't be known. Eight digits is a Tunisian number. */
export function whatsappDigits(phone: string | null) {
  const digits = (phone ?? '').replace(/\D/g, '').replace(/^00/, '');
  if (digits.length === 8) return `216${digits}`;
  return /^[1-9]\d{8,14}$/.test(digits) ? digits : null;
}

/** Suggested when typing the product of a request: products, then brands. */
export async function productNames() {
  const { product, brand } = getPrisma();
  const [products, brands] = await Promise.all([
    product.findMany({ where: { deletedAt: null }, select: { nameFr: true }, orderBy: { nameFr: 'asc' } }),
    brand.findMany({ select: { name: true }, orderBy: { name: 'asc' } }),
  ]);
  return [...new Set([...products.map(({ nameFr }) => nameFr), ...brands.map(({ name }) => name)])];
}

/** Phone numbers are stored as typed, so they are compared by their digits alone. */
export async function idsByPhone(q: string) {
  const digits = q.replace(/\D/g, '');
  if (digits.length < 4 || !/^[+\d\s().-]+$/.test(q)) return [];
  const rows = await getPrisma().$queryRaw<{ id: string }[]>`
    SELECT id FROM "Message" WHERE regexp_replace(phone, '[^0-9]', '', 'g') LIKE ${`%${digits}%`} LIMIT 500`;
  return rows.map(({ id }) => id);
}
