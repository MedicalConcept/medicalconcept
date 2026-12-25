/**
 * Only says "this browser has a menu to load", so ordinary visitors never ask the server for it.
 * It gives no access: the server reads the real session cookie, which scripts cannot see.
 */
export const MENU_COOKIE = 'mc_ui';
