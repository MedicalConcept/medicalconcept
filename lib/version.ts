import { execSync } from 'node:child_process';
import pkg from '../package.json';

export interface AppVersion {
  version: string;
  sha: string | null;
}

/**
 * Build identifier for the footer. On Vercel the commit SHA is injected via
 * VERCEL_GIT_COMMIT_SHA; locally we fall back to `git rev-parse`. Returns
 * null sha when neither is available (e.g. exported tarball).
 */
export function getAppVersion(): AppVersion {
  let sha =
    process.env.VERCEL_GIT_COMMIT_SHA ||
    process.env.GIT_COMMIT_SHA ||
    process.env.NEXT_PUBLIC_GIT_SHA ||
    null;

  if (!sha) {
    try {
      sha = execSync('git rev-parse --short=7 HEAD', { stdio: ['ignore', 'pipe', 'ignore'] })
        .toString()
        .trim();
    } catch {
      sha = null;
    }
  }

  return { version: pkg.version, sha: sha || null };
}
