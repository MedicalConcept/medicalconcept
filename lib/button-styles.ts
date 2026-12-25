/** One look per kind of button, shared by the page heroes and closing banners. */
const BASE =
  'inline-flex min-h-[46px] items-center justify-center gap-2 rounded-lg border px-6 py-3 text-center text-sm font-semibold transition-colors';

export const BUTTON_PRIMARY = `${BASE} border-[#007DA5] bg-[#007DA5] text-white hover:border-[#006687] hover:bg-[#006687]`;
export const BUTTON_SECONDARY = `${BASE} border-[#007DA5] bg-white text-[#007DA5] hover:bg-sky-50`;
export const BUTTON_WHATSAPP = `${BASE} border-[#25D366] bg-[#25D366] text-white hover:border-[#1eb856] hover:bg-[#1eb856]`;
/** Main action on a blue or dark background. */
export const BUTTON_ON_BLUE = `${BASE} border-white bg-white text-[#007DA5] hover:bg-slate-50 sm:text-base`;

/** Row of hero buttons: stacked on phones, side by side from `sm`. */
export const HERO_ACTIONS = 'flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center';
