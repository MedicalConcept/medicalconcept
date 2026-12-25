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
  const page = await getPageBySystemKey('legal');
  return {
    title: pick(page?.titleFr, page?.titleEn, loc) || (loc === 'en' ? 'Legal notice' : 'Mentions légales'),
    description: pick(page?.subtitleFr, page?.subtitleEn, loc) || undefined,
  };
}

export default async function LegalPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const loc = locale as AppLocale;
  const tt = (fr: string, en: string) => (loc === 'en' ? en : fr);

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
    tt(
      'Av. Fattouma Bourguiba, Complexe Golf Center, Bloc C, App C2-3, 2036 La Soukra, Tunisie.',
      'Av. Fattouma Bourguiba, Complexe Golf Center, Bloc C, App C2-3, 2036 La Soukra, Tunisia.'
    );

  return (
    <LegalDocument
      page={cmsPage}
      locale={loc}
      crumb={tt('Mentions légales', 'Legal notice')}
      defaultTitle={tt('Mentions légales', 'Legal notice')}
      defaultSubtitle={tt(
        "Informations sur l'éditeur et l'hébergeur du site medicalconcept.tn.",
        'Information about the publisher and hosting provider of medicalconcept.tn.'
      )}
      seedBodies={SEED_BODIES}
    >
      {/* Section 1: Éditeur du site */}
      <div className="space-y-2.5">
        <h2 className="text-lg sm:text-xl font-bold text-[#102B3B]">
          {tt('Éditeur du site', 'Site publisher')}
        </h2>
        <div className="text-sm sm:text-[15px] text-slate-700 leading-relaxed space-y-1.5">
          <p>
            {tt(
              `${settings?.legalName || 'Medical Concept'}, société à responsabilité limitée (SARL) au capital de 300 000 TND.`,
              `${settings?.legalName || 'Medical Concept'}, limited liability company (SARL) with share capital of 300,000 TND.`
            )}
          </p>
          <p>
            {tt(
              'Identifiant unique (RNE) : 1503449K. Registre n° B0255502017.',
              'Unique Tax/Business ID (RNE): 1503449K. Commercial Register No. B0255502017.'
            )}
          </p>
          <p className="flex items-start gap-2 pt-0.5">
            <MapPin className="w-4 h-4 text-[#007DA5] shrink-0 mt-1" />
            <span>
              <strong>{tt('Siège social :', 'Registered office:')}</strong>{' '}
              {tt(
                '9 rue Taieb Mhiri, 2050 Hammam Lif, Ben Arous, Tunisie.',
                '9 rue Taieb Mhiri, 2050 Hammam Lif, Ben Arous, Tunisia.'
              )}
            </span>
          </p>
          <p className="flex items-start gap-2">
            <MapPin className="w-4 h-4 text-[#007DA5] shrink-0 mt-1" />
            <span>
              <strong>{tt('Établissement :', 'Showroom & offices:')}</strong>{' '}
              {showroomAddress}
            </span>
          </p>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-1">
            <a href={`tel:${phone.replace(/\s+/g, '')}`} className="inline-flex items-center gap-1.5 min-h-[36px] text-[#007DA5] font-medium hover:underline">
              <Phone className="w-4 h-4 text-[#007DA5] shrink-0" />
              <span>{tt(`Téléphone : ${phoneDisplay}`, `Phone: ${phoneDisplay}`)}</span>
            </a>
            <a href={`https://wa.me/${whatsappNumber}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 min-h-[36px] text-[#007DA5] font-medium hover:underline">
              <MessageCircle className="w-4 h-4 text-[#25D366] shrink-0" />
              <span>WhatsApp : {whatsappDisplay}</span>
            </a>
            <a href={`mailto:${email}`} className="inline-flex items-center gap-1.5 min-h-[36px] text-[#007DA5] font-medium hover:underline break-all">
              <Mail className="w-4 h-4 text-[#007DA5] shrink-0" />
              <span>{tt(`E-mail : ${email}`, `Email: ${email}`)}</span>
            </a>
          </div>
        </div>
      </div>

      {/* Section 2: Directeur de la publication */}
      <div className="space-y-2">
        <h2 className="text-lg sm:text-xl font-bold text-[#102B3B]">
          {tt('Directeur de la publication', 'Publication director')}
        </h2>
        <p className="text-sm sm:text-[15px] text-slate-700 leading-relaxed">
          {tt('Maher Ben Slama, gérant.', 'Maher Ben Slama, Managing Director.')}
        </p>
      </div>

      {/* Section 3: Hébergeur */}
      <div className="space-y-2">
        <h2 className="text-lg sm:text-xl font-bold text-[#102B3B]">
          {tt('Hébergeur', 'Hosting provider')}
        </h2>
        <div className="text-sm sm:text-[15px] text-slate-700 leading-relaxed space-y-1">
          <p>
            {tt(
              'OVH SAS, société par actions simplifiée au capital de 50 000 000 €.',
              'OVH SAS, simplified joint-stock company with share capital of €50,000,000.'
            )}
          </p>
          <p>RCS Lille Métropole 424 761 419 00045.</p>
          <p>
            {tt(
              'Siège social : 2 rue Kellermann, 59100 Roubaix, France.',
              'Headquarters: 2 rue Kellermann, 59100 Roubaix, France.'
            )}
          </p>
          <p>
            {tt('Site : ', 'Website: ')}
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
          {tt('Activité', 'Business activity')}
        </h2>
        <p className="text-sm sm:text-[15px] text-slate-700 leading-relaxed">
          {tt(
            'Medical Concept distribue des équipements destinés aux professionnels de la santé, de la kinésithérapie, de la médecine du sport, de la rééducation et de l’esthétique médicale. Les informations du site sont données à titre indicatif. Elles ne constituent ni une offre de prix, ni un avis médical, et ne remplacent pas l’avis d’un professionnel de santé. Les caractéristiques techniques peuvent évoluer : seule la fiche du fabricant fait foi.',
            'Medical Concept distributes equipment for professionals in healthcare, physiotherapy, sports medicine, rehabilitation, and medical aesthetics. Information on this website is provided for guidance only. It does not constitute a binding price offer or medical advice, and does not replace consultation with a healthcare professional. Technical specifications may evolve; only the official manufacturer datasheet is authoritative.'
          )}
        </p>
      </div>

      {/* Section 5: Propriété intellectuelle */}
      <div className="space-y-2">
        <h2 className="text-lg sm:text-xl font-bold text-[#102B3B]">
          {tt('Propriété intellectuelle', 'Intellectual property')}
        </h2>
        <p className="text-sm sm:text-[15px] text-slate-700 leading-relaxed">
          {tt(
            'Les textes, photos et vidéos du site appartiennent à Medical Concept ou sont utilisés avec l’autorisation de leurs auteurs. InBody, Human Tecar, Omeoenergetica, Zamar, Mad-Up, Lojer et PRO-icon sont des marques de leurs propriétaires respectifs. Toute reproduction sans autorisation écrite est interdite.',
            'All texts, photos, and videos on this site belong to Medical Concept or are used with the permission of their respective owners. InBody, Human Tecar, Omeoenergetica, Zamar, Mad-Up, Lojer, and PRO-icon are trademarks of their respective owners. Any reproduction without prior written authorization is prohibited.'
          )}
        </p>
      </div>

      {/* Section 6: Témoignages */}
      <div className="space-y-2">
        <h2 className="text-lg sm:text-xl font-bold text-[#102B3B]">
          {tt('Témoignages', 'Testimonials')}
        </h2>
        <p className="text-sm sm:text-[15px] text-slate-700 leading-relaxed">
          {tt(
            'Les témoignages et images de personnes publiés sur le site le sont avec l’accord écrit des personnes concernées.',
            'All testimonials and portraits published on this site are shared with the written consent of the individuals featured.'
          )}
        </p>
      </div>

      {/* Section 7: Responsabilité */}
      <div className="space-y-2">
        <h2 className="text-lg sm:text-xl font-bold text-[#102B3B]">
          {tt('Responsabilité', 'Liability')}
        </h2>
        <p className="text-sm sm:text-[15px] text-slate-700 leading-relaxed">
          {tt(
            'Malgré le soin apporté au site, des erreurs ou omissions peuvent subsister. Medical Concept n’est pas responsable du contenu des sites tiers vers lesquels le site peut renvoyer.',
            'Despite the care taken in maintaining this site, occasional errors or omissions may occur. Medical Concept is not responsible for the content of external third-party websites linked from this site.'
          )}
        </p>
      </div>

      {/* Section 8: Droit applicable */}
      <div className="space-y-2">
        <h2 className="text-lg sm:text-xl font-bold text-[#102B3B]">
          {tt('Droit applicable', 'Governing law')}
        </h2>
        <p className="text-sm sm:text-[15px] text-slate-700 leading-relaxed">
          {tt(
            'Le site est soumis au droit tunisien. En cas de litige, les tribunaux de Tunis sont compétents.',
            'This website is governed by Tunisian law. In the event of a dispute, the courts of Tunis shall have exclusive jurisdiction.'
          )}
        </p>
      </div>

      {/* Section 9: Données personnelles */}
      <div className="space-y-2">
        <h2 className="text-lg sm:text-xl font-bold text-[#102B3B]">
          {tt('Données personnelles', 'Personal data')}
        </h2>
        <p className="text-sm sm:text-[15px] text-slate-700 leading-relaxed">
          {tt('Voir notre ', 'See our ')}
          <Link href="/privacy" className="text-[#007DA5] hover:underline font-medium">
            {tt('politique de confidentialité', 'privacy policy')}
          </Link>
          .
        </p>
      </div>
    </LegalDocument>
  );
}
