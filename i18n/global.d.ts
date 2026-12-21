import { routing } from './routing';
import fr from '../locales/fr.json';

// Typed t('key'): French is the source of truth, a typo in a key is a compile error.
declare module 'next-intl' {
    interface AppConfig {
        Locale: (typeof routing.locales)[number];
        Messages: typeof fr;
    }
}