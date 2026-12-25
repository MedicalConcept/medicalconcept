import { getT } from '@/i18n/server';
import type { Metadata } from 'next';
import sanitizeHtml from 'sanitize-html';
import { ChevronDown, Mail, MessageCircle, Phone } from 'lucide-react';
import { CtaBanner } from '@/components/common/cta-banner';
import { WhatsAppLink } from '@/components/common/whatsapp-link';
import { PageHero } from '@/components/common/page-hero';
import { CmsExtraBlocks } from '@/components/entity/cms-page';
import { SavSupportForm } from '@/components/sav-support-form';
import { getAllProducts, getBrands, getContact, getPageBySystemKey, getSettings, getSupportFaqs } from '@/lib/queries';
import { BUTTON_PRIMARY, HERO_ACTIONS } from '@/lib/button-styles';
import { pick } from '@/lib/i18n/pick';
import type { AppLocale } from '@/i18n/routing';

const FORM_ANCHOR = '#formulaire-sav';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const loc = locale as AppLocale;
  const t = await getT(loc);
  const page = await getPageBySystemKey('warranty');
  return {
    title: pick(page?.titleFr, page?.titleEn, loc) || (t('warranty.afterSalesWarranty')),
    description: pick(page?.subtitleFr, page?.subtitleEn, loc) || undefined,
  };
}

export default async function WarrantyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const loc = locale as AppLocale;
  const isEn = loc === 'en';
  const t = await getT(loc);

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
  const whatsappText = t('warranty.whatsappMessage');
  const whatsappHref = `https://wa.me/${whatsappDigits}?text=${encodeURIComponent(whatsappText)}`;
  const formLabel = pick(cmsPage?.heroPrimaryCtaLabelFr, cmsPage?.heroPrimaryCtaLabelEn, loc) ||
    t('warranty.requestSupport');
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
      title: t('common.twoYearWarranty'),
      text: t('warranty.allEquipmentPartsLaborUnder'),
    },
    {
      title: t('warranty.siteWithin', { responseTime }),
      text: t('warranty.sameDayMostCasesAnywhere'),
    },
    {
      title: t('warranty.genuineSpareParts'),
      text: t('warranty.asExclusiveDistributorWeOrder'),
    },
    {
      title: t('common.trainingIncluded'),
      text: t('warranty.installationThenRequestWhenSomeone'),
    },
  ];

  const steps = [
    {
      title: t('warranty.sendRequest'),
      text: t('warranty.useFormBelowWhatsappPhone'),
    },
    {
      title: t('warranty.diagnosis'),
      text: t('warranty.technicianCallsYouBackPhoto'),
    },
    {
      title: t('warranty.siteService'),
      text: t('warranty.siteSameDayMostCases', { responseTime }),
    },
    {
      title: t('warranty.backService'),
      text: t('warranty.deviceCheckedTestedYouQuick'),
    },
  ];

  const checklist = [
    t('warranty.exactModelSerialNumberLabel'),
    t('warranty.errorMessageWhenItAppears'),
    t('warranty.photoShortVideoProblem'),
  ];

  const h2 = 'text-2xl font-extrabold tracking-tight text-[#102B3B] sm:text-3xl';

  return (
    <div className="min-h-screen bg-white">
      <PageHero
        badge={pick(cmsPage?.heroBadgeFr, cmsPage?.heroBadgeEn, loc)}
        title={pick(cmsPage?.titleFr, cmsPage?.titleEn, loc) || t('warranty.afterSalesServiceWarranty')}
        subtitle={
          pick(cmsPage?.subtitleFr, cmsPage?.subtitleEn, loc) ||
          t('warranty.technicianSiteSameDayMost', { responseTime })
        }
        crumbs={[{ label: t('common.home'), href: '/' }, { label: t('warranty.afterSalesWarranty') }]}
      >
        <div className={HERO_ACTIONS}>
          <a
            href={FORM_ANCHOR}
            className={BUTTON_PRIMARY}
          >
            {formLabel}
          </a>
          <WhatsAppLink number={whatsappDigits} text={whatsappText} label={`WhatsApp ${whatsappDisplay}`} />
        </div>
      </PageHero>

      {bodyHtml && (
        <section className="mx-auto max-w-7xl px-4 pt-12 md:px-8">
          <div className="prose prose-slate max-w-none" dangerouslySetInnerHTML={{ __html: sanitizeHtml(bodyHtml) }} />
        </section>
      )}

      <section className="mx-auto max-w-7xl px-4 py-12 md:px-8 md:py-16">
        <h2 className={h2}>{t('warranty.commitments')}</h2>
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
        <h2 className={h2}>{t('warranty.howServiceVisitWorks')}</h2>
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
            <h2 className={h2}>{t('warranty.whatHaveReady')}</h2>
            <ul className="list-disc space-y-2.5 pl-5 text-[15px] leading-relaxed text-slate-700 marker:text-[#007DA5]">
              {checklist.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <h3 className="text-base font-bold text-[#102B3B]">{t('warranty.reachSupportDirectly')}</h3>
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
              {t('warranty.preventiveMaintenancePostWarrantyService')}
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
          <h2 className={h2}>{t('warranty.frequentlyAskedQuestions')}</h2>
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
        title={t('warranty.deviceOutOrder')}
        text={t('warranty.fillFormMessageUsDirectly')}
        primary={{ href: FORM_ANCHOR, label: formLabel }}
        whatsapp={whatsappDigits}
        whatsappDisplay={whatsappDisplay}
        whatsappText={whatsappText}
      />
    </div>
  );
}
