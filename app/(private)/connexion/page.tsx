import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { AccountCard } from '@/components/account/account-card';
import { LoginForm } from '@/components/account/login-form';
import { getCurrentUser } from '@/lib/auth/session';
import t from '@/locales/fr/login.json';

export const metadata: Metadata = { title: t.heading };
export const instant = false;

export default async function LoginPage() {
  if (await getCurrentUser()) redirect('/espace');
  return (
    <AccountCard heading={t.heading} intro={t.intro}>
      <LoginForm />
    </AccountCard>
  );
}
