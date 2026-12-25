'use client';

import { useId, useState } from 'react';
import { Check, Copy, Mail } from 'lucide-react';
import { WhatsAppIcon } from '@/components/common/whatsapp-link';
import { BUTTON_PRIMARY, BUTTON_SECONDARY, BUTTON_WHATSAPP } from '@/lib/button-styles';
import t from '@/locales/fr/cms.json';

type Locale = 'fr' | 'en';
const LOCALES: Locale[] = ['fr', 'en'];
/** Windows refuses longer e-mail links. */
const MAX_LENGTH = 1000;

/** A message to adjust, then open in the team's own e-mail program or WhatsApp. Nothing is sent from here. */
export function ReplyBox({ email, whatsapp, locale, subjects, messages }: {
  email: string | null;
  whatsapp: string | null;
  locale: Locale;
  subjects: Record<Locale, string>;
  messages: Record<Locale, string>;
}) {
  const id = useId();
  const [language, setLanguage] = useState(locale);
  const [texts, setTexts] = useState(messages);
  const [copied, setCopied] = useState(false);
  const text = texts[language];
  const write = (value: string) => {
    setTexts({ ...texts, [language]: value });
    setCopied(false);
  };

  return (
    <div className="space-y-4">
      <fieldset className="flex flex-wrap items-center gap-x-5 gap-y-1">
        <legend className="sr-only">{t.requests.reply.language}</legend>
        {LOCALES.map((value) => (
          <label key={value} className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 text-sm font-semibold text-ink">
            <input
              type="radio" name={`${id}-language`} checked={language === value} className="h-4 w-4 accent-[#007DA5]"
              onChange={() => { setLanguage(value); setCopied(false); }}
            />
            {value === 'fr' ? t.form.french : t.form.english}
          </label>
        ))}
      </fieldset>
      <div>
        <label htmlFor={id} className="mb-1.5 block text-sm font-semibold text-heading">{t.requests.reply.message}</label>
        <textarea
          id={id} rows={10} lang={language} maxLength={MAX_LENGTH} value={text} onChange={(event) => write(event.target.value)}
          className="w-full rounded-lg border border-line-strong bg-surface px-3.5 py-2.5 text-base text-ink-strong focus:border-brand focus:outline-none focus:ring-2 focus:ring-brand/20"
        />
      </div>
      <div className="flex flex-col gap-3">
        {email && (
          <a href={`mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(subjects[language])}&body=${encodeURIComponent(text.replace(/\n/g, '\r\n'))}`} className={BUTTON_PRIMARY}>
            <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
            {t.requests.reply.email}
          </a>
        )}
        {whatsapp && (
          <a href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener noreferrer" className={BUTTON_WHATSAPP}>
            <WhatsAppIcon className="h-4 w-4 shrink-0" />
            {t.requests.reply.whatsapp}
          </a>
        )}
        <button type="button" className={BUTTON_SECONDARY} onClick={() => navigator.clipboard.writeText(text).then(() => setCopied(true), () => {})}>
          {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
          <span role="status">{copied ? t.requests.reply.copied : t.requests.reply.copy}</span>
        </button>
      </div>
      <p className="text-xs text-ink-muted">
        {t.requests.reply.help}
        {!email && ` ${t.requests.reply.noEmail}`}
        {!whatsapp && ` ${t.requests.reply.noWhatsapp}`}
      </p>
    </div>
  );
}
