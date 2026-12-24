import type { Metadata } from 'next';
import sanitizeHtml from 'sanitize-html';
import { ChevronDown, Mail, MessageCircle, Phone } from 'lucide-react';
import { CtaBanner } from '@/components/common/cta-banner';
import { PageHero } from '@/components/common/page-hero';
import { CmsExtraBlocks } from '@/components/entity/cms-page';
import { SavSupportForm } from '@/components/sav-support-form';
import { getAllProducts, getBrands, getContact, getPageBySystemKey, getSettings, getSupportFaqs } from '@/lib/queries';
import { pick } from '@/lib/i18n/pick';
import type { AppLocale } from '@/i18n/routing';

const FORM_ANCHOR = '#formulaire-sav';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const loc = locale as AppLocale;
  const page = await getPageBySystemKey('warranty');
  return {
    title: pick(page?.titleFr, page?.titleEn, loc) || (loc === 'en' ? 'After-sales & warranty' : 'SAV et garantie'),
    description: pick(page?.subtitleFr, page?.subtitleEn, loc) || undefined,
  };
}

export default async function WarrantyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const loc = locale as AppLocale;
  const isEn = loc === 'en';
  const tt = (fr: string, en: string) => (isEn ? en : fr);

  const [cmsPage, contact, settings, brands, products, faqs] = await Promise.all([
    getPageBySystemKey('warranty'),
    getContact(),
    getSettings(),
    getBrands(),
    getAllProducts(),
    getSupportFaqs(),
  ]);

  const responseTime = settings?.guaranteeResponseTime || '24-48h';
  const whatsappDigits = String(contact?.whatsapp || '').replace(/\D/g, '') || '21658866619';
  const whatsappDisplay = contact?.whatsappDisplay || '+216 58 866 619';
  const phone = String(contact?.phone || '+21631533605').replace(/\s+/g, '');
  const phoneDisplay = contact?.phoneFormatted || '+216 31 533 605';
  const savEmail = contact?.savEmail || contact?.email || 'sav@medicalconcept.tn';
  const whatsappText = tt(
    "Bonjour Medical Concept, j'ai besoin d'une intervention SAV sur un appareil.",
    'Hello Medical Concept, I need technical support for a device.'
  );
  const whatsappHref = `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(whatsappText)}`;
  const formLabel = pick(cmsPage?.heroPrimaryCtaLabelFr, cmsPage?.heroPrimaryCtaLabelEn, loc) ||
    tt('Demander une intervention', 'Request support');
  const bodyHtml = pick(cmsPage?.bodyHtmlFr, cmsPage?.bodyHtmlEn, loc)?.trim();

  const productGroups = brands
    .map((brand) => ({
      brand: brand.name,
      products: [
        ...new Set(products.filter((p) => p.brandId === brand.id).map((p) => pick(p.nameFr, p.nameEn, loc))),
      ].filter(Boolean),
    }))
    .filter((group) => group.products.length > 0);

  const commitments = [
    {
      title: tt('Garantie 2 ans', '2-year warranty'),
      text: tt(
        "Sur tous nos équipements, pièces et main-d'œuvre selon les conditions du fabricant.",
        'On all our equipment, parts and labor, under the manufacturer’s terms.'
      ),
    },
    {
      title: tt(`Intervention sous ${responseTime}`, `On site within ${responseTime}`),
      text: tt('Le jour même dans la plupart des cas, partout en Tunisie.', 'The same day in most cases, anywhere in Tunisia.'),
    },
    {
      title: tt("Pièces d'origine", 'Genuine spare parts'),
      text: tt(
        'Distributeur exclusif : nous commandons les pièces directement chez le fabricant.',
        'As the exclusive distributor, we order parts directly from the manufacturer.'
      ),
    },
    {
      title: tt('Formation incluse', 'Training included'),
      text: tt(
        "À l'installation, puis à la demande pour une nouvelle personne de votre équipe.",
        'At installation, then on request when someone new joins your team.'
      ),
    },
  ];

  const steps = [
    {
      title: tt('Faites votre demande', 'Send your request'),
      text: tt(
        "Par le formulaire ci-dessous, WhatsApp ou téléphone. Indiquez l'appareil, le numéro de série et l'urgence.",
        'Use the form below, WhatsApp or phone. Tell us the device, serial number and urgency.'
      ),
    },
    {
      title: tt('Diagnostic', 'Diagnosis'),
      text: tt(
        "Notre technicien vous rappelle. Une photo ou une vidéo du problème nous aide à préparer l'intervention.",
        'Our technician calls you back. A photo or video of the problem helps us prepare the visit.'
      ),
    },
    {
      title: tt('Intervention', 'On-site service'),
      text: tt(
        `Sur place le jour même dans la plupart des cas, au plus tard sous ${responseTime}.`,
        `On site the same day in most cases, within ${responseTime} at the latest.`
      ),
    },
    {
      title: tt('Remise en service', 'Back in service'),
      text: tt(
        'Appareil vérifié et testé avec vous. Si besoin, rappel de la prise en main.',
        'The device is checked and tested with you, with a quick refresher if needed.'
      ),
    },
  ];

  const checklist = [
    tt('Le modèle exact et le numéro de série (étiquette au dos ou sous l’appareil)', 'The exact model and serial number (label on the back or underside)'),
    tt("Le message d'erreur et le moment où il apparaît", 'The error message and when it appears'),
    tt('Une photo ou une courte vidéo du problème', 'A photo or short video of the problem'),
  ];

  const h2 = 'text-2xl font-extrabold tracking-tight text-[#102B3B] sm:text-3xl';

  return (
    <div className="min-h-screen bg-white">
      <PageHero
        badge={pick(cmsPage?.heroBadgeFr, cmsPage?.heroBadgeEn, loc)}
        title={pick(cmsPage?.titleFr, cmsPage?.titleEn, loc) || tt('Service après-vente et garantie', 'After-sales service & warranty')}
        subtitle={
          pick(cmsPage?.subtitleFr, cmsPage?.subtitleEn, loc) ||
          tt(
            `Notre technicien intervient le jour même dans la plupart des cas, au plus tard sous ${responseTime}.`,
            `Our technician is on site the same day in most cases, within ${responseTime} at the latest.`
          )
        }
        crumbs={[{ label: tt('Accueil', 'Home'), href: '/' }, { label: tt('SAV et garantie', 'After-sales & warranty') }]}
      >
        <div className="flex flex-col gap-3 pt-1 sm:flex-row">
          <a
            href={FORM_ANCHOR}
            className="inline-flex min-h-[44px] items-center justify-center rounded-lg bg-[#007DA5] px-6 py-3 text-sm font-bold text-white shadow-xs transition-colors hover:bg-[#006589]"
          >
            {formLabel}
          </a>
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[#007DA5] px-6 py-3 text-sm font-bold text-[#007DA5] transition-colors hover:bg-[#007DA5]/5"
          >
            WhatsApp {whatsappDisplay}
          </a>
        </div>
      </PageHero>

      {bodyHtml && (
        <section className="mx-auto max-w-7xl px-4 pt-12 md:px-8">
          <div className="prose prose-slate max-w-none" dangerouslySetInnerHTML={{ __html: sanitizeHtml(bodyHtml) }} />
        </section>
      )}

      <section className="mx-auto max-w-7xl px-4 py-12 md:px-8 md:py-16">
        <h2 className={h2}>{tt('Nos engagements', 'Our commitments')}</h2>
        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {commitments.map((item) => (
            <div key={item.title} className="rounded-2xl border-t-4 border-[#007DA5] bg-[#f4f8fa] p-6 shadow-xs">
              <h3 className="text-base font-bold text-[#102B3B]">{item.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 pb-12 md:px-8 md:pb-16">
        <h2 className={h2}>{tt('Comment se passe une intervention', 'How a service visit works')}</h2>
        <ol className="mt-8 grid gap-x-6 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, i) => (
            <li key={step.title} className="border-t border-slate-200 pt-5">
              <span className="text-3xl font-black text-[#007DA5]">{i + 1}</span>
              <h3 className="mt-2 text-base font-bold text-[#102B3B]">{step.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{step.text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id={FORM_ANCHOR.slice(1)} className="scroll-mt-20 border-t border-slate-200/60 bg-[#f0f6fa] py-12 md:py-16">
        <div className="mx-auto grid max-w-7xl items-start gap-8 px-4 md:px-8 lg:grid-cols-12 lg:gap-12">
          <div className="space-y-6 lg:col-span-5">
            <h2 className={h2}>{tt('À préparer avant votre demande', 'What to have ready')}</h2>
            <ul className="list-disc space-y-2.5 pl-5 text-[15px] leading-relaxed text-slate-700 marker:text-[#007DA5]">
              {checklist.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <h3 className="text-base font-bold text-[#102B3B]">{tt('Joindre directement le support', 'Reach support directly')}</h3>
              <div className="mt-2 text-sm font-semibold text-[#007DA5]">
                <a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="flex min-h-[44px] items-center gap-2.5 hover:underline">
                  <MessageCircle className="h-4 w-4 shrink-0 text-[#25D366]" aria-hidden="true" />
                  WhatsApp {whatsappDisplay}
                </a>
                <a href={`tel:${phone}`} className="flex min-h-[44px] items-center gap-2.5 hover:underline">
                  <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {phoneDisplay}
                </a>
                <a href={`mailto:${savEmail}`} className="flex min-h-[44px] items-center gap-2.5 break-all hover:underline">
                  <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {savEmail}
                </a>
              </div>
            </div>

            <p className="text-sm leading-relaxed text-slate-600">
              {tt(
                "Maintenance préventive et contrat d'entretien après la garantie : disponibles sur demande.",
                'Preventive maintenance and post-warranty service contracts are available on request.'
              )}
            </p>
          </div>

          <div className="lg:col-span-7">
            <SavSupportForm
              isEn={isEn}
              productGroups={productGroups}
              whatsappDigits={whatsappDigits}
              whatsappDisplay={whatsappDisplay}
              savEmail={savEmail}
            />
          </div>
        </div>
      </section>

      {faqs.length > 0 && (
        <section className="mx-auto max-w-3xl px-4 py-12 md:px-8 md:py-16">
          <h2 className={h2}>{tt('Questions fréquentes', 'Frequently asked questions')}</h2>
          <div className="mt-6 divide-y divide-slate-200 border-y border-slate-200">
            {faqs.map((faq) => (
              <details key={faq.id} className="group">
                <summary className="flex min-h-[56px] cursor-pointer list-none items-center justify-between gap-4 py-4 font-bold text-[#102B3B] [&::-webkit-details-marker]:hidden">
                  {pick(faq.questionFr, faq.questionEn, loc)}
                  <ChevronDown className="h-5 w-5 shrink-0 text-[#007DA5] transition-transform group-open:rotate-180" aria-hidden="true" />
                </summary>
                <p className="pb-5 text-[15px] leading-relaxed text-slate-600">{pick(faq.answerFr, faq.answerEn, loc)}</p>
              </details>
            ))}
          </div>
        </section>
      )}

      {cmsPage?.blocks && <CmsExtraBlocks blocks={cmsPage.blocks} locale={loc} />}

      <CtaBanner
        locale={loc}
        title={tt('Un appareil en panne ?', 'Device out of order?')}
        text={tt(
          'Remplissez le formulaire ou écrivez-nous directement sur WhatsApp.',
          'Fill in the form or message us directly on WhatsApp.'
        )}
        primary={{ href: FORM_ANCHOR, label: formLabel }}
        whatsapp={whatsappDigits}
        whatsappDisplay={whatsappDisplay}
        whatsappText={whatsappText}
      />
    </div>
  );
}
