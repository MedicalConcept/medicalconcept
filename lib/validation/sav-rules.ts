/** Support-form rules shared by app/api/sav/route.ts and components/sav-support-form.tsx. */
export const SAV_RULES = {
  nameMin: 2,
  nameMax: 140,
  companyMin: 2,
  companyMax: 160,
  phoneMax: 40,
  phoneMinDigits: 5,
  emailMax: 140,
  productMax: 160,
  serialMax: 120,
  descriptionMin: 3,
  descriptionMax: 5000,
  attachmentMaxMb: 10,
} as const;

export const SAV_ATTACHMENT_MAX_BYTES = SAV_RULES.attachmentMaxMb * 1024 * 1024;

/** Stored values stay in French: the support team reads them in emails and in the admin. */
export const SAV_URGENCIES = ['Faible', 'Moyenne', 'Élevée', 'Critique'] as const;
export type SavUrgency = (typeof SAV_URGENCIES)[number];

export const SAV_URGENCY_LABELS: Record<SavUrgency, { fr: string; en: string }> = {
  Faible: { fr: 'Faible', en: 'Low' },
  Moyenne: { fr: 'Moyenne', en: 'Medium' },
  Élevée: { fr: 'Élevée', en: 'High' },
  Critique: { fr: 'Critique', en: 'Critical' },
};

/**
 * Accepted attachments. The extension decides, not the browser's MIME type,
 * which is often empty for HEIC photos.
 */
const ATTACHMENT_TYPES: Record<string, string> = {
  jpg: 'image/jpeg',
  jpeg: 'image/jpeg',
  png: 'image/png',
  webp: 'image/webp',
  heic: 'image/heic',
  heif: 'image/heif',
  mp4: 'video/mp4',
  mov: 'video/quicktime',
  webm: 'video/webm',
  '3gp': 'video/3gpp',
  pdf: 'application/pdf',
};

export const SAV_ATTACHMENT_ACCEPT = Object.keys(ATTACHMENT_TYPES)
  .map((ext) => `.${ext}`)
  .join(',');

export function savAttachmentType(filename: string): string | undefined {
  return ATTACHMENT_TYPES[filename.split('.').pop()?.toLowerCase() ?? ''];
}

/** Last ticket summary, kept for the current tab only and shown on the thank-you page. */
export const SAV_SUMMARY_KEY = 'medical_concept_last_sav_submission';

export interface SavSummaryData {
  referenceId: string;
  product: string;
  urgency: SavUrgency;
  /** True when the ticket is saved but its file could not be emailed. */
  attachmentMissing: boolean;
}
