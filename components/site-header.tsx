import { getHeader, getNavigation, getContact, getProfessions, getBrands } from '@/lib/queries';
import { pick } from '@/lib/i18n/pick';
import { entityHref } from '@/lib/i18n/paths';
import { HeaderClient, type HeaderNavLink, type HeaderProfessionItem, type HeaderBrandItem } from '@/components/header-client';
import type { AppLocale } from '@/i18n/routing';

export async function SiteHeader({ locale }: { locale: AppLocale }) {
  const [header, navigation, contact, professions, brands] = await Promise.all([
    getHeader(),
    getNavigation(),
    getContact(),
    getProfessions(),
    getBrands(),
  ]);

  const isEn = locale === 'en';
  const nav = (navigation ?? {}) as { mainLinks?: HeaderNavLink[]; mobileExtraLinks?: HeaderNavLink[] };

  const professionItems: HeaderProfessionItem[] = professions.map((p) => ({
    id: p.id,
    name: pick(p.nameFr, p.nameEn, locale),
    subtitle: pick(p.navTitleFr || p.heroHeadlineFr, p.navTitleEn || p.heroHeadlineEn, locale),
    href: entityHref('profession', p.slugFr, p.slugEn, locale),
  }));

  const brandItems: HeaderBrandItem[] = brands.map((b) => ({
    id: b.id,
    name: b.name,
    country: pick(b.countryFr, b.countryEn, locale),
    tagline: pick(b.taglineFr, b.taglineEn, locale),
    logoUrl: b.logoUrl || '',
    href: entityHref('brand', b.slugFr, b.slugEn, locale),
  }));

  return (
    <HeaderClient
      locale={locale}
      header={header}
      contact={contact}
      mainLinks={nav.mainLinks ?? []}
      extraLinks={nav.mobileExtraLinks ?? []}
      professions={professionItems}
      brands={brandItems}
    />
  );
}
