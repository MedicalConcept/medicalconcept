import { cacheLife, cacheTag } from 'next/cache';

/** Carried by everything the public site reads from the database. */
export const CONTENT_TAG = 'content';

/**
 * Call first in every 'use cache' function that reads content. Saving in the CMS calls
 * updateTag(CONTENT_TAG): one tag for all, because most content appears on many pages.
 */
export function cacheContent() {
  cacheLife('hours');
  cacheTag(CONTENT_TAG);
}
