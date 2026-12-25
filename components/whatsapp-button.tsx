import { WhatsAppIcon } from '@/components/common/whatsapp-link';
import { getContact } from '@/lib/queries';
import type { AppLocale } from '@/i18n/routing';

/** Floating WhatsApp shortcut shown on every public page. */
export async function WhatsAppButton({ locale }: { locale: AppLocale }) {
  const contact = await getContact();
  const digits = String(contact?.whatsapp || '').replace(/\D/g, '');
  if (!digits) return null;
  const isEn = locale === 'en';
  const text = isEn
    ? 'Hello Medical Concept, I would like more information.'
    : 'Bonjour Medical Concept, je souhaite des informations.';
  return (
    <a
      href={`https://wa.me/${digits}?text=${encodeURIComponent(text)}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={isEn ? 'Message us on WhatsApp' : 'Écrivez-nous sur WhatsApp'}
      className="fixed bottom-5 right-5 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg transition-colors hover:bg-[#1eb856] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#007DA5]"
    >
      <WhatsAppIcon className="h-7 w-7" />
      <span aria-hidden="true" className="absolute right-0 top-0 h-3.5 w-3.5 rounded-full border-2 border-white bg-[#00c2a0]" />
    </a>
  );
}
