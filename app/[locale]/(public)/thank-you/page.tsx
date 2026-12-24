import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ArrowRight, Check, Clock } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { CmsExtraBlocks } from '@/components/entity/cms-page';
import { SavSummary } from '@/components/thank-you-sav-summary';
import { getContact, getPageBySystemKey, getSettings } from '@/lib/queries';
import { pick } from '@/lib/i18n/pick';
import type { AppLocale } from '@/i18n/routing';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  return {
    title: locale === 'en' ? 'Thank you' : 'Merci',
    // Confirmation page: only meaningful after submitting a form.
    robots: { index: false, follow: true },
  };
}

interface Props {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default function ThankYouPage(props: Props) {
  // The message depends on ?type=sav, which is only known at request time.
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#f4f8fa]" />}>
      <ThankYouContent {...props} />
    </Suspense>
  );
}

async function ThankYouContent({ params, searchParams }: Props) {
  const { locale } = await params;
  const sp = await searchParams;
  const loc = locale as AppLocale;
  const isEn = loc === 'en';
  const isSav = sp.type === 'sav';
  const tt = (fr: string, en: string) => (isEn ? en : fr);

  const [cmsPage, contact, settings] = await Promise.all([
    getPageBySystemKey('thank-you'),
    getContact(),
    getSettings(),
  ]);
  const responseTime = settings?.guaranteeResponseTime || '24-48h';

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

  const nextLinks = [
    {
      href: '/testimonials',
      title: tt('Nos témoignages', 'Client testimonials'),
      text: tt(
        'Cliniques, hôpitaux et clubs sportifs racontent leur expérience.',
        'Clinics, hospitals and sports clubs share their experience.'
      ),
      cta: tt('Lire les témoignages', 'Read testimonials'),
    },
    {
      href: '/solutions',
      title: tt('Solutions par métier', 'Solutions by profession'),
      text: tt(
        'Découvrez les équipements adaptés à votre pratique.',
        'Discover the equipment suited to your practice.'
      ),
      cta: tt('Voir les solutions', 'View solutions'),
    },
    {
      href: '/events',
      title: tt('Nos événements', 'Our events'),
      text: tt(
        'Formations, congrès et démonstrations : venez nous rencontrer.',
        'Trainings, congresses and demonstrations: come and meet us.'
      ),
      cta: tt('Voir les événements', 'View events'),
    },
  ] as const;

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
          <p className="text-[15px] sm:text-base text-slate-600 max-w-2xl mx-auto leading-relaxed">
            {isSav
              ? tt(
                  'Notre équipe technique analyse votre signalement et vous recontacte rapidement. En cas d’urgence immédiate, écrivez-nous sur WhatsApp.',
                  'Our technical team is reviewing your report and will contact you shortly. For urgent cases, message us directly on WhatsApp.'
                )
              : defaultSubtitle}
          </p>

          <p className="inline-flex items-center gap-2 text-[15px] sm:text-base font-semibold text-[#102B3B]">
            <Clock className="h-5 w-5 shrink-0 text-[#007DA5]" aria-hidden="true" />
            {tt(`Réponse de notre équipe sous ${responseTime}`, `Our team replies within ${responseTime}`)}
          </p>

          {isSav && (
            <div>
              <SavSummary isEn={isEn} />
            </div>
          )}

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <a
              href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappText)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto px-6 py-3 rounded-lg min-h-[44px] bg-[#25D366] hover:bg-[#1eb856] text-white font-bold text-sm transition-colors shadow-xs inline-flex items-center justify-center"
            >
              {tt('Écrire sur WhatsApp', 'Message us on WhatsApp')}
            </a>
            <Link
              href={isSav ? '/warranty' : '/'}
              className="w-full sm:w-auto px-6 py-3 rounded-lg border border-[#007DA5] min-h-[44px] text-[#007DA5] hover:bg-sky-50 font-bold text-sm transition-colors inline-flex items-center justify-center"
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
            {tt('En attendant notre réponse', 'While you wait for our reply')}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {nextLinks.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="group flex flex-col rounded-2xl border-t-4 border-t-[#007DA5] bg-[#f4f8fa] p-6 shadow-xs transition-shadow hover:shadow-md"
              >
                <h3 className="text-base font-bold text-[#102B3B]">{item.title}</h3>
                <p className="mt-2 mb-4 text-sm leading-relaxed text-slate-600">{item.text}</p>
                <span className="mt-auto inline-flex items-center gap-1.5 text-sm font-semibold text-[#007DA5] group-hover:underline">
                  {item.cta}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        </div>

        {cmsPage?.blocks && <CmsExtraBlocks blocks={cmsPage.blocks} locale={loc} />}
      </section>
    </div>
  );
}
