import nodemailer from 'nodemailer';
import { getSettings } from '@/lib/queries';

export interface EmailAttachmentInput {
  filename: string;
  content: Buffer;
  contentType?: string;
}

export interface SendEmailOptions {
  subject: string;
  textBody: string;
  toEmail?: string;
  /** Send to the after-sales address instead of the general one. */
  toSupport?: boolean;
  replyTo?: string;
  attachments?: EmailAttachmentInput[];
}

interface SmtpConfig {
  host: string;
  port: number;
  user: string;
  pass: string;
  from: string;
  to: string;
  savTo: string;
  encryption: string;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Settings = Record<string, any>;

async function resolveConfig(toOverride?: string): Promise<SmtpConfig> {
  const settings: Settings = (await getSettings()) ?? {};
  const env = (k: string) => process.env[k]?.trim() || undefined;
  const pick = (envKey: string, sKey: string, fallback: string) =>
    (env(envKey) || settings?.[sKey] || fallback).trim();

  const port = Number(env('SMTP_PORT') || settings?.smtpPort || 25);
  return {
    host: pick('SMTP_HOST', 'smtpHost', 'mtdgroup.info'),
    port: Number.isFinite(port) && port > 0 ? port : 587,
    user: pick('SMTP_USER', 'smtpUser', 'send@mtdgroup.info'),
    pass: (env('SMTP_PASS') || settings?.smtpPass || '').trim(),
    from: pick('SMTP_FROM', 'smtpFrom', 'contact@mtdgroup.info'),
    to: (toOverride || env('SMTP_TO') || settings?.smtpTo || 'fatma.abid@mtd-group.biz').trim(),
    // Managed in the CMS settings only, so an env value can't override the administrator.
    savTo: (settings?.smtpSavTo || settings?.smtpTo || 'fatma.abid@mtd-group.biz').trim(),
    encryption: String(env('SMTP_ENCRYPTION') || settings?.smtpEncryption || 'aucun').trim().toLowerCase(),
  };
}

function stripHeaderBreaks(value: string): string {
  return String(value || '').replace(/[\r\n\0]+/g, ' ').trim();
}

function escapeHtml(value: string): string {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function isValidEmail(value?: string): boolean {
  return !!value && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}

async function trySend(
  cfg: SmtpConfig,
  port: number,
  ignoreTLS: boolean,
  options: SendEmailOptions,
  senderEmailOverride?: string
): Promise<void> {
  const transporter = nodemailer.createTransport({
    host: cfg.host,
    port,
    secure: port === 465,
    ignoreTLS,
    auth: { user: cfg.user, pass: cfg.pass },
    connectionTimeout: 4500,
    greetingTimeout: 4500,
    socketTimeout: 10000,
    tls: { rejectUnauthorized: false },
  });

  const safeSubject = stripHeaderBreaks(options.subject);
  const safeReplyTo = options.replyTo && isValidEmail(options.replyTo)
    ? stripHeaderBreaks(options.replyTo)
    : undefined;

  const htmlBody = `
    <div style="font-family: 'Plus Jakarta Sans', Arial, sans-serif; color: #102B3B; max-width: 640px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden;">
      <div style="background: #102B3B; color: #ffffff; padding: 18px 24px;">
        <strong style="font-size: 16px;">Medical Concept Tunisie</strong>
        <div style="font-size: 12px; color: #7dd3fc; margin-top: 4px;">${escapeHtml(safeSubject)}</div>
      </div>
      <div style="padding: 20px 24px; background: #ffffff; font-size: 14px; line-height: 1.6; white-space: pre-line;">${escapeHtml(options.textBody)}</div>
      <div style="padding: 12px 24px; background: #f8fafc; border-top: 1px solid #e2e8f0; font-size: 11px; color: #64748b;">
        Notification envoyée automatiquement depuis le portail web Medical Concept.
      </div>
    </div>
  `;

  const senderEmail = stripHeaderBreaks(senderEmailOverride || cfg.user || cfg.from || 'send@mtdgroup.info');
  const recipientEmail = stripHeaderBreaks(cfg.to || 'fatma.abid@mtd-group.biz');

  await transporter.sendMail({
    from: `"Medical Concept" <${senderEmail}>`,
    to: recipientEmail,
    replyTo: safeReplyTo || (isValidEmail(cfg.from) ? stripHeaderBreaks(cfg.from) : undefined),
    subject: safeSubject,
    text: options.textBody,
    html: htmlBody,
    attachments: options.attachments?.map((att) => ({
      filename: stripHeaderBreaks(att.filename),
      content: att.content,
      contentType: att.contentType,
    })),
  });
}

export async function sendNotificationEmailDetailed(
  options: SendEmailOptions
): Promise<{ delivered: boolean; error?: string }> {
  const cfg = await resolveConfig(options.toEmail);
  if (options.toSupport && !options.toEmail) cfg.to = cfg.savTo;

  if (!cfg.pass || cfg.pass === 'CHANGE_ME' || !cfg.user || !cfg.host) {
    return {
      delivered: false,
      error: 'Mot de passe SMTP (SMTP_PASS) non configuré dans les paramètres ou secrets du serveur.',
    };
  }

  const preferIgnoreTls = cfg.encryption === 'none' || cfg.encryption === 'aucun';
  const hostsToTry = Array.from(new Set([cfg.host, 'mtdgroup.info', 'smtp-relay.brevo.com'].filter(Boolean)));
  const portsToTry = cfg.port === 25
    ? [587, 465, 25]
    : Array.from(new Set([cfg.port, 587, 465, 25]));

  const attempts: Array<{ host: string; port: number; ignoreTLS: boolean }> = [];
  for (const host of hostsToTry) {
    for (const port of portsToTry) {
      if (port === 465) {
        attempts.push({ host, port, ignoreTLS: false });
      } else if (port === 25) {
        attempts.push({ host, port, ignoreTLS: preferIgnoreTls });
        if (preferIgnoreTls) attempts.push({ host, port, ignoreTLS: false });
      } else {
        attempts.push({ host, port, ignoreTLS: false });
        if (preferIgnoreTls) attempts.push({ host, port, ignoreTLS: true });
      }
    }
  }

  let lastError = '';
  for (const attempt of attempts) {
    const attemptCfg = { ...cfg, host: attempt.host };
    const senders = Array.from(
      new Set([...(isValidEmail(attemptCfg.user) ? [attemptCfg.user] : []), attemptCfg.from].filter(Boolean))
    );

    for (const senderAddr of senders) {
      try {
        await trySend(attemptCfg, attempt.port, attempt.ignoreTLS, options, senderAddr);
        console.log(`[Email] SMTP sent via ${attempt.host}:${attempt.port} (from=${senderAddr}, to=${attemptCfg.to})`);
        return { delivered: true };
      } catch (err) {
        lastError = err instanceof Error ? err.message : String(err);
        console.warn(`[Email] SMTP attempt (${attempt.host}:${attempt.port}, from=${senderAddr}) failed:`, lastError);
        if (!/550|sender|verify|not allowed|rejected/i.test(lastError)) break;
      }
    }
  }

  return { delivered: false, error: lastError || 'Tous les essais de connexion SMTP ont échoué.' };
}

export async function sendNotificationEmail(
  subject: string,
  textBody: string,
  toEmail?: string,
  replyTo?: string
): Promise<boolean> {
  const result = await sendNotificationEmailDetailed({ subject, textBody, toEmail, replyTo });
  return result.delivered;
}
