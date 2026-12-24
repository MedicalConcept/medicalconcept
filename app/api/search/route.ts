import { getAllArticles, getAllProducts, getBrands, getProfessions } from '@/lib/queries';
import { entityUrl } from '@/lib/i18n/paths';

const normalize = (value: string) =>
  value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

/** Everyday words that don't appear in the names themselves. */
const KEYWORDS: [RegExp, 'brand' | 'profession', string][] = [
  [/tecar/, 'brand', 'humantecar'],
  [/\btables?\b/, 'brand', 'lojer'],
  [/\bbfr\b/, 'brand', 'mad-up'],
  [/\bems\b/, 'brand', 'proicon'],
  [/\bcryo/, 'brand', 'zamar'],
  [/\bkine|\bphysio/, 'profession', 'kinesitherapeutes'],
  [/\bgym|\bfitness/, 'profession', 'salles-de-sport'],
  [/\brehab|\breeduc/, 'profession', 'cliniques'],
  [/\bdiab/, 'profession', 'nutritionnistes'],
];

/** Search box of the 404 page: goes straight to the best matching page. */
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const locale = params.get('locale') === 'en' ? 'en' : 'fr';
  const raw = (params.get('q') ?? '').trim().slice(0, 100);
  return new Response(null, { status: 303, headers: { Location: await bestMatch(raw, locale), 'X-Robots-Tag': 'noindex' } });
}

async function bestMatch(raw: string, locale: 'fr' | 'en') {
  const q = normalize(raw);
  const articles = entityUrl('article', '', '', locale).replace(/\/$/, '');
  if (q.length < 2) return locale === 'en' ? '/en/brands' : '/marques';

  const compact = q.replace(/ /g, '');
  const has = (...values: (string | null)[]) =>
    values.some((v) => {
      const text = normalize(v ?? '');
      return text.includes(q) || text.replace(/ /g, '').includes(compact);
    });
  const [brands, products, professions, posts] = await Promise.all([getBrands(), getAllProducts(), getProfessions(), getAllArticles()]);

  const product = () => products.find((p) => has(p.nameFr, p.nameEn));
  const brand = brands.find((b) => has(b.name, b.slugFr)) ?? brands.find((b) => b.id === product()?.brandId);
  if (brand) return entityUrl('brand', brand.slugFr, brand.slugEn, locale);

  const profession = professions.find((p) => has(p.nameFr, p.nameEn, p.navTitleFr, p.navTitleEn));
  if (profession) return entityUrl('profession', profession.slugFr, profession.slugEn, locale);

  const keyword = KEYWORDS.find(([pattern]) => pattern.test(q));
  if (keyword) {
    const found = (keyword[1] === 'brand' ? brands : professions).find((e) => e.id === keyword[2]);
    if (found) return entityUrl(keyword[1], found.slugFr, found.slugEn, locale);
  }

  const post = posts.find((a) => has(a.titleFr, a.titleEn));
  if (post) return entityUrl('article', post.slugFr, post.slugEn, locale);

  // Nothing precise: the article list searches full texts and can say "no result".
  return `${articles}?q=${encodeURIComponent(raw)}`;
}
