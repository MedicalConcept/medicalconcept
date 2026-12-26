/** A page of this site, or a secure address elsewhere. Never `javascript:` or `//other-site`. */
export const isSafeLink = (value: string) => /^\/(?![/\\])[^\s\\]*$/.test(value) || /^https:\/\/[^\s/]+\.[^\s]+$/.test(value);
