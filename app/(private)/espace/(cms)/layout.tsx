import Link from 'next/link';
import { ExternalLink, LogOut } from 'lucide-react';
import { logout } from '@/app/(private)/actions';
import { NavList } from '@/components/cms/nav-list';
import { PhoneMenu } from '@/components/cms/phone-menu';
import { BrandLogo } from '@/components/common/brand-logo';
import { ThemeSwitch } from '@/components/common/theme-switch';
import { hasRole } from '@/lib/auth/roles';
import { requireUser } from '@/lib/auth/session';
import { menuFor } from '@/lib/cms/nav';
import { countUnread } from '@/lib/cms/requests';
import account from '@/locales/fr/account.json';
import t from '@/locales/fr/cms.json';
import login from '@/locales/fr/login.json';

export const instant = false;

/** The menu around every CMS page. It protects nothing: each page and action calls requireUser() itself. */
export default async function CmsLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const unread = hasRole(user.role, 'admin') ? await countUnread() : 0;
  const menu = (
    <>
      <nav aria-label={t.nav.label} className="flex-1 overflow-y-auto px-3 py-4">
        <NavList groups={menuFor(user.role, { requests: unread })} soon={t.nav.soon} unread={t.nav.unread} />
      </nav>
      <div className="border-t border-line p-3">
        <Link href="/espace/compte" className="flex min-h-[52px] items-center gap-3 rounded-lg px-3 transition-colors hover:bg-soft">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#007DA5] text-sm font-bold uppercase text-white" aria-hidden="true">
            {user.username.charAt(0)}
          </span>
          <span className="min-w-0">
            <span className="block truncate text-sm font-bold text-heading">{user.username}</span>
            <span className="block text-xs text-ink-muted">{account.roles[user.role]}</span>
          </span>
        </Link>
        <form action={logout}>
          <button type="submit" className="flex min-h-[44px] w-full items-center gap-3 rounded-lg px-3 text-sm font-semibold text-ink transition-colors hover:bg-soft hover:text-brand">
            <LogOut className="mx-[7px] h-[18px] w-[18px]" aria-hidden="true" />
            {t.nav.logout}
          </button>
        </form>
      </div>
    </>
  );
  return (
    <div className="flex flex-1 lg:pl-64">
      <a href="#contenu" className="sr-only z-50 rounded-lg bg-surface px-4 py-3 font-semibold text-brand focus:not-sr-only focus:fixed focus:left-4 focus:top-4">
        {t.nav.skip}
      </a>
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r border-line bg-surface lg:flex">
        <Link href="/espace" className="flex h-16 shrink-0 items-center border-b border-line px-6">
          <BrandLogo className="h-12 w-auto" />
        </Link>
        {menu}
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-line bg-surface px-4 lg:px-8">
          <PhoneMenu labels={t.nav}>{menu}</PhoneMenu>
          <Link href="/espace" className="lg:hidden"><BrandLogo className="h-11 w-auto" /></Link>
          <div className="ml-auto flex items-center gap-4">
            <a href="/" target="_blank" rel="noopener" className="inline-flex min-h-[44px] items-center gap-2 text-sm font-semibold text-brand hover:underline">
              {t.nav.site}
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
            </a>
            <ThemeSwitch labels={login.theme} />
          </div>
        </header>
        <main id="contenu" tabIndex={-1} className="mx-auto w-full max-w-6xl flex-1 data-live:max-w-none px-4 py-6 focus:outline-none lg:px-8 lg:py-8">{children}</main>
      </div>
    </div>
  );
}
