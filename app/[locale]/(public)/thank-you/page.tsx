import { getT } from '@/i18n/server';
import type { Metadata } from 'next';
import { Suspense } from 'react';
import { ArrowRight, Check, Clock } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { CmsExtraBlocks } from '@/components/entity/cms-page';
import { WhatsAppLink } from '@/components/common/whatsapp-link';
import { SavSummary } from '@/components/thank-you-sav-summary';
import { getContact, getPageBySystemKey, getSettings } from '@/lib/queries';
import { BUTTON_SECONDARY } from '@/lib/button-styles';
import { pick } from '@/lib/i18n/pick';
import type { AppLocale } from '@/i18n/routing';

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getT(locale);
  return {
    title: t('thankYou.thankYou'),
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
  const isSav = sp.type === 'sav';
  const t = await getT(loc);

  const [cmsPage, contact, settings] = await Promise.all([
    getPageBySystemKey('thank-you'),
    getContact(),
    getSettings(),
  ]);
  const responseTime = settings?.guaranteeResponseTime || '24-48h';

  const whatsappNumber = String(contact?.whatsapp || '21658866619').replace(/\D/g, '') || '21658866619';
  const whatsappText = isSav
    ? t('thankYou.whatsappMessage')
    : t('thankYou.whatsappMessage2');

  const nextLinks = [
    {
      href: '/testimonials',
      title: t('thankYou.clientTestimonials'),
      text: t('thankYou.clinicsHospitalsSportsClubsShare'),
      cta: t('thankYou.readTestimonials'),
    },
    {
      href: '/solutions',
      title: t('common.solutionsProfession'),
      text: t('thankYou.discoverEquipmentSuitedPractice'),
      cta: t('common.viewSolutions'),
    },
    {
      href: '/events',
      title: t('thankYou.events'),
      text: t('thankYou.trainingsCongressesDemonstrationsComeMeet'),
      cta: t('thankYou.viewEvents'),
    },
  ] as const;

  const defaultTitle =
    pick(cmsPage?.titleFr, cmsPage?.titleEn, loc)?.trim() ||
    t('thankYou.thankYouRequestHasBeen');
  const defaultSubtitle =
    pick(cmsPage?.subtitleFr, cmsPage?.subtitleEn, loc)?.trim() ||
    t('thankYou.teamWillCallYouBack');

  return (
    <div className="bg-white min-h-screen">
      <section className="bg-[#f4f8fa] py-14 sm:py-20 border-b border-slate-200/60 text-center">
        <div className="max-w-4xl mx-auto px-4 md:px-8 space-y-6">
          <div className="w-14 h-14 rounded-full bg-[#007DA5] text-white flex items-center justify-center mx-auto shadow-sm">
            <Check className="w-7 h-7 text-white stroke-[2.5]" />
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-[40px] font-extrabold text-[#102B3B] tracking-tight leading-tight max-w-2xl mx-auto">
            {isSav
              ? t('thankYou.thankYouSavTechnicalSupport')
              : defaultTitle}
          </h1>
          <p className="text-[15px] sm:text-base text-slate-600 max-w-2xl mx-auto leading-relaxed">
            {isSav
              ? t('thankYou.technicalTeamReviewingReportWill')
              : defaultSubtitle}
          </p>

          <p className="inline-flex items-center gap-2 text-[15px] sm:text-base font-semibold text-[#102B3B]">
            <Clock className="h-5 w-5 shrink-0 text-[#007DA5]" aria-hidden="true" />
            {t('thankYou.teamRepliesWithin', { responseTime })}
          </p>

          {isSav && (
            <div>
              <SavSummary />
            </div>
          )}

          <div className="flex flex-col justify-center gap-3 pt-2 sm:flex-row">
            <WhatsAppLink number={whatsappNumber} text={whatsappText} label={t('thankYou.messageUsWhatsapp')} />
            <Link
              href={isSav ? '/warranty' : '/'}
              className={BUTTON_SECONDARY}
            >
              {isSav
                ? t('thankYou.backAfterSalesWarranty')
                : t('thankYou.backHome')}
            </Link>
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 md:px-8 py-12 md:py-16 space-y-12">
        <div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#102B3B] tracking-tight mb-8">
            {t('thankYou.whileYouWaitReply')}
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
