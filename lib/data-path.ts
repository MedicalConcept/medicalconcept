import path from 'node:path';

/**
 * Files received while the site runs: uploads, Instagram photos. Never committed and never in `public`.
 * On a server, DATA_DIR points to a folder that survives a new version of the site.
 */
export const dataPath = (...parts: string[]) =>
  path.join(/* turbopackIgnore: true */ process.env.DATA_DIR || path.join(/* turbopackIgnore: true */ process.cwd(), '.data'), ...parts);
