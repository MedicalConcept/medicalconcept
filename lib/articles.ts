import type { AppLocale } from '@/i18n/routing';

interface Categorized {
  categoryFr: string;
  categoryEn: string;
  categoriesFr: string[];
  categoriesEn: string[];
}

export interface ArticleCategory {
  /** French name: the stable value used in ?category=. */
  key: string;
  label: string;
}

export function articleCategories(article: Categorized, locale: AppLocale): ArticleCategory[] {
  const fr = article.categoriesFr.length ? article.categoriesFr : [article.categoryFr].filter(Boolean);
  const en = article.categoriesFr.length ? article.categoriesEn : [article.categoryEn];
  return fr.map((key, i) => ({ key, label: (locale === 'en' && en[i]) || key }));
}

/** Display order agreed for the blog; new categories follow alphabetically. */
const CATEGORY_ORDER = ['Kinésithérapie', 'Nutrition', 'Sport', 'Esthétique', 'Événements'];
const rank = (key: string) => (CATEGORY_ORDER.indexOf(key) + 1 || CATEGORY_ORDER.length + 1);

/** Every category in use, without duplicates. */
export function allCategories(articles: Categorized[], locale: AppLocale): ArticleCategory[] {
  const map = new Map(articles.flatMap((a) => articleCategories(a, locale)).map((c) => [c.key, c]));
  return [...map.values()].sort((a, b) => rank(a.key) - rank(b.key) || a.label.localeCompare(b.label, locale));
}

const normalize = (value: string) =>
  value.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();

/** Accent-insensitive search: every word must appear somewhere in the texts. */
export function matchesSearch(texts: string[], query: string): boolean {
  const haystack = normalize(texts.join(' '));
  return normalize(query).split(/\s+/).filter(Boolean).every((word) => haystack.includes(word));
}
