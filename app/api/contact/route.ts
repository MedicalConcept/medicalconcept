import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getPrisma } from '@/lib/db';
import { sendNotificationEmailDetailed } from '@/lib/email';
import { formatValidationMessage, getValidationMessages, type ValidationKey } from '@/lib/i18n/validation-messages';
import { CONTACT_RULES } from '@/lib/validation/contact-rules';

const stripCtl = (v: string) =>
  Array.from(v)
    .filter((c) => {
      const n = c.codePointAt(0)!;
      return n === 10 || (n >= 32 && n !== 127);
    })
    .join('');

const cleanText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((v) => stripCtl(v).replace(/\n/g, ' ').trim());

// Multiline field — keeps single newlines, strips the rest.
const cleanMessage = z
  .string()
  .trim()
  .max(CONTACT_RULES.messageMax)
  .transform((v) => stripCtl(v).replace(/\r/g, '').trim());

const ContactSubmissionSchema = z.object({
  requestType: z
    .enum(['Une démonstration', 'Un devis', 'Conseil & étude', 'Autre demande'])
    .optional()
    .default('Autre demande'),
  // Note: zod messages are intentionally omitted — API errors are localized
  // via validationError() + locales/{fr,en}/validation.json instead.
  fullName: z
    .string()
    .trim()
    .min(CONTACT_RULES.fullNameMin)
    .max(CONTACT_RULES.fullNameMax)
    .regex(/^[\p{L}][\p{L}\s'’.\-]*$/u),
  phone: z
    .string()
    .trim()
    .min(1)
    .max(CONTACT_RULES.phoneMax)
    .regex(/^\+?[\d\s().\-]+$/)
    .refine((v) => (v.match(/\d/g) ?? []).length >= CONTACT_RULES.phoneMinDigits),
  email: z.string().trim().email().max(CONTACT_RULES.emailMax).or(z.literal('')).optional().default(''),
  profession: cleanText(CONTACT_RULES.professionMax).optional().default(''),
  city: cleanText(CONTACT_RULES.cityMax).optional().default(''),
  device: cleanText(CONTACT_RULES.deviceMax).optional().default(''),
  message: cleanMessage.optional().default(''),
  consent: z.literal(true),
  // UI locale — used only to localize error responses, never stored.
  locale: z.enum(['fr', 'en']).optional().default('fr'),
  // Honeypot — bots fill hidden fields; humans never see this.
  website: z.string().max(200).optional().default(''),
});

interface ZodIssueLike {
  path: PropertyKey[];
  code: string;
  minimum?: number | bigint;
  maximum?: number | bigint;
}

// Maps a zod issue to a key + ICU params in the shared `validation` message
// namespace (locales/{fr,en}/validation.json — same strings the UI uses via
// useTranslations('validation')). Length limits come from the issue itself,
// so messages like "Minimum {min} caractères" stay in sync automatically.
function validationError(issues: ZodIssueLike[]): { key: ValidationKey; params?: Record<string, number> } {
  const issue = issues[0];
  const field = String(issue?.path[0] ?? '');
  const code = issue?.code ?? '';
  const min = issue?.minimum != null ? Number(issue.minimum) : undefined;
  const max = issue?.maximum != null ? Number(issue.maximum) : undefined;
  switch (field) {
    case 'requestType':
      return { key: 'requestType' };
    case 'fullName':
      if (code === 'too_small') return { key: 'minLength', params: { min: min ?? CONTACT_RULES.fullNameMin } };
      if (code === 'too_big') return { key: 'tooLong', params: { max: max ?? CONTACT_RULES.fullNameMax } };
      return { key: 'fullNameChars' };
    case 'phone':
      if (code === 'too_small') return { key: 'phoneRequired' };
      if (code === 'too_big') return { key: 'tooLong', params: { max: max ?? CONTACT_RULES.phoneMax } };
      return { key: 'phone' };
    case 'email':
      return code === 'invalid_format' ? { key: 'email' } : { key: 'tooLong', params: { max: CONTACT_RULES.emailMax } };
    case 'consent':
      return { key: 'consentRequired' };
    default:
      return { key: 'invalid' };
  }
}

// Best-effort in-memory rate limiter (per IP, 5 submissions / 10 min).
const hits = new Map<string, number[]>();
function rateLimited(ip: string): boolean {
  const now = Date.now();
  const windowMs = 10 * 60 * 1000;
  const list = (hits.get(ip) ?? []).filter((t) => now - t < windowMs);
  if (list.length >= 5) {
    hits.set(ip, list);
    return true;
  }
  list.push(now);
  hits.set(ip, list);
  return false;
}

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json(
      { success: false, error: getValidationMessages('fr').invalid },
      { status: 400 }
    );
  }

  const locale =
    typeof body === 'object' && body !== null && (body as { locale?: string }).locale === 'en'
      ? 'en'
      : 'fr';
  const t = getValidationMessages(locale);

  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || '';
  // Rate-limit only public IPs — loopback/private/dev addresses are exempt
  // (Next dev injects x-forwarded-for for localhost, which would share one bucket).
  const isPublicIp =
    ip &&
    !/^127\.|::1|::ffff:127\.|^10\.|^192\.168\.|^172\.(1[6-9]|2\d|3[01])\.|^169\.254\.|^localhost$/i.test(ip);
  if (isPublicIp && rateLimited(ip)) {
    return NextResponse.json(
      { success: false, error: t.rateLimited },
      { status: 429 }
    );
  }

  const parsed = ContactSubmissionSchema.safeParse(body);
  if (!parsed.success) {
    const { key, params } = validationError(parsed.error.issues);
    return NextResponse.json(
      { success: false, error: formatValidationMessage(t[key], params) },
      { status: 400 }
    );
  }

  const { requestType, fullName, phone, email, profession, city, device, message, website } = parsed.data;

  // Honeypot tripped — pretend success so bots don't retry, store nothing.
  if (website) {
    return NextResponse.json({
      success: true,
      referenceId: `MC-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-0000`,
      smtpDelivered: false,
      message: 'Votre demande a été enregistrée avec succès.',
    });
  }

  const now = new Date();
  const stamp = now.toISOString().slice(0, 10).replace(/-/g, '');
  const referenceId = `MC-${stamp}-${Math.floor(1000 + Math.random() * 9000)}`;

  const lower = requestType.toLowerCase();
  const formCategory = lower.includes('démo') || lower.includes('demo')
    ? 'DEMO'
    : lower.includes('devis') || lower.includes('quote')
      ? 'QUOTE'
      : 'CONTACT';

  const prisma = getPrisma();
  const record = await prisma.message.create({
    data: {
      referenceId,
      formCategory,
      status: 'unread',
      fullName,
      phone,
      email: email || null,
      profession: profession || null,
      city: city || null,
      device: device || null,
      requestType,
      message,
      smtpDelivered: false,
    },
  });

  const emailBody = `Nouvelle demande de contact / ${requestType}:\n\nRéf: ${referenceId}\nNom: ${fullName}\nTél: ${phone}\nEmail: ${email}\nProfession: ${profession}\nVille: ${city}\nAppareil: ${device}\n\nMessage:\n${message}`;
  const { delivered, error: smtpError } = await sendNotificationEmailDetailed({
    subject: `[Medical Concept] ${requestType} - ${fullName}`,
    textBody: emailBody,
    replyTo: email || undefined,
  });
  if (!delivered && smtpError) {
    console.warn(`[Contact] SMTP delivery failed for ${referenceId}:`, smtpError);
  }

  if (delivered !== record.smtpDelivered) {
    await prisma.message.update({ where: { id: record.id }, data: { smtpDelivered: delivered } });
  }

  return NextResponse.json({
    success: true,
    referenceId,
    smtpDelivered: delivered,
    message: 'Votre demande a été enregistrée avec succès. Notre équipe vous contactera dans les plus brefs délais.',
  });
}
