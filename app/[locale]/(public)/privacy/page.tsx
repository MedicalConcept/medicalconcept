import { getT } from '@/i18n/server';
import type { Metadata } from 'next';
import { LegalDocument } from '@/components/entity/legal-document';
import { getContact, getPageBySystemKey, getSettings } from '@/lib/queries';
import { pick } from '@/lib/i18n/pick';
import type { AppLocale } from '@/i18n/routing';

// Placeholder bodies seeded in the CMS; the full text below replaces them.
const SEED_BODIES = [
  '<p>Medical Concept traite vos données professionnelles exclusivement pour répondre à vos demandes commerciales et techniques.</p>',
  '<p>Medical Concept processes your professional data solely to fulfill your commercial and technical requests.</p>',
];

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const loc = locale as AppLocale;
  const t = await getT(loc);
  const page = await getPageBySystemKey('privacy');
  return {
    title: pick(page?.titleFr, page?.titleEn, loc) || (t('privacy.privacy')),
    description: pick(page?.subtitleFr, page?.subtitleEn, loc) || undefined,
  };
}

export default async function PrivacyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const loc = locale as AppLocale;
  const t = await getT(loc);

  const [cmsPage, settings, contact] = await Promise.all([
    getPageBySystemKey('privacy'),
    getSettings(),
    getContact(),
  ]);

  const email = contact?.email || 'contact@medicalconcept.tn';

  return (
    <LegalDocument
      page={cmsPage}
      locale={loc}
      crumb={t('privacy.privacy')}
      defaultTitle={t('privacy.privacyPolicy')}
      defaultSubtitle={t('privacy.whatDataWeCollectWhy')}
      seedBodies={SEED_BODIES}
    >
      {/* Section 1: Responsable du traitement */}
      <div className="space-y-2">
        <h2 className="text-lg sm:text-xl font-bold text-[#102B3B]">
          {t('privacy.dataController')}
        </h2>
        <p className="text-sm sm:text-[15px] text-slate-700 leading-relaxed">
          {t('privacy.rueTaiebMhiri2050', { legalName: settings?.legalName || 'Medical Concept SARL' })}
          <a href={`mailto:${email}`} className="text-[#007DA5] hover:underline font-medium">
            {email}
          </a>
          .
        </p>
      </div>

      {/* Section 2: Cadre légal */}
      <div className="space-y-2">
        <h2 className="text-lg sm:text-xl font-bold text-[#102B3B]">
          {t('privacy.legalFramework')}
        </h2>
        <p className="text-sm sm:text-[15px] text-slate-700 leading-relaxed">
          {t('privacy.weProcessPersonalDataAccordance')}
        </p>
      </div>

      {/* Section 3: Données collectées */}
      <div className="space-y-2">
        <h2 className="text-lg sm:text-xl font-bold text-[#102B3B]">
          {t('privacy.dataWeCollect')}
        </h2>
        <div className="text-sm sm:text-[15px] text-slate-700 leading-relaxed space-y-2">
          <p>
            {t('privacy.viaFormsFullNamePhone')}
          </p>
          <p className="font-medium text-[#102B3B]">
            {t('privacy.pleaseDoNotSendUs')}
          </p>
        </div>
      </div>

      {/* Section 4: Pourquoi nous les utilisons */}
      <div className="space-y-2">
        <h2 className="text-lg sm:text-xl font-bold text-[#102B3B]">
          {t('privacy.whyWeUseData')}
        </h2>
        <ul className="list-disc pl-5 text-sm sm:text-[15px] text-slate-700 leading-relaxed space-y-1.5">
          <li>
            {t('privacy.callYouBackRespondDemonstration')}
          </li>
          <li>
            {t('privacy.manageCommercialFollowUpAfter')}
          </li>
        </ul>
      </div>

      {/* Section 5: Qui y a accès */}
      <div className="space-y-2">
        <h2 className="text-lg sm:text-xl font-bold text-[#102B3B]">
          {t('privacy.whoHasAccess')}
        </h2>
        <p className="text-sm sm:text-[15px] text-slate-700 leading-relaxed">
          {t('privacy.medicalConceptTeamHostingProvider')}
        </p>
      </div>

      {/* Section 6: Durée de conservation */}
      <div className="space-y-2">
        <h2 className="text-lg sm:text-xl font-bold text-[#102B3B]">
          {t('privacy.dataRetention')}
        </h2>
        <p className="text-sm sm:text-[15px] text-slate-700 leading-relaxed">
          {t('privacy.contactInquiriesRetained3Years')}
        </p>
      </div>

      {/* Section 7: Cookies */}
      <div className="space-y-2">
        <h2 className="text-lg sm:text-xl font-bold text-[#102B3B]">
          {t('privacy.cookies')}
        </h2>
        <p className="text-sm sm:text-[15px] text-slate-700 leading-relaxed">
          {t('privacy.thisWebsiteUsesNoAdvertising')}
        </p>
      </div>

      {/* Section 8: Sécurité */}
      <div className="space-y-2">
        <h2 className="text-lg sm:text-xl font-bold text-[#102B3B]">
          {t('privacy.security')}
        </h2>
        <p className="text-sm sm:text-[15px] text-slate-700 leading-relaxed">
          {t('privacy.thisWebsiteUsesEncryptedConnection')}
        </p>
      </div>

      {/* Section 9: Vos droits */}
      <div className="space-y-2">
        <h2 className="text-lg sm:text-xl font-bold text-[#102B3B]">
          {t('privacy.rights')}
        </h2>
        <p className="text-sm sm:text-[15px] text-slate-700 leading-relaxed">
          {t('privacy.youMayRequestAccessRectification')}
          <a href={`mailto:${email}`} className="text-[#007DA5] hover:underline font-medium">
            {email}
          </a>
          {t('privacy.weRespondWithin30Days')}
        </p>
      </div>
    </LegalDocument>
  );
}
