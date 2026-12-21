// Next.js 16 renamed middleware.ts to proxy.ts
import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';

export default createMiddleware(routing);

export const config = {
  // Skip the API, the admin area (French only), Next internals and any file with an extension
    matcher: ['/((?!api|admin|dashboard|_next|_vercel|.*\\..*).*)'],
};