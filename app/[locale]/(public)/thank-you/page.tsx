import type { Metadata } from 'next';
import { Check } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { SocialIcon } from '@/components/common/social-icons';
import { CmsExtraBlocks } from '@/components/entity/cms-page';
import { SavSummary } from '@/components/thank-you-sav-summary';
import { getContact, getPageBySystemKey } from '@/lib/queries';
import { pick } from '@/lib/i18n/pick';
import type { AppLocale } from '@/i18n/routing';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return { title: locale === 'en' ? 'Thank you' : 'Merci' };
}

export default async function ThankYouPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { locale } = await params;
  const sp = await searchParams;
  const loc = locale as AppLocale;
  const isEn = loc === 'en';
  const isSav = sp.type === 'sav';
  const tt = (fr: string, en: string) => (isEn ? en : fr);

  const [cmsPage, contact] = await Promise.all([getPageBySystemKey('thank-you'), getContact()]);

  const whatsappNumber = String(contact?.whatsapp || '21658866619').replace(/\D/g, '') || '21658866619';
  const whatsappText = isSav
    ? tt(
        `Bonjour Medical Concept SAV, je viens d'ouvrir le ticket.`,
        `Hello Medical Concept Support, I just opened a ticket.`
      )
    : tt(
        'Bonjour Medical Concept, je viens de soumettre une demande sur votre site.',
        'Hello Medical Concept, I just submitted an inquiry on your website.'
      );

  const instagramUrl =
    ((contact?.socialAccounts ?? []) as { id?: string; url?: string; active?: boolean }[])
      .find((a) => a.id === 'instagram' && a.active !== false)?.url ||
    'https://www.instagram.com/medicalconcept.tn/';

  const defaultTitle =
    pick(cmsPage?.titleFr, cmsPage?.titleEn, loc)?.trim() ||
    tt('Merci, votre demande est bien envoyée', 'Thank you, your request has been sent');
  const defaultSubtitle =
    pick(cmsPage?.subtitleFr, cmsPage?.subtitleEn, loc)?.trim() ||
    tt(
      'Notre équipe vous rappelle rapidement. Pour aller plus vite, écrivez-nous directement sur WhatsApp.',
      'Our team will call you back shortly. For a faster response, message us directly on WhatsApp.'
    );

  return (
    <div className="bg-white min-h-screen">
      <section className="bg-[#f4f8fa] py-14 sm:py-20 border-b border-slate-200/60 text-center">
        <div className="max-w-4xl mx-auto px-4 md:px-8 space-y-6">
          <div className="w-14 h-14 rounded-full bg-[#007DA5] text-white flex items-center justify-center mx-auto shadow-sm">
            <Check className="w-7 h-7 text-white stroke-[2.5]" />
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-[40px] font-extrabold text-[#102B3B] tracking-tight leading-tight max-w-2xl mx-auto">
            {isSav
              ? tt(
                  'Merci, votre ticket de support technique SAV est enregistré',
                  'Thank you, your SAV technical support ticket has been recorded'
                )
              : defaultTitle}
          </h1>
          <p className="text-xs sm:text-sm text-slate-600 max-w-2xl mx-auto leading-relaxed">
            {isSav
              ? tt(
                  'Notre équipe technique analyse votre signalement et vous recontacte rapidement. En cas d’urgence immédiate, écrivez-nous sur WhatsApp.',
                  'Our technical team is reviewing your report and will contact you shortly. For urgent cases, message us directly on WhatsApp.'
                )
              : defaultSubtitle}
          </p>

          {isSav && <SavSummary isEn={isEn} />}

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <a
              href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappText)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto px-6 py-3 rounded-lg bg-[#007DA5] hover:bg-[#00688a] text-white font-bold text-xs sm:text-sm transition-colors shadow-xs inline-flex items-center justify-center"
            >
              {tt('Écrire sur WhatsApp', 'Message us on WhatsApp')}
            </a>
            <Link
              href={isSav ? '/warranty' : '/'}
              className="w-full sm:w-auto px-6 py-3 rounded-lg border border-[#007DA5] text-[#007DA5] hover:bg-sky-50 font-bold text-xs sm:text-sm transition-colors inline-flex items-center justify-center"
            >
              {isSav
                ? tt('Retour à la page SAV et garantie', 'Back to After-sales & warranty')
                : tt("Retour à l'accueil", 'Back to home')}
            </Link>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 md:px-8 py-12 md:py-16 space-y-12">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#102B3B] tracking-tight mb-8">
            {tt('En attendant notre appel', 'While waiting for our call')}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-[#f4f8fa] p-6 rounded-2xl border-t-4 border-t-[#007DA5] space-y-4 flex flex-col justify-between shadow-xs">
              <h3 className="text-base font-bold text-[#102B3B]">{tt('Nos références', 'Our references')}</h3>
              <div>
                <Link
                  href="/"
                  className="text-xs font-semibold text-[#007DA5] hover:underline inline-flex items-center gap-1 transition-colors"
                >
                  <span>{tt('Ce que disent nos clients', 'What our clients say')}</span>
                  <span>→</span>
                </Link>
              </div>
            </div>
            <div className="bg-[#f4f8fa] p-6 rounded-2xl border-t-4 border-t-[#007DA5] space-y-4 flex flex-col justify-between shadow-xs">
              <h3 className="text-base font-bold text-[#102B3B]">{tt('Nos événements', 'Our events')}</h3>
              <div>
                <Link
                  href="/events"
                  className="text-xs font-semibold text-[#007DA5] hover:underline inline-flex items-center gap-1 transition-colors"
                >
                  <span>{tt('Où nous rencontrer', 'Where to meet us')}</span>
                  <span>→</span>
                </Link>
              </div>
            </div>
            <div className="bg-[#f4f8fa] p-6 rounded-2xl border-t-4 border-t-[#007DA5] space-y-4 flex flex-col justify-between shadow-xs">
              <h3 className="text-base font-bold text-[#102B3B] flex items-center gap-2">
                <SocialIcon id="instagram" />
                <span>Instagram</span>
              </h3>
              <div>
                <a
                  href={instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-semibold text-[#007DA5] hover:underline inline-flex items-center gap-1 transition-colors"
                >
                  <span>{tt('Nos vidéos et nos clients', 'Our videos and clients')}</span>
                  <span>→</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        {cmsPage?.blocks && <CmsExtraBlocks blocks={cmsPage.blocks} locale={loc} />}
      </section>
    </div>
  );
}
