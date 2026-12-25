import { getT } from '@/i18n/server';
import {
  Mail,
  MapPin,
  MessageCircle,
  Navigation,
  Phone,
} from 'lucide-react';
import { Link } from '@/i18n/navigation';
import { CmsLink } from '@/components/cms-link';
import { SocialIcon } from '@/components/common/social-icons';
import { getBrands, getFooter, getContact } from '@/lib/queries';
import { copyrightYear } from '@/lib/dates';
import { pick } from '@/lib/i18n/pick';
import { entityHref, localizePath } from '@/lib/i18n/paths';
import type { AppLocale } from '@/i18n/routing';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Json = Record<string, any>;

interface FooterLink {
  id?: string;
  labelFr?: string;
  labelEn?: string;
  url?: string;
  external?: boolean;
  order?: number;
}

interface SocialAccount {
  id?: string;
  label?: string;
  url?: string;
  active?: boolean;
  order?: number;
}

export async function SiteFooter({ locale }: { locale: AppLocale }) {
  const [footer, contact, brands, year] = await Promise.all([
    getFooter(),
    getContact(),
    getBrands(),
    copyrightYear(),
  ]);
  const f: Json = footer ?? {};
  const c: Json = contact ?? {};
  const t = await getT(locale);

  const pickL = (fr?: string, en?: string) => pick(fr, en, locale);

  const description =
    pickL(f.descriptionFr, f.descriptionEn) ||
    (t('footer.exclusiveDistributorTunisia', { count: brands.length }));

  const address =
    pickL(f.addressFr, f.addressEn) || pickL(c.addressFr, c.addressEn) || 'La Soukra, Tunis';

  const directionsLabel = pickL(f.directionsLabelFr, f.directionsLabelEn) || (t('footer.directions'));
  const directionsUrl =
    f.directionsUrl ||
    c.mapDirectionsUrl ||
    'https://www.google.com/maps/dir/?api=1&destination=Medical+Concept+Tunisie,+La+Soukra';

  const whatsappNum = String(c.whatsapp || '21658866619').replace(/[^\d]/g, '');
  const whatsappDisplay = c.whatsappDisplay || '+216 58 866 619';
  const phoneDisplay = c.phoneFormatted || c.phone || '+216 31 533 605';
  const phoneHref = `tel:${String(phoneDisplay).replace(/\s+/g, '')}`;
  const emailAddress = c.email || 'contact@medicalconcept.tn';

  const contactTitle = pickL(f.contactTitleFr, f.contactTitleEn) || (t('footer.contact'));
  const brandsTitle = pickL(f.brandsTitleFr, f.brandsTitleEn) || (t('common.brands'));
  const infoTitle = pickL(f.infoTitleFr, f.infoTitleEn) || (t('footer.information'));

  const sortLinks = (links?: FooterLink[]) =>
    (links ?? []).slice().sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
  const infoLinks = sortLinks(f.infoLinks);

  const socialAccounts = ((c.socialAccounts ?? []) as SocialAccount[])
    .filter((s) => s.active !== false)
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0));

  const linkCls = 'inline-block py-0.5 text-[#38BDF8] underline underline-offset-2 transition-colors hover:text-white';

  const renderLink = (lnk: FooterLink, i: number) => {
    const label = pickL(lnk.labelFr, lnk.labelEn);
    const url = lnk.url || '#';
    const isExt = lnk.external || /^https?:\/\//i.test(url);
    return (
      <li key={lnk.id ?? i}>
        {isExt ? (
          <a href={url} target="_blank" rel="noopener noreferrer" className={linkCls}>
            {label}
          </a>
        ) : (
          <CmsLink href={localizePath(url, locale)} className={linkCls}>
            {label}
          </CmsLink>
        )}
      </li>
    );
  };

  return (
    <footer className="relative border-t-4 border-brand bg-[#182632] text-slate-300">
      <div className="mx-auto max-w-7xl px-4 pb-8 pt-10 md:px-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-12">
          {/* Col 1: brand */}
          <div className="space-y-3">
            <CmsLink href="/" className="inline-block py-1 transition-transform duration-200 hover:scale-105">
              {f.logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={f.logoUrl} alt="Medical Concept Tunisie" className="h-16 w-auto max-w-full object-contain sm:h-20" />
              ) : (
                <span className="text-lg font-bold text-white">Medical Concept</span>
              )}
            </CmsLink>
            <p className="pt-1 text-[13px] leading-relaxed text-slate-300 sm:text-sm">{description}</p>
            <div className="space-y-3 pt-2">
              <p className="flex items-start gap-2 text-[13px] leading-relaxed text-slate-300 sm:text-sm">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#38BDF8]" />
                <span>{address}</span>
              </p>
              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#007DA5] px-4 py-2 text-[13px] font-semibold text-white shadow-xs transition-colors hover:bg-[#00688a]"
              >
                <Navigation className="h-3.5 w-3.5 shrink-0" />
                <span>{directionsLabel}</span>
              </a>
            </div>
          </div>

          {/* Col 2: contact */}
          <div className="space-y-3">
            <h3 className="text-[15px] font-bold tracking-tight text-white">{contactTitle}</h3>
            <ul className="space-y-2.5 text-[13px] sm:text-sm">
              <li>
                <a
                  href={`https://wa.me/${whatsappNum}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group inline-flex items-center gap-2 py-0.5 text-[#38BDF8] transition-colors hover:text-white"
                >
                  <MessageCircle className="h-4 w-4 shrink-0 text-[#38BDF8] transition-transform group-hover:scale-110" />
                  <span className="underline underline-offset-2">{whatsappDisplay}</span>
                </a>
              </li>
              <li>
                <a
                  href={phoneHref}
                  className="group inline-flex items-center gap-2 py-0.5 text-[#38BDF8] transition-colors hover:text-white"
                >
                  <Phone className="h-4 w-4 shrink-0 text-[#38BDF8] transition-transform group-hover:scale-110" />
                  <span className="underline underline-offset-2">{phoneDisplay}</span>
                </a>
              </li>
              <li>
                <a
                  href={`mailto:${emailAddress}`}
                  className="group inline-flex items-center gap-2 break-all py-0.5 text-[#38BDF8] transition-colors hover:text-white"
                >
                  <Mail className="h-4 w-4 shrink-0 text-[#38BDF8] transition-transform group-hover:scale-110" />
                  <span className="underline underline-offset-2">{emailAddress}</span>
                </a>
              </li>
              {socialAccounts.length > 0 && (
                <li className="flex flex-wrap items-center gap-3 pt-2">
                  {socialAccounts.map((acc) => (
                    <a
                      key={acc.id}
                      href={acc.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-[#38BDF8] transition-all duration-200 hover:bg-[#007DA5] hover:text-white"
                      title={acc.label}
                      aria-label={acc.label}
                    >
                      <SocialIcon id={acc.id ?? ''} />
                    </a>
                  ))}
                </li>
              )}
            </ul>
          </div>

          {/* Col 3: brands */}
          <div className="space-y-3">
            <h3 className="text-[15px] font-bold tracking-tight text-white">{brandsTitle}</h3>
            <ul className="space-y-2 text-[13px] sm:text-sm">
              {brands.map((brand) => (
                <li key={brand.id}>
                  <Link href={entityHref('brand', brand.slugFr, brand.slugEn, locale)} className={linkCls}>
                    {brand.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Col 4: info */}
          <div className="space-y-3">
            <h3 className="text-[15px] font-bold tracking-tight text-white">{infoTitle}</h3>
            <ul className="space-y-2 text-[13px] sm:text-sm">{infoLinks.map(renderLink)}</ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-8 flex flex-col items-center justify-between gap-2 border-t border-slate-700/50 pt-5 text-xs text-ink-faint sm:flex-row">
          <p>
            © {year} Medical Concept.{' '}
            {pickL(f.copyrightFr, f.copyrightEn) || (t('footer.allRightsReserved'))}
          </p>
        </div>
      </div>
    </footer>
  );
}
