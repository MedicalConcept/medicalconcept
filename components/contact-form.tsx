'use client';

import { useState } from 'react';
import { useTranslations } from 'next-intl';
import { MessageCircle, Phone } from 'lucide-react';
import { Link, useRouter } from '@/i18n/navigation';
import { CONTACT_RULES } from '@/lib/validation/contact-rules';

interface Option {
  value: string;
  label: string;
}

interface ContactFormProps {
  isEn: boolean;
  defaultRequestType?: string;
  defaultDevice?: string;
  defaultProfession?: string;
  professionOptions: Option[];
  deviceOptions: Option[];
  whatsappDigits: string;
  whatsappDisplay: string;
  phoneHref: string;
  phoneDisplay: string;
  className?: string;
}

const inputClass =
  'w-full min-h-[44px] px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-base sm:text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#007DA5]/20 focus:border-[#007DA5]';
const labelClass = 'block text-[13px] font-semibold text-[#102B3B] mb-1.5';

export function ContactForm({
  isEn,
  defaultRequestType,
  defaultDevice,
  defaultProfession,
  professionOptions,
  deviceOptions,
  whatsappDigits,
  whatsappDisplay,
  phoneHref,
  phoneDisplay,
  className = '',
}: ContactFormProps) {
  const router = useRouter();
  const tv = useTranslations('validation');
  const tt = (fr: string, en: string) => (isEn ? en : fr);

  const [formData, setFormData] = useState({
    requestType: defaultRequestType || 'Une démonstration',
    fullName: '',
    phone: '',
    email: '',
    profession: defaultProfession || professionOptions[0]?.value || '',
    city: '',
    device: defaultDevice || 'Je ne sais pas encore',
    brochureLocale: isEn ? 'en' : 'fr',
    brochureChannel: 'email',
    message: '',
    consent: false,
    // Honeypot — must stay empty; hidden from users, tempting for bots.
    website: '',
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMessage(null);

    // Client-side sanity checks mirroring the server schema (server re-validates,
    // and returns the same `validation` messages localized by `locale`).
    const digits = formData.phone.replace(/\D/g, '');
    let error: string | null = null;
    if (formData.fullName.trim().length < CONTACT_RULES.fullNameMin) {
      error = tv('minLength', { min: CONTACT_RULES.fullNameMin });
    } else if (digits.length < CONTACT_RULES.phoneMinDigits) {
      error = tv('phone');
    } else if (!formData.consent) {
      error = tv('consentRequired');
    }
    if (error) {
      setErrorMessage(error);
      setIsSubmitting(false);
      return;
    }

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...formData, locale: isEn ? 'en' : 'fr' }),
      });
      const data = await res.json().catch(() => null);

      if (res.ok && data?.success === true) {
        router.push('/thank-you');
      } else {
        setErrorMessage(
          data?.error ||
            tt(
              "Une difficulté technique est survenue lors de l'envoi. Veuillez réessayer ou nous joindre directement par WhatsApp.",
              'A technical issue occurred while sending your request. Please try again or reach us directly on WhatsApp.'
            )
        );
      }
    } catch {
      setErrorMessage(
        tt(
          'Une difficulté de connexion est survenue. Veuillez vérifier votre réseau ou nous contacter sur WhatsApp.',
          'A connection issue occurred. Please check your internet connection or contact us on WhatsApp.'
        )
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const requestTypes = [
    { value: 'Une démonstration', label: tt('Une démonstration', 'A demonstration') },
    { value: 'Un devis', label: tt('Un devis', 'A quote') },
    { value: 'Conseil & étude', label: tt('Conseil & étude', 'Advisory & project study') },
    { value: 'Une brochure', label: tt('Une brochure', 'A brochure') },
    { value: 'Autre demande', label: tt('Autre demande', 'Other request') },
  ];

  return (
    <div className={`bg-white rounded-2xl border border-slate-200 p-6 md:p-8 shadow-xs ${className}`}>
      {errorMessage && (
        <div className="mb-5 p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex flex-col gap-2">
          <div className="font-semibold">{errorMessage}</div>
          <div className="flex items-center gap-3 pt-1">
            <a
              href={`https://wa.me/${whatsappDigits}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#25D366] text-white rounded-md font-bold text-[11px] hover:bg-[#20ba59] transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>{whatsappDisplay}</span>
            </a>
            <a
              href={`tel:${phoneHref}`}
              className="inline-flex items-center gap-1.5 text-[#007DA5] font-bold text-[11px] hover:underline"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>{phoneDisplay}</span>
            </a>
          </div>
        </div>
      )}
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Honeypot — invisible to humans, bots tend to fill it */}
        <input
          type="text"
          name="website"
          value={formData.website}
          onChange={(e) => setFormData({ ...formData, website: e.target.value })}
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          className="hidden"
        />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>{tt('Votre demande', 'Your request')}</label>
            <select
              value={formData.requestType}
              onChange={(e) => setFormData({ ...formData, requestType: e.target.value })}
              className={inputClass}
            >
              {requestTypes.map((o) => (
                <option key={o.value} value={o.value}>{o.label}</option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelClass}>{tt('Nom et prénom', 'Full name')}</label>
            <input
              type="text"
              value={formData.fullName}
              onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
              className={inputClass}
              minLength={2}
              maxLength={CONTACT_RULES.fullNameMax}
              autoComplete="name"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>{tt('Téléphone', 'Phone')}</label>
            <input
              type="tel"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              className={inputClass}
              inputMode="tel"
              autoComplete="tel"
              pattern="[+0-9().\-\s]{6,40}"
              maxLength={CONTACT_RULES.phoneMax}
              title={tt('Format accepté : +216 20 000 000', 'Accepted format: +216 20 000 000')}
              required
            />
          </div>
          <div>
            <label className={labelClass}>{tt('E-mail', 'Email')}</label>
            <input
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className={inputClass}
              maxLength={CONTACT_RULES.emailMax}
              autoComplete="email"
              required
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>{tt('Votre métier', 'Your profession')}</label>
            <select
              value={formData.profession}
              onChange={(e) => setFormData({ ...formData, profession: e.target.value })}
              className={inputClass}
            >
              {professionOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
              <option value="Autre">{tt('Autre', 'Other')}</option>
            </select>
          </div>
          <div>
            <label className={labelClass}>{tt('Ville', 'City')}</label>
            <input
              type="text"
              value={formData.city}
              onChange={(e) => setFormData({ ...formData, city: e.target.value })}
              className={inputClass}
              maxLength={CONTACT_RULES.cityMax}
              autoComplete="address-level2"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>{tt('Appareil concerné', 'Equipment of interest')}</label>
            <select
              value={formData.device}
              onChange={(e) => setFormData({ ...formData, device: e.target.value })}
              className={inputClass}
            >
              <option value="Je ne sais pas encore">{tt('Je ne sais pas encore', 'Not sure yet')}</option>
              {deviceOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
              <option value="Autre appareil">{tt('Autre appareil', 'Other device')}</option>
            </select>
          </div>
        </div>

        {formData.requestType === 'Une brochure' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="brochure-locale" className={labelClass}>{tt('Langue de la brochure', 'Brochure language')}</label>
              <select
                id="brochure-locale"
                value={formData.brochureLocale}
                onChange={(e) => setFormData({ ...formData, brochureLocale: e.target.value })}
                className={inputClass}
              >
                <option value="fr">{tt('Français', 'French')}</option>
                <option value="en">{tt('Anglais', 'English')}</option>
              </select>
            </div>
            <div>
              <label htmlFor="brochure-channel" className={labelClass}>{tt('Recevoir la brochure par', 'Receive the brochure by')}</label>
              <select
                id="brochure-channel"
                value={formData.brochureChannel}
                onChange={(e) => setFormData({ ...formData, brochureChannel: e.target.value })}
                className={inputClass}
              >
                <option value="email">{tt('E-mail', 'Email')}</option>
                <option value="whatsapp">WhatsApp</option>
              </select>
            </div>
          </div>
        )}

        <div>
          <label className={labelClass}>Message</label>
          <textarea
            rows={4}
            value={formData.message}
            onChange={(e) => setFormData({ ...formData, message: e.target.value })}
            className={`${inputClass} py-2.5`}
            maxLength={CONTACT_RULES.messageMax}
          />
        </div>

        <div className="space-y-2.5 pt-1">
          <div className="flex items-start gap-2.5">
            <input
              type="checkbox"
              id="consent"
              checked={formData.consent}
              onChange={(e) => setFormData({ ...formData, consent: e.target.checked })}
              className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 text-[#007DA5] focus:ring-[#007DA5]"
              required
            />
            <label htmlFor="consent" className="text-xs sm:text-[13px] text-slate-700 font-medium leading-relaxed cursor-pointer">
              {tt(
                'J’accepte que Medical Concept utilise mes données pour répondre à ma demande.',
                'I agree that Medical Concept may use my details to respond to my inquiry.'
              )}
            </label>
          </div>
          <p className="text-xs text-slate-600 leading-relaxed pl-6.5">
            {tt(
              'Ne nous transmettez pas de données de santé de patients. Vos données servent uniquement à répondre à votre demande.',
              'Do not send us patient health data. Your information is used solely to process your request.'
            )}{' '}
            <Link href="/privacy" className="text-[#007DA5] hover:underline font-medium">
              {tt('Voir la politique de confidentialité', 'View privacy policy')}
            </Link>
            .
          </p>
        </div>

        <div className="pt-2">
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full min-h-[48px] py-3 px-6 bg-[#007DA5] hover:bg-[#00688a] text-white text-sm sm:text-base font-bold rounded-lg transition-colors shadow-xs disabled:opacity-60"
          >
            {isSubmitting ? tt('Envoi en cours...', 'Sending...') : tt('Envoyer ma demande', 'Send my request')}
          </button>
        </div>
      </form>
    </div>
  );
}
