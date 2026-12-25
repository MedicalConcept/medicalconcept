/** The logo has grey letters that disappear on a dark background, so dark mode uses the white version. */
const WHITE_LOGO = '/media/originals/logo-blanc.png';

export function BrandLogo({ src = '/media/originals/medical-logo-1.png', className }: { src?: string; className: string }) {
  return (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="Medical Concept" className={`${className} dark:hidden`} />
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img loading="lazy" src={WHITE_LOGO} alt="Medical Concept" className={`${className} hidden dark:block`} />
    </>
  );
}
