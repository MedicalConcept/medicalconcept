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
  const page = await getPageBySystemKey('privacy');
  return {
    title: pick(page?.titleFr, page?.titleEn, loc) || (loc === 'en' ? 'Privacy' : 'Confidentialité'),
    description: pick(page?.subtitleFr, page?.subtitleEn, loc) || undefined,
  };
}

export default async function PrivacyPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const loc = locale as AppLocale;
  const tt = (fr: string, en: string) => (loc === 'en' ? en : fr);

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
      crumb={tt('Confidentialité', 'Privacy')}
      defaultTitle={tt('Politique de confidentialité', 'Privacy policy')}
      defaultSubtitle={tt(
        'Quelles données nous collectons, pourquoi, et comment exercer vos droits.',
        'What data we collect, why we collect it, and how to exercise your rights.'
      )}
      seedBodies={SEED_BODIES}
    >
      {/* Section 1: Responsable du traitement */}
      <div className="space-y-2">
        <h2 className="text-lg sm:text-xl font-bold text-[#102B3B]">
          {tt('Responsable du traitement', 'Data controller')}
        </h2>
        <p className="text-sm sm:text-[15px] text-slate-700 leading-relaxed">
          {tt(
            `${settings?.legalName || 'Medical Concept SARL'}, 9 rue Taieb Mhiri, 2050 Hammam Lif, Ben Arous, Tunisie. Contact : `,
            `${settings?.legalName || 'Medical Concept SARL'}, 9 rue Taieb Mhiri, 2050 Hammam Lif, Ben Arous, Tunisia. Contact: `
          )}
          <a href={`mailto:${email}`} className="text-[#007DA5] hover:underline font-medium">
            {email}
          </a>
          .
        </p>
      </div>

      {/* Section 2: Cadre légal */}
      <div className="space-y-2">
        <h2 className="text-lg sm:text-xl font-bold text-[#102B3B]">
          {tt('Cadre légal', 'Legal framework')}
        </h2>
        <p className="text-sm sm:text-[15px] text-slate-700 leading-relaxed">
          {tt(
            'Nous traitons vos données conformément à la loi organique n° 2004-63 du 27 juillet 2004 portant sur la protection des données à caractère personnel.',
            'We process your personal data in accordance with Tunisian Organic Law No. 2004-63 of July 27, 2004 on the protection of personal data.'
          )}
        </p>
      </div>

      {/* Section 3: Données collectées */}
      <div className="space-y-2">
        <h2 className="text-lg sm:text-xl font-bold text-[#102B3B]">
          {tt('Données collectées', 'Data we collect')}
        </h2>
        <div className="text-sm sm:text-[15px] text-slate-700 leading-relaxed space-y-2">
          <p>
            {tt(
              'Par nos formulaires : nom et prénom, téléphone, e-mail, métier, ville, appareil concerné et message. Par WhatsApp, si vous nous écrivez par ce canal : votre numéro et vos messages. Par les outils de mesure et de publicité, si vous les acceptez : pages consultées et provenance de la visite.',
              'Via our forms: full name, phone number, email address, profession, city, device of interest, and message. Via WhatsApp, if you reach out there: your phone number and messages. Via analytics and advertising tools, if accepted: pages visited and referral source.'
            )}
          </p>
          <p className="font-medium text-[#102B3B]">
            {tt(
              'Merci de ne pas nous transmettre de données de santé de patients. Nous n’en avons pas besoin pour répondre à votre demande.',
              'Please do not send us any patient health records. We do not need them to respond to your inquiry.'
            )}
          </p>
        </div>
      </div>

      {/* Section 4: Pourquoi nous les utilisons */}
      <div className="space-y-2">
        <h2 className="text-lg sm:text-xl font-bold text-[#102B3B]">
          {tt('Pourquoi nous les utilisons', 'Why we use your data')}
        </h2>
        <ul className="list-disc pl-5 text-sm sm:text-[15px] text-slate-700 leading-relaxed space-y-1.5">
          <li>
            {tt(
              'Vous rappeler et répondre à votre demande de démonstration, de devis ou d’intervention.',
              'Call you back and respond to your demonstration, quote, or technical service request.'
            )}
          </li>
          <li>
            {tt(
              'Assurer le suivi commercial et le service après-vente.',
              'Manage commercial follow-up and after-sales support.'
            )}
          </li>
          <li>
            {tt(
              'Mesurer l’audience du site et l’efficacité de nos publicités, si vous avez accepté les cookies correspondants.',
              'Measure website traffic and campaign effectiveness, if you have consented to the corresponding cookies.'
            )}
          </li>
        </ul>
      </div>

      {/* Section 5: Qui y a accès */}
      <div className="space-y-2">
        <h2 className="text-lg sm:text-xl font-bold text-[#102B3B]">
          {tt('Qui y a accès', 'Who has access')}
        </h2>
        <p className="text-sm sm:text-[15px] text-slate-700 leading-relaxed">
          {tt(
            'L’équipe de Medical Concept et nos prestataires techniques (hébergement chez OVH, Google Analytics, pixel Meta), pour ces seules finalités. Google et Meta peuvent traiter des données hors de Tunisie, uniquement si vous acceptez leurs cookies. Vos données ne sont jamais vendues.',
            'The Medical Concept team and our technical service providers (OVH hosting, Google Analytics, Meta Pixel), strictly for these purposes. Google and Meta may process data outside Tunisia only if you accept their cookies. Your data is never sold.'
          )}
        </p>
      </div>

      {/* Section 6: Durée de conservation */}
      <div className="space-y-2">
        <h2 className="text-lg sm:text-xl font-bold text-[#102B3B]">
          {tt('Durée de conservation', 'Data retention')}
        </h2>
        <p className="text-sm sm:text-[15px] text-slate-700 leading-relaxed">
          {tt(
            'Les demandes de contact sont conservées 3 ans après le dernier échange, puis supprimées.',
            'Contact inquiries are retained for 3 years after the last exchange, then deleted.'
          )}
        </p>
      </div>

      {/* Section 7: Cookies */}
      <div className="space-y-2">
        <h2 className="text-lg sm:text-xl font-bold text-[#102B3B]">
          {tt('Cookies', 'Cookies')}
        </h2>
        <p className="text-sm sm:text-[15px] text-slate-700 leading-relaxed">
          {tt(
            'Google Analytics et le pixel Meta ne sont activés qu’avec votre accord, donné dans le bandeau affiché à votre première visite. Vous pouvez changer d’avis à tout moment.',
            'Google Analytics and the Meta Pixel are only activated with your consent, given in the banner shown on your first visit. You may change your preference at any time.'
          )}
        </p>
      </div>

      {/* Section 8: Sécurité */}
      <div className="space-y-2">
        <h2 className="text-lg sm:text-xl font-bold text-[#102B3B]">
          {tt('Sécurité', 'Security')}
        </h2>
        <p className="text-sm sm:text-[15px] text-slate-700 leading-relaxed">
          {tt(
            'Le site utilise une connexion sécurisée (HTTPS) et l’accès à vos données est limité aux personnes habilitées.',
            'This website uses an encrypted connection (HTTPS) and access to your data is restricted to authorized personnel.'
          )}
        </p>
      </div>

      {/* Section 9: Vos droits */}
      <div className="space-y-2">
        <h2 className="text-lg sm:text-xl font-bold text-[#102B3B]">
          {tt('Vos droits', 'Your rights')}
        </h2>
        <p className="text-sm sm:text-[15px] text-slate-700 leading-relaxed">
          {tt(
            'Vous pouvez demander l’accès à vos données, leur rectification ou leur suppression, vous opposer à leur traitement et retirer votre consentement, en écrivant à ',
            'You may request access to, rectification of, or deletion of your personal data, object to its processing, or withdraw your consent by writing to '
          )}
          <a href={`mailto:${email}`} className="text-[#007DA5] hover:underline font-medium">
            {email}
          </a>
          {tt(
            '. Nous répondons sous 30 jours. Vous pouvez aussi saisir l’Instance nationale de protection des données personnelles (INPDP).',
            '. We respond within 30 days. You may also contact the National Authority for the Protection of Personal Data (INPDP).'
          )}
        </p>
      </div>
    </LegalDocument>
  );
}
