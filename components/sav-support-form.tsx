'use client';

import { useRef, useState } from 'react';
import { useTranslations } from 'next-intl';
import { AlertTriangle, MessageCircle, Paperclip, Trash2, Upload, Wrench } from 'lucide-react';
import { Link, useRouter } from '@/i18n/navigation';
import {
  SAV_ATTACHMENT_ACCEPT,
  SAV_ATTACHMENT_MAX_BYTES,
  SAV_RULES,
  SAV_SUMMARY_KEY,
  SAV_URGENCIES,
  SAV_URGENCY_LABELS,
  savAttachmentType,
  type SavSummaryData,
  type SavUrgency,
} from '@/lib/validation/sav-rules';

interface SavSupportFormProps {
  isEn: boolean;
  productGroups: { brand: string; products: string[] }[];
  whatsappDigits: string;
  whatsappDisplay: string;
  savEmail: string;
}

const OTHER = 'Autre équipement';

const URGENCY_HINTS: Record<SavUrgency, { fr: string; en: string }> = {
  Faible: { fr: 'Question technique ou entretien', en: 'Technical question or routine maintenance' },
  Moyenne: { fr: 'Dysfonctionnement partiel', en: 'Partial malfunction' },
  Élevée: { fr: "Panne bloquante (appareil à l'arrêt)", en: 'Blocking fault (device down)' },
  Critique: { fr: 'Urgence clinique immédiate', en: 'Immediate clinical emergency' },
};

const inputClass =
  'w-full min-h-[44px] px-3.5 py-2.5 bg-white border border-slate-300 rounded-lg text-base sm:text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#007DA5]/20 focus:border-[#007DA5]';
const labelClass = 'block text-[13px] font-semibold text-[#102B3B] mb-1.5';

export function SavSupportForm({
  isEn,
  productGroups,
  whatsappDigits,
  whatsappDisplay,
  savEmail,
}: SavSupportFormProps) {
  const router = useRouter();
  const tv = useTranslations('validation');
  const tt = (fr: string, en: string) => (isEn ? en : fr);

  const fileInput = useRef<HTMLInputElement>(null);
  const [product, setProduct] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const clearFile = () => {
    setFile(null);
    if (fileInput.current) fileInput.current.value = '';
  };

  const handleFile = (selected: File | undefined) => {
    if (!selected) return;
    const problem = !savAttachmentType(selected.name)
      ? tv('fileType')
      : selected.size > SAV_ATTACHMENT_MAX_BYTES
        ? tv('fileTooLarge', { max: SAV_RULES.attachmentMaxMb })
        : null;
    setFileError(problem);
    if (problem) clearFile();
    else setFile(selected);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const chosen = product === OTHER ? String(data.get('otherProduct')).trim() : product;
    data.set('product', product === OTHER ? `Autre : ${chosen}` : chosen);
    data.delete('otherProduct');
    setIsSubmitting(true);
    setError(null);

    try {
      const res = await fetch(`/api/sav?locale=${isEn ? 'en' : 'fr'}`, { method: 'POST', body: data });
      const result = await res.json().catch(() => null);
      if (res.ok && result?.success) {
        const summary: SavSummaryData = {
          referenceId: result.referenceId,
          product: chosen,
          urgency: data.get('urgency') as SavUrgency,
          attachmentMissing: result.attachmentMissing,
        };
        try {
          sessionStorage.setItem(SAV_SUMMARY_KEY, JSON.stringify(summary));
        } catch {}
        router.push({ pathname: '/thank-you', query: { type: 'sav' } });
        return;
      }
      setError(
        result?.error ||
          (res.status === 413
            ? tv('fileTooLarge', { max: SAV_RULES.attachmentMaxMb })
            : tt(
                "Votre demande n'a pas pu être envoyée. Réessayez ou contactez-nous directement :",
                'Your request could not be sent. Please try again or contact us directly:'
              ))
      );
    } catch {
      setError(
        tt(
          'Problème de connexion. Vérifiez votre réseau ou contactez-nous directement :',
          'Connection problem. Check your network or contact us directly:'
        )
      );
    }
    setIsSubmitting(false);
  };

  const required = <span className="text-[#007DA5]" aria-hidden="true">*</span>;

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs md:p-8">
      <div className="mb-6 flex items-start gap-3 border-b border-slate-100 pb-5">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#e9f4f8] text-[#007DA5]">
          <Wrench className="h-5 w-5" aria-hidden="true" />
        </div>
        <div className="space-y-1">
          <h3 className="text-lg font-extrabold tracking-tight text-[#102B3B] sm:text-xl">
            {tt('Demande de support technique', 'Technical support request')}
          </h3>
          <p className="text-sm leading-relaxed text-slate-600">
            {tt(
              'Pour une démonstration ou un devis, utilisez plutôt la page',
              'For a demonstration or a quote, please use the'
            )}{' '}
            <Link href="/contact" className="font-medium text-[#007DA5] hover:underline">
              {tt('Contact', 'Contact page')}
            </Link>
            .
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Honeypot: invisible to humans, bots tend to fill it */}
        <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="sav-name" className={labelClass}>{tt('Nom et prénom', 'Full name')} {required}</label>
            <input
              id="sav-name" name="name" type="text" autoComplete="name" required
              minLength={SAV_RULES.nameMin} maxLength={SAV_RULES.nameMax} className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="sav-company" className={labelClass}>{tt('Établissement', 'Organization')} {required}</label>
            <input
              id="sav-company" name="company" type="text" autoComplete="organization" required
              placeholder={tt('Cabinet, clinique, centre ou club', 'Practice, clinic, center or club')}
              minLength={SAV_RULES.companyMin} maxLength={SAV_RULES.companyMax} className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="sav-phone" className={labelClass}>{tt('Téléphone de rappel', 'Callback phone')} {required}</label>
            <input
              id="sav-phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" required placeholder="+216"
              pattern="[+0-9().\-\s]{5,40}" maxLength={SAV_RULES.phoneMax}
              title={tt('Format accepté : +216 20 000 000', 'Accepted format: +216 20 000 000')} className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="sav-email" className={labelClass}>{tt('E-mail', 'Email')}</label>
            <input
              id="sav-email" name="email" type="email" autoComplete="email"
              maxLength={SAV_RULES.emailMax} className={inputClass}
            />
          </div>
          <div>
            <label htmlFor="sav-product" className={labelClass}>{tt('Appareil', 'Device')} {required}</label>
            <select
              id="sav-product" name="product" required value={product}
              onChange={(e) => setProduct(e.target.value)} className={inputClass}
            >
              <option value="" disabled>{tt("Sélectionnez l'appareil", 'Select the device')}</option>
              {productGroups.map((group) => (
                <optgroup key={group.brand} label={group.brand}>
                  {group.products.map((name) => (
                    <option key={name} value={name}>{name}</option>
                  ))}
                </optgroup>
              ))}
              <option value={OTHER}>{tt('Autre équipement', 'Other equipment')}</option>
            </select>
          </div>
          <div>
            <label htmlFor="sav-serial" className={labelClass}>{tt('Numéro de série', 'Serial number')} {required}</label>
            <input
              id="sav-serial" name="serialNumber" type="text" required autoComplete="off"
              maxLength={SAV_RULES.serialMax} aria-describedby="sav-serial-help" className={inputClass}
            />
            <p id="sav-serial-help" className="mt-1 text-xs text-slate-500">
              {tt("Sur l'étiquette au dos ou sous l'appareil.", 'On the label at the back or underside of the device.')}
            </p>
          </div>
        </div>

        {product === OTHER && (
          <div>
            <label htmlFor="sav-other" className={labelClass}>{tt("Marque et modèle de l'appareil", 'Device brand and model')} {required}</label>
            <input id="sav-other" name="otherProduct" type="text" required maxLength={120} className={inputClass} />
          </div>
        )}

        <fieldset>
          <legend className={labelClass}>{tt("Niveau d'urgence", 'Urgency level')} {required}</legend>
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {SAV_URGENCIES.map((value) => (
              <label
                key={value}
                className={`flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-3 transition-colors hover:border-slate-300 ${
                  value === 'Critique'
                    ? 'has-checked:border-rose-600 has-checked:bg-rose-50'
                    : 'has-checked:border-[#007DA5] has-checked:bg-[#e9f4f8]'
                }`}
              >
                <input
                  type="radio" name="urgency" value={value} defaultChecked={value === 'Élevée'}
                  className={`mt-0.5 h-4 w-4 shrink-0 ${value === 'Critique' ? 'accent-rose-600' : 'accent-[#007DA5]'}`}
                />
                <span>
                  <span className="block text-sm font-bold leading-snug text-[#102B3B]">
                    {SAV_URGENCY_LABELS[value][isEn ? 'en' : 'fr']}
                  </span>
                  <span className="block text-xs leading-snug text-slate-600">
                    {URGENCY_HINTS[value][isEn ? 'en' : 'fr']}
                  </span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <div>
          <label htmlFor="sav-description" className={labelClass}>{tt('Description du problème', 'Problem description')} {required}</label>
          <textarea
            id="sav-description" name="description" rows={4} required
            minLength={SAV_RULES.descriptionMin} maxLength={SAV_RULES.descriptionMax}
            placeholder={tt(
              "Ce que vous observez, le code d'erreur affiché et le moment où le problème apparaît",
              'What you observe, any error code displayed and when the problem occurs'
            )}
            className={inputClass}
          />
        </div>

        <div>
          <span className={labelClass}>{tt('Photo, courte vidéo ou PDF', 'Photo, short video or PDF')}</span>
          <label
            className={`flex cursor-pointer items-center gap-3 rounded-xl border border-dashed border-slate-300 bg-slate-50 p-4 transition-colors focus-within:border-[#007DA5] focus-within:ring-2 focus-within:ring-[#007DA5]/20 hover:border-[#007DA5]/60 hover:bg-[#f0f6fa] ${file ? 'hidden' : ''}`}
          >
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 bg-white text-[#007DA5]">
              <Upload className="h-4 w-4" aria-hidden="true" />
            </span>
            <span>
              <span className="block text-sm font-semibold text-[#102B3B]">{tt('Ajouter un fichier', 'Add a file')}</span>
              <span className="block text-xs text-slate-600">
                {tt(
                  `JPG, PNG, HEIC, MP4, MOV ou PDF, ${SAV_RULES.attachmentMaxMb} Mo maximum`,
                  `JPG, PNG, HEIC, MP4, MOV or PDF, ${SAV_RULES.attachmentMaxMb} MB maximum`
                )}
              </span>
            </span>
            <input
              ref={fileInput} name="attachment" type="file" accept={SAV_ATTACHMENT_ACCEPT}
              onChange={(e) => handleFile(e.target.files?.[0])} className="sr-only"
            />
          </label>
          {file && (
            <div className="flex items-center justify-between gap-3 rounded-xl border border-slate-200 bg-[#f4f8fa] p-3">
              <div className="flex min-w-0 items-center gap-3">
                <Paperclip className="h-5 w-5 shrink-0 text-[#007DA5]" aria-hidden="true" />
                <div className="min-w-0">
                  <div className="truncate text-sm font-bold text-[#102B3B]">{file.name}</div>
                  <div className="text-xs tabular-nums text-slate-600">
                    {(file.size / 1024 / 1024).toLocaleString(isEn ? 'en' : 'fr', { maximumFractionDigits: 1, minimumFractionDigits: 1 })}{' '}
                    {tt('Mo', 'MB')}
                  </div>
                </div>
              </div>
              <button
                type="button" onClick={clearFile}
                className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-lg px-3 text-sm font-semibold text-rose-700 hover:bg-rose-50"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                {tt('Retirer', 'Remove')}
              </button>
            </div>
          )}
          {fileError && <p role="alert" className="mt-1.5 text-sm font-medium text-rose-700">{fileError}</p>}
        </div>

        <div className="space-y-2">
          <div className="flex items-start gap-2.5">
            <input
              type="checkbox" id="sav-consent" name="consent" value="true" required
              className="mt-0.5 h-4 w-4 shrink-0 accent-[#007DA5]"
            />
            <label htmlFor="sav-consent" className="cursor-pointer text-[13px] font-medium leading-relaxed text-slate-700">
              {tt(
                "J'accepte que Medical Concept utilise mes données pour répondre à ma demande.",
                'I agree that Medical Concept may use my details to respond to my request.'
              )}
            </label>
          </div>
          <p className="pl-6.5 text-xs leading-relaxed text-slate-600">
            {tt(
              'Ne nous envoyez pas de données de santé ni de photos de patients.',
              'Do not send us patient health data or photos of patients.'
            )}{' '}
            <Link href="/privacy" className="font-medium text-[#007DA5] hover:underline">
              {tt('Politique de confidentialité', 'Privacy policy')}
            </Link>
          </p>
        </div>

        {error && (
          <div role="alert" className="space-y-3 rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-800">
            <p className="flex items-start gap-2 font-semibold">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              {error}
            </p>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 font-bold">
              <a
                href={`https://wa.me/${whatsappDigits}`} target="_blank" rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-md bg-[#25D366] px-3 py-2 text-white hover:bg-[#1eb856]"
              >
                <MessageCircle className="h-4 w-4" aria-hidden="true" />
                {whatsappDisplay}
              </a>
              <a href={`mailto:${savEmail}`} className="text-[#007DA5] hover:underline">{savEmail}</a>
            </div>
          </div>
        )}

        <button
          type="submit" disabled={isSubmitting}
          className="min-h-[48px] w-full rounded-lg bg-[#007DA5] px-6 py-3 text-base font-bold text-white shadow-xs transition-colors hover:bg-[#00688a] disabled:opacity-60"
        >
          {isSubmitting ? tt('Envoi en cours...', 'Sending...') : tt('Envoyer la demande', 'Send request')}
        </button>
      </form>
    </div>
  );
}
