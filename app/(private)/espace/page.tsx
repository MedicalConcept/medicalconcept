import Link from 'next/link';
import { logout, logoutOtherDevices } from '@/app/(private)/actions';
import { ThemeSwitch } from '@/components/common/theme-switch';
import { requireUser } from '@/lib/auth/session';
import { BUTTON_SECONDARY } from '@/lib/button-styles';
import { getPrisma } from '@/lib/db';
import t from '@/locales/fr/account.json';
import login from '@/locales/fr/login.json';

export const instant = false;

export default async function SpaceHomePage() {
  const user = await requireUser();
  const sessions = await getPrisma().session.count({ where: { userId: user.id, expiresAt: { gt: new Date() } } });
  return (
    <>
      <header className="border-b border-line bg-surface">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-3">
          <p className="font-bold text-heading">{t.title}</p>
          <div className="flex items-center gap-4">
            <ThemeSwitch labels={login.theme} />
            <form action={logout}>
              <button type="submit" className="min-h-[44px] text-sm font-semibold text-brand hover:underline">{t.home.logout}</button>
            </form>
          </div>
        </div>
      </header>
      <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-8">
        <h1 className="text-2xl font-bold text-heading">{t.home.welcome} {user.username}</h1>
        <p className="mt-1 text-sm text-ink-soft">{t.roles[user.role]}. {t.home.intro}</p>
        <section className="mt-8 rounded-2xl border border-line bg-surface p-6 shadow-xs">
          <h2 className="text-lg font-bold text-heading">{t.home.security}</h2>
          <p className="mb-5 mt-1 text-sm text-ink-soft">{t.home.sessions} : {sessions}</p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link href="/espace/mot-de-passe" className={BUTTON_SECONDARY}>{t.home.changePassword}</Link>
            {sessions > 1 && (
              <form action={logoutOtherDevices}>
                <button type="submit" className={`${BUTTON_SECONDARY} w-full`}>{t.home.logoutOthers}</button>
              </form>
            )}
          </div>
        </section>
      </main>
    </>
  );
}
