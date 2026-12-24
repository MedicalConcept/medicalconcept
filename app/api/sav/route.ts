import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { getPrisma } from '@/lib/db';
import { sendNotificationEmailDetailed, type EmailAttachmentInput } from '@/lib/email';
import { formatValidationMessage, getValidationMessages, type ValidationKey } from '@/lib/i18n/validation-messages';
import { cleanMessage, cleanText, createRateLimiter, stripCtl } from '@/lib/validation/form-guards';
import {
  SAV_ATTACHMENT_MAX_BYTES,
  SAV_RULES,
  SAV_URGENCIES,
  savAttachmentType,
} from '@/lib/validation/sav-rules';

const SavSubmissionSchema = z.object({
  name: cleanText(SAV_RULES.nameMax, SAV_RULES.nameMin),
  company: cleanText(SAV_RULES.companyMax, SAV_RULES.companyMin),
  phone: z
    .string()
    .trim()
    .min(1)
    .max(SAV_RULES.phoneMax)
    .regex(/^\+?[\d\s().\-]+$/)
    .refine((v) => (v.match(/\d/g) ?? []).length >= SAV_RULES.phoneMinDigits),
  email: z.string().trim().email().max(SAV_RULES.emailMax).or(z.literal('')).default(''),
  product: cleanText(SAV_RULES.productMax, 1),
  serialNumber: cleanText(SAV_RULES.serialMax, 1),
  description: cleanMessage(SAV_RULES.descriptionMax, SAV_RULES.descriptionMin),
  urgency: z.enum(SAV_URGENCIES),
  consent: z.literal('true'),
  // Honeypot: bots fill hidden fields; humans never see this.
  website: z.string().max(200).default(''),
});

type FormError = { key: ValidationKey; params?: Record<string, number> };

function validationError(issue: z.core.$ZodIssue | undefined): FormError {
  const field = String(issue?.path[0] ?? '');
  if (field === 'consent') return { key: 'consentRequired' };
  if (issue?.code === 'too_small') {
    const min = Number(issue.minimum);
    if (field === 'phone') return { key: 'phoneRequired' };
    return min > 1 ? { key: 'minLength', params: { min } } : { key: 'required' };
  }
  if (issue?.code === 'too_big') return { key: 'tooLong', params: { max: Number(issue.maximum) } };
  if (field === 'phone') return { key: 'phone' };
  if (field === 'email') return { key: 'email' };
  return { key: 'invalid' };
}

const isRateLimited = createRateLimiter();

export async function POST(req: NextRequest) {
  let locale = req.nextUrl.searchParams.get('locale') === 'en' ? 'en' : 'fr';
  const fail = (status: number, { key, params }: FormError) =>
    NextResponse.json(
      { success: false, error: formatValidationMessage(getValidationMessages(locale)[key], params) },
      { status }
    );
  const tooLarge: FormError = { key: 'fileTooLarge', params: { max: SAV_RULES.attachmentMaxMb } };

  if (isRateLimited(req)) return fail(429, { key: 'rateLimited' });

  // Refuse oversized bodies before buffering them (1 MB margin for the text fields).
  if (Number(req.headers.get('content-length')) > SAV_ATTACHMENT_MAX_BYTES + 1024 * 1024) {
    return fail(413, tooLarge);
  }

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return fail(400, { key: 'invalid' });
  }
  if (form.get('locale') === 'en') locale = 'en';

  const file = form.get('attachment');
  const parsed = SavSubmissionSchema.safeParse(
    Object.fromEntries([...form].filter(([, value]) => typeof value === 'string'))
  );
  if (!parsed.success) return fail(400, validationError(parsed.error.issues[0]));

  const { name, company, phone, email, product, serialNumber, description, urgency, website } = parsed.data;

  const now = new Date();
  const stamp = now.toISOString().slice(0, 10).replace(/-/g, '');

  // Honeypot tripped: pretend success so bots don't retry, store nothing.
  if (website) {
    return NextResponse.json({ success: true, referenceId: `SAV-${stamp}-0000`, attachmentMissing: false });
  }

  let attachment: EmailAttachmentInput | undefined;
  if (file instanceof File && file.size > 0) {
    if (file.size > SAV_ATTACHMENT_MAX_BYTES) return fail(413, tooLarge);
    const contentType = savAttachmentType(file.name);
    if (!contentType) return fail(400, { key: 'fileType' });
    attachment = {
      filename: stripCtl(file.name).replace(/[\\/:*?"<>|\n]/g, '_').slice(-120),
      content: Buffer.from(await file.arrayBuffer()),
      contentType,
    };
  }

  const referenceId = `SAV-${stamp}-${Math.floor(1000 + Math.random() * 9000)}`;
  const prisma = getPrisma();
  const record = await prisma.message.create({
    data: {
      referenceId,
      formCategory: 'SAV',
      status: 'unread',
      fullName: name,
      company,
      phone,
      email: email || null,
      device: product,
      serialNumber,
      urgency,
      message: description,
      // Only the file's description is stored; the file itself is sent by email.
      attachmentMeta: attachment && {
        name: attachment.filename,
        type: attachment.contentType,
        size: attachment.content.length,
      },
      smtpDelivered: false,
    },
  });

  const { delivered, error } = await sendNotificationEmailDetailed({
    toSupport: true,
    subject: `[SAV Medical Concept] ${urgency} - ${product} - ${referenceId}`,
    textBody: [
      `Nouvelle demande SAV, urgence : ${urgency}`,
      '',
      `Réf : ${referenceId}`,
      `Client : ${name} (${company})`,
      `Tél : ${phone}`,
      `E-mail : ${email || 'non renseigné'}`,
      `Produit : ${product}`,
      `N° de série : ${serialNumber}`,
      `Pièce jointe : ${attachment?.filename ?? 'aucune'}`,
      '',
      'Description du problème :',
      description,
    ].join('\n'),
    replyTo: email || undefined,
    attachments: attachment && [attachment],
  });
  if (delivered) {
    await prisma.message.update({ where: { id: record.id }, data: { smtpDelivered: true } });
  } else {
    console.warn(`[SAV] Email delivery failed for ${referenceId}:`, error);
  }

  return NextResponse.json({ success: true, referenceId, attachmentMissing: Boolean(attachment) && !delivered });
}
