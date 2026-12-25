import { getT } from '@/i18n/server';
import type { Metadata } from 'next';
import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { LegalDocument } from '@/components/entity/legal-document';
import { getContact, getPageBySystemKey, getSettings } from '@/lib/queries';
import { pick } from '@/lib/i18n/pick';
import type { AppLocale } from '@/i18n/routing';

// Placeholder bodies seeded in the CMS; the full text below replaces them.
const SEED_BODIES = [
  '<p>Site édité par Medical Concept SARL, distributeur officiel exclusif de dispositifs médicaux en Tunisie.</p>',
  '<p>Website published by Medical Concept SARL, official exclusive distributor of medical devices in Tunisia.</p>',
];

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const loc = locale as AppLocale;
  const t = await getT(loc);
  const page = await getPageBySystemKey('legal');
  return {
    title: pick(page?.titleFr, page?.titleEn, loc) || (t('legal.legalNotice')),
    description: pick(page?.subtitleFr, page?.subtitleEn, loc) || undefined,
  };
}

export default async function LegalPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const loc = locale as AppLocale;
  const t = await getT(loc);

  const [cmsPage, settings, contact] = await Promise.all([
    getPageBySystemKey('legal'),
    getSettings(),
    getContact(),
  ]);

  const phone = String(contact?.phone || '+21631533605');
  const phoneDisplay = contact?.phoneFormatted || '+216 31 533 605';
  const whatsappNumber = String(contact?.whatsapp || '21658866619').replace(/\D/g, '') || '21658866619';
  const whatsappDisplay = contact?.whatsappDisplay || '+216 58 866 619';
  const email = contact?.email || 'contact@medicalconcept.tn';
  const showroomAddress =
    pick(contact?.addressFr, contact?.addressEn, loc) ||
    t('legal.avFattoumaBourguibaComplexeGolf');

  return (
    <LegalDocument
      page={cmsPage}
      locale={loc}
      crumb={t('legal.legalNotice')}
      defaultTitle={t('legal.legalNotice')}
      defaultSubtitle={t('legal.informationAboutPublisherHostingProvider')}
      seedBodies={SEED_BODIES}
    >
      {/* Section 1: Éditeur du site */}
      <div className="space-y-2.5">
        <h2 className="text-lg sm:text-xl font-bold text-[#102B3B]">
          {t('legal.sitePublisher')}
        </h2>
        <div className="text-sm sm:text-[15px] text-slate-700 leading-relaxed space-y-1.5">
          <p>
            {t('legal.limitedLiabilityCompanySarlShare', { legalName: settings?.legalName || 'Medical Concept' })}
          </p>
          <p>
            {t('legal.uniqueTaxBusinessIdRne')}
          </p>
          <p className="flex items-start gap-2 pt-0.5">
            <MapPin className="w-4 h-4 text-[#007DA5] shrink-0 mt-1" />
            <span>
              <strong>{t('legal.registeredOffice')}</strong>{' '}
              {t('legal.rueTaiebMhiri2050')}
            </span>
          </p>
          <p className="flex items-start gap-2">
            <MapPin className="w-4 h-4 text-[#007DA5] shrink-0 mt-1" />
            <span>
              <strong>{t('legal.showroomOffices')}</strong>{' '}
              {showroomAddress}
            </span>
          </p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-1">
            <a href={`tel:${phone.replace(/\s+/g, '')}`} className="inline-flex items-center gap-1.5 min-h-[36px] text-[#007DA5] font-medium hover:underline">
              <Phone className="w-4 h-4 text-[#007DA5] shrink-0" />
              <span>{t('legal.phone', { phoneDisplay })}</span>
            </a>
            <a href={`https://wa.me/${whatsappNumber}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 min-h-[36px] text-[#007DA5] font-medium hover:underline">
              <MessageCircle className="w-4 h-4 text-[#25D366] shrink-0" />
              <span>WhatsApp : {whatsappDisplay}</span>
            </a>
            <a href={`mailto:${email}`} className="inline-flex items-center gap-1.5 min-h-[36px] text-[#007DA5] font-medium hover:underline break-all">
              <Mail className="w-4 h-4 text-[#007DA5] shrink-0" />
              <span>{t('legal.email', { email })}</span>
            </a>
          </div>
        </div>
      </div>

      {/* Section 2: Directeur de la publication */}
      <div className="space-y-2">
        <h2 className="text-lg sm:text-xl font-bold text-[#102B3B]">
          {t('legal.publicationDirector')}
        </h2>
        <p className="text-sm sm:text-[15px] text-slate-700 leading-relaxed">
          {t('legal.maherBenSlamaManagingDirector')}
        </p>
      </div>

      {/* Section 3: Hébergeur */}
      <div className="space-y-2">
        <h2 className="text-lg sm:text-xl font-bold text-[#102B3B]">
          {t('legal.hostingProvider')}
        </h2>
        <div className="text-sm sm:text-[15px] text-slate-700 leading-relaxed space-y-1">
          <p>
            {t('legal.ovhSasSimplifiedJointStock')}
          </p>
          <p>RCS Lille Métropole 424 761 419 00045.</p>
          <p>
            {t('legal.headquarters2RueKellermann59100')}
          </p>
          <p>
            {t('legal.website')}
            <a
              href="https://www.ovhcloud.com"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#007DA5] hover:underline font-medium"
            >
              www.ovhcloud.com
            </a>
          </p>
        </div>
      </div>

      {/* Section 4: Activité */}
      <div className="space-y-2">
        <h2 className="text-lg sm:text-xl font-bold text-[#102B3B]">
          {t('legal.businessActivity')}
        </h2>
        <p className="text-sm sm:text-[15px] text-slate-700 leading-relaxed">
          {t('legal.medicalConceptDistributesEquipmentProfessionals')}
        </p>
      </div>

      {/* Section 5: Propriété intellectuelle */}
      <div className="space-y-2">
        <h2 className="text-lg sm:text-xl font-bold text-[#102B3B]">
          {t('legal.intellectualProperty')}
        </h2>
        <p className="text-sm sm:text-[15px] text-slate-700 leading-relaxed">
          {t('legal.allTextsPhotosVideosThis')}
        </p>
      </div>

      {/* Section 6: Témoignages */}
      <div className="space-y-2">
        <h2 className="text-lg sm:text-xl font-bold text-[#102B3B]">
          {t('common.testimonials')}
        </h2>
        <p className="text-sm sm:text-[15px] text-slate-700 leading-relaxed">
          {t('legal.allTestimonialsPortraitsPublishedThis')}
        </p>
      </div>

      {/* Section 7: Responsabilité */}
      <div className="space-y-2">
        <h2 className="text-lg sm:text-xl font-bold text-[#102B3B]">
          {t('legal.liability')}
        </h2>
        <p className="text-sm sm:text-[15px] text-slate-700 leading-relaxed">
          {t('legal.despiteCareTakenMaintainingThis')}
        </p>
      </div>

      {/* Section 8: Droit applicable */}
      <div className="space-y-2">
        <h2 className="text-lg sm:text-xl font-bold text-[#102B3B]">
          {t('legal.governingLaw')}
        </h2>
        <p className="text-sm sm:text-[15px] text-slate-700 leading-relaxed">
          {t('legal.thisWebsiteGovernedTunisianLaw')}
        </p>
      </div>

      {/* Section 9: Données personnelles */}
      <div className="space-y-2">
        <h2 className="text-lg sm:text-xl font-bold text-[#102B3B]">
          {t('legal.personalData')}
        </h2>
        <p className="text-sm sm:text-[15px] text-slate-700 leading-relaxed">
          {t('legal.see')}
          <Link href="/privacy" className="text-[#007DA5] hover:underline font-medium">
            {t('legal.privacyPolicy')}
          </Link>
          .
        </p>
      </div>
    </LegalDocument>
  );
}
