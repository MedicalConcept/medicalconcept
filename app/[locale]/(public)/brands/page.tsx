import type { Metadata } from 'next';
import { getBrands, getAllProducts, getProfessions, getPageBySystemKey, getContact, getMediaVariants } from '@/lib/queries';
import { mediaSrcSet } from '@/lib/media';
import { pick } from '@/lib/i18n/pick';
import { entityHref } from '@/lib/i18n/paths';
import { Link } from '@/i18n/navigation';
import { BrandsExplorer, type BrandCardData } from '@/components/listing/brands-explorer';
import type { AppLocale } from '@/i18n/routing';

type Json = Record<string, any>;
const arr = (v: unknown): Json[] => (Array.isArray(v) ? v : []);

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const page = await getPageBySystemKey('brands-overview');
  const loc = locale as AppLocale;
  return {
    title: page ? pick(page.titleFr, page.titleEn, loc) : undefined,
    description: page ? pick(page.subtitleFr, page.subtitleEn, loc) || undefined : undefined,
  };
}

export default async function BrandsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const loc = locale as AppLocale;
  const isEn = loc === 'en';
  const [brands, products, professions, page, contact, mediaVariants] = await Promise.all([
    getBrands(),
    getAllProducts(),
    getProfessions(),
    getPageBySystemKey('brands-overview'),
    getContact(),
    getMediaVariants(),
  ]);

  const profBySlugFr = new Map(professions.map((p) => [p.slugFr, p]));

  const cards: BrandCardData[] = brands.map((b) => {
    const brandProducts = products.filter((p) => p.brandId === b.id);
    const keyProducts = brandProducts
      .slice(0, 5)
      .map((p) => pick(p.nameFr, p.nameEn, loc))
      .join(' · ');

    const professionsLinks = arr(b.audiences)
      .map((a) => {
        const label = pick(a.labelFr, a.labelEn, loc);
        const slug = String(a.path ?? '').split('/').filter(Boolean).pop() ?? '';
        const prof = profBySlugFr.get(slug);
        return {
          label,
          href: prof
            ? entityHref('profession', prof.slugFr, prof.slugEn, loc)
            : (`/${isEn ? 'solutions-by-profession' : 'solutions-par-metier'}/${slug}` as never),
        };
      })
      .filter((x) => x.label);

    const image = b.coverImageUrl || b.heroImageUrl || '';
    return {
      id: b.id,
      name: b.name,
      href: entityHref('brand', b.slugFr, b.slugEn, loc) as never,
      image,
      srcSet: mediaSrcSet(image, mediaVariants),
      logo: b.logoUrl || '',
      category: b.category,
      categoryLabel: pick(b.taglineFr, b.taglineEn, loc),
      country: pick(b.countryFr, b.countryEn, loc),
      summary: pick(b.shortDescFr, b.shortDescEn, loc),
      keyProducts,
      professions: professionsLinks,
    };
  });

  const whatsapp = String(contact?.whatsapp ?? '').replace(/[^\d]/g, '');
  const whatsappDisplay = contact?.whatsappDisplay || contact?.whatsapp || '';
  const waText = encodeURIComponent(
    isEn
      ? 'Hello Medical Concept, I would like information about your brands.'
      : 'Bonjour Medical Concept, je souhaite des informations sur vos marques.',
  );

  const badge =
    pick(page?.heroBadgeFr, page?.heroBadgeEn, loc) ||
    (isEn
      ? `Official distributor in Tunisia · ${cards.length} global manufacturers`
      : `Distributeur exclusif en Tunisie · ${cards.length} constructeurs mondiaux`);
  const title =
    pick(page?.titleFr, page?.titleEn, loc) ||
    (isEn ? `Our ${cards.length} exclusive brands` : `Nos ${cards.length} marques exclusives`);
  const subtitle =
    pick(page?.subtitleFr, page?.subtitleEn, loc) ||
    (isEn
      ? 'Each manufacturer is exclusively represented in Tunisia by Medical Concept. We handle product demos, installation, on-site training, and after-sales service within 24 hours.'
      : 'Chaque marque est représentée en exclusivité par Medical Concept en Tunisie. Nous assurons les démonstrations, l’installation, la formation sur site et le service après-vente sous 24 h.');

  return (
    <div className="pb-0">
      {/* Hero */}
      <section className="border-b border-slate-200/60 bg-[#f0f6fa] pb-12 pt-8 sm:pb-14">
        <div className="mx-auto max-w-7xl space-y-5 px-4 md:px-8">
          <nav className="flex items-center gap-2 text-xs text-slate-500" aria-label="Breadcrumb">
            <Link href="/" className="text-[#007DA5] hover:underline">
              {isEn ? 'Home' : 'Accueil'}
            </Link>
            <span className="text-slate-400">›</span>
            <span className="font-medium text-slate-700">{isEn ? 'Our brands' : 'Nos marques'}</span>
          </nav>

          <div className="max-w-3xl space-y-4">
            <p className="text-xs font-bold uppercase tracking-wider text-[#007DA5]">{badge}</p>
            <h1 className="text-balance text-3xl font-extrabold leading-[1.18] tracking-tight text-[#102B3B] sm:text-4xl md:text-[40px]">
              {title}
            </h1>
            <p className="max-w-2xl text-[15px] leading-relaxed text-slate-600 sm:text-base">{subtitle}</p>

            <div className="flex flex-col items-stretch gap-3 pt-2 sm:flex-row sm:flex-wrap sm:items-center">
              {whatsapp && (
                <a
                  href={`https://wa.me/${whatsapp}?text=${waText}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] shrink-0 items-center justify-center whitespace-nowrap rounded-lg bg-[#25D366] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#1eb856]"
                >
                  WhatsApp {whatsappDisplay}
                </a>
              )}
              <Link
                href="/solutions"
                className="inline-flex min-h-[44px] shrink-0 items-center justify-center whitespace-nowrap rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-[#102B3B] transition-colors hover:bg-slate-50"
              >
                {isEn ? 'Explore by profession' : 'Explorer par métier'}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Brands explorer (filter + grid) */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:py-16 md:px-8">
        <BrandsExplorer brands={cards} locale={loc} />

        {/* Service guarantee strip */}
        <div className="mt-8 flex flex-col justify-between gap-6 rounded-2xl border border-slate-200/80 bg-[#F8FAFC] p-6 sm:p-8 lg:flex-row lg:flex-wrap lg:items-center">
          <div className="flex min-w-0 max-w-2xl flex-1 items-start gap-4">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#007DA5]/10 text-[#007DA5]">
              <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                <path d="m9 12 2 2 4-4" />
              </svg>
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-bold text-[#102B3B] sm:text-lg">
                {isEn
                  ? `One dedicated partner for all ${cards.length} brands in Tunisia`
                  : `Un interlocuteur unique pour les ${cards.length} marques en Tunisie`}
              </h3>
              <p className="text-sm leading-relaxed text-slate-600">
                {isEn
                  ? 'Original spare parts stocked in Tunis · 2-year warranty · Certified on-site training · Under 24h after-sales response.'
                  : 'Pièces d’origine constructeur en stock à Tunis · Garantie 2 ans · Formation certifiante sur site · Intervention SAV sous 24 h.'}
              </p>
            </div>
          </div>
          <Link
            href="/warranty"
            className="inline-flex min-h-[44px] w-full shrink-0 items-center justify-center whitespace-nowrap rounded-lg border border-[#007DA5] bg-white px-5 py-2.5 text-sm font-semibold text-[#007DA5] transition-colors hover:bg-sky-50 lg:w-auto"
          >
            {isEn ? 'After-Sales & Warranty' : 'SAV & Garantie'}
          </Link>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="bg-[#007DA5] py-10 text-white sm:py-12">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-4 md:px-8 lg:flex-row lg:flex-wrap lg:items-center">
          <div className="w-full min-w-0 max-w-xl space-y-1.5 text-center lg:text-left">
            <h2 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">
              {isEn ? 'Test our equipment before making a choice' : 'Testez nos équipements avant de choisir'}
            </h2>
            <p className="text-sm text-white/95 sm:text-base">
              {isEn
                ? 'Personalized demonstration at our La Soukra showroom or directly at your facility.'
                : 'Démonstration personnalisée au showroom de La Soukra ou directement dans votre établissement.'}
            </p>
          </div>
          <div className="flex w-full flex-col items-stretch justify-center gap-3 sm:w-auto sm:flex-row sm:flex-wrap sm:items-center">
            <Link
              href={{ pathname: '/contact', query: { type: 'demo' } }}
              className="inline-flex min-h-[44px] w-full shrink-0 items-center justify-center whitespace-nowrap rounded-lg bg-white px-6 py-3 text-sm font-bold text-[#007DA5] shadow-sm transition-colors hover:bg-slate-50 sm:w-auto sm:text-base"
            >
              {isEn ? 'Request a demo' : 'Demander une démo'}
            </Link>
            {whatsapp && (
              <a
                href={`https://wa.me/${whatsapp}?text=${encodeURIComponent(
                  isEn
                    ? 'Hello Medical Concept, I would like information about your brands.'
                    : 'Bonjour Medical Concept, je souhaite des informations sur vos marques.',
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] w-full shrink-0 items-center justify-center whitespace-nowrap rounded-lg border border-white px-6 py-3 text-sm font-bold text-white transition-colors hover:bg-white/10 sm:w-auto sm:text-base"
              >
                WhatsApp {whatsappDisplay}
              </a>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
