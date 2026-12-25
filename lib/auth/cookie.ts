export const SECURE_COOKIE = process.env.NODE_ENV === 'production';
/** With the __Host- prefix, browsers refuse the cookie unless it is Secure and belongs to this exact domain. */
export const SESSION_COOKIE = SECURE_COOKIE ? '__Host-mc_session' : 'mc_session';
