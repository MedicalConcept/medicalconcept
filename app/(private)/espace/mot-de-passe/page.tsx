import type { Metadata } from 'next';
import Link from 'next/link';
import { logout } from '@/app/(private)/actions';
import { AccountShell } from '@/components/account/account-shell';
import { PasswordForm } from '@/components/account/password-form';
import { requireSession } from '@/lib/auth/session';
import t from '@/locales/fr/account.json';

export const metadata: Metadata = { title: t.password.heading };
export const instant = false;

const linkClass = 'text-sm font-semibold text-brand hover:underline';

export default async function PasswordPage() {
  const user = await requireSession();
  return (
    <AccountShell heading={t.password.heading} intro={user.mustChangePassword ? t.password.forced : user.username}>
      <PasswordForm username={user.username} />
      <div className="mt-5 text-center">
        {user.mustChangePassword ? (
          <form action={logout}><button type="submit" className={linkClass}>{t.home.logout}</button></form>
        ) : (
          <Link href="/espace" className={linkClass}>{t.password.cancel}</Link>
        )}
      </div>
    </AccountShell>
  );
}
