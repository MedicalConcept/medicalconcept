'use client';

import { useLayoutEffect } from 'react';

/**
 * Sets data-theme on <html> before anything is painted, so nobody sees a white flash.
 * It is also the only place that decides the theme: the switch saves a choice, then
 * sends "themechange". Without a saved choice, the theme of the device is used.
 */
function startTheme() {
  const page = window as Window & { themeStarted?: boolean };
  const media = matchMedia('(prefers-color-scheme: dark)');
  const apply = () => {
    let saved = null;
    try {
      saved = localStorage.getItem('theme');
    } catch {}
    document.documentElement.dataset.theme = saved === 'dark' || (saved !== 'light' && media.matches) ? 'dark' : 'light';
  };
  apply();
  if (page.themeStarted) return;
  page.themeStarted = true;
  media.addEventListener('change', apply);
  addEventListener('storage', apply);
  addEventListener('themechange', apply);
}

/** Place it in <head>. The <html> element needs suppressHydrationWarning. */
export function ThemeScript() {
  // Pages built in the browser, like "not found", never run the script below.
  useLayoutEffect(startTheme, []);
  return (
    <script
      type={typeof window === 'undefined' ? 'text/javascript' : 'text/plain'}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: `(${startTheme.toString()})()` }}
    />
  );
}
