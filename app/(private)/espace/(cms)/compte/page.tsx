import type { Metadata } from 'next';
import Link from 'next/link';
import { logoutOtherDevices } from '@/app/(private)/actions';
import { PageHeader, Panel } from '@/components/cms/parts';
import { requireUser } from '@/lib/auth/session';
import { BUTTON_SECONDARY } from '@/lib/button-styles';
import { getPrisma } from '@/lib/db';
import t from '@/locales/fr/account.json';

export const metadata: Metadata = { title: t.home.title };
export const instant = false;

export default async function AccountPage() {
  const user = await requireUser();
  const sessions = await getPrisma().session.count({ where: { userId: user.id, expiresAt: { gt: new Date() } } });
  return (
    <>
      <PageHeader title={t.home.title} intro={`${user.username} · ${t.roles[user.role]}`} />
      <Panel title={t.home.security} intro={`${t.home.sessions} : ${sessions}`}>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Link href="/espace/mot-de-passe" className={BUTTON_SECONDARY}>{t.home.changePassword}</Link>
          {sessions > 1 && (
            <form action={logoutOtherDevices}>
              <button type="submit" className={`${BUTTON_SECONDARY} w-full`}>{t.home.logoutOthers}</button>
            </form>
          )}
        </div>
      </Panel>
    </>
  );
}
