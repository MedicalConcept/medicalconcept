import type { routing } from './routing';
import type common from '../locales/fr/common.json';
import type forms from '../locales/fr/forms.json';
import type navigation from '../locales/fr/navigation.json';
import type validation from '../locales/fr/validation.json';
import type about from '../locales/fr/about.json';
import type articles from '../locales/fr/articles.json';
import type blog from '../locales/fr/blog.json';
import type brands from '../locales/fr/brands.json';
import type contact from '../locales/fr/contact.json';
import type events from '../locales/fr/events.json';
import type legal from '../locales/fr/legal.json';
import type privacy from '../locales/fr/privacy.json';
import type solutions from '../locales/fr/solutions.json';
import type testimonials from '../locales/fr/testimonials.json';
import type thankYou from '../locales/fr/thankYou.json';
import type warranty from '../locales/fr/warranty.json';
import type whyUs from '../locales/fr/whyUs.json';
import type notFound from '../locales/fr/notFound.json';
import type home from '../locales/fr/home.json';
import type footer from '../locales/fr/footer.json';
import type article from '../locales/fr/article.json';
import type brand from '../locales/fr/brand.json';
import type profession from '../locales/fr/profession.json';

// A misspelled or missing translation key is reported by the type check.
declare module 'next-intl' {
  interface AppConfig {
    Locale: (typeof routing.locales)[number];
    Messages: {
      common: typeof common;
      forms: typeof forms;
      navigation: typeof navigation;
      validation: typeof validation;
      about: typeof about;
      articles: typeof articles;
      blog: typeof blog;
      brands: typeof brands;
      contact: typeof contact;
      events: typeof events;
      legal: typeof legal;
      privacy: typeof privacy;
      solutions: typeof solutions;
      testimonials: typeof testimonials;
      thankYou: typeof thankYou;
      warranty: typeof warranty;
      whyUs: typeof whyUs;
      notFound: typeof notFound;
      home: typeof home;
      footer: typeof footer;
      article: typeof article;
      brand: typeof brand;
      profession: typeof profession;
    };
  }
}
