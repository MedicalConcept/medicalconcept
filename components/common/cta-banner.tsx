import { useTranslations } from 'next-intl';
import { CmsLink } from '@/components/cms-link';
import { WhatsAppLink } from '@/components/common/whatsapp-link';
import { BUTTON_ON_BLUE } from '@/lib/button-styles';
import { localizePath } from '@/lib/i18n/paths';
import type { AppLocale } from '@/i18n/routing';

interface CtaBannerProps {
  locale: AppLocale;
  title: string;
  text: string;
  /** Main button; defaults to the demo request. */
  primary?: { href: string; label: string };
  whatsapp?: string | null;
  whatsappDisplay?: string | null;
  whatsappText: string;
}

/** Full-width blue banner closing a page: main action + WhatsApp. */
export function CtaBanner({ locale, title, text, primary, whatsapp, whatsappDisplay, whatsappText }: CtaBannerProps) {
  const t = useTranslations();
  return (
    <section className="bg-[#007DA5] py-10 text-white sm:py-12">
      <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-4 md:px-8 lg:flex-row">
        <div className="max-w-2xl space-y-1.5 text-center lg:text-left">
          <h2 className="text-2xl font-extrabold tracking-tight text-white sm:text-3xl">{title}</h2>
          <p className="text-sm text-white/95 sm:text-base">{text}</p>
        </div>
        <div className="flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">
          {primary?.href.startsWith('#') ? (
            <a href={primary.href} className={BUTTON_ON_BLUE}>{primary.label}</a>
          ) : (
            <CmsLink href={localizePath(primary?.href ?? '/contact?type=demo', locale)} className={BUTTON_ON_BLUE}>
              {primary?.label ?? (t('common.requestDemo'))}
            </CmsLink>
          )}
          <WhatsAppLink number={whatsapp} text={whatsappText} label={`WhatsApp ${whatsappDisplay || ''}`.trim()} large />
        </div>
      </div>
    </section>
  );
}
