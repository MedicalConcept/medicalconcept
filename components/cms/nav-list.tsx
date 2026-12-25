'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  BookOpen, Building2, CalendarDays, Contact, FileText, History, Images, Inbox, LayoutDashboard, type LucideIcon, MessageSquareQuote,
  Newspaper, Package, Stethoscope, UsersRound,
} from 'lucide-react';
import type { NavGroup } from '@/lib/cms/nav';

const ICONS: Record<NavGroup['items'][number]['id'], LucideIcon> = {
  dashboard: LayoutDashboard, requests: Inbox, articles: Newspaper, events: CalendarDays, brands: Building2, products: Package,
  professions: Stethoscope, testimonials: MessageSquareQuote, media: Images, brochures: BookOpen, pages: FileText, contact: Contact,
  accounts: UsersRound, history: History,
};

export function NavList({ groups, soon, unread }: { groups: NavGroup[]; soon: string; unread: string }) {
  const pathname = usePathname();
  const row = 'flex min-h-[44px] items-center gap-3 rounded-lg px-3 text-sm font-semibold lg:min-h-[40px]';
  return groups.map((group) => (
    <div key={group.id} className="mb-5">
      {group.label && <p className="mb-1.5 px-3 text-xs font-bold text-ink-muted">{group.label}</p>}
      <ul className="space-y-0.5">
        {group.items.map(({ id, label, href, count }) => {
          const Icon = ICONS[id];
          if (!href) {
            return (
              <li key={id} className={`${row} text-ink-muted`}>
                <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
                <span className="flex-1">{label}</span>
                <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-semibold">{soon}</span>
              </li>
            );
          }
          const current = pathname === href || (href !== '/espace' && pathname.startsWith(`${href}/`));
          return (
            <li key={id}>
              <Link
                href={href} aria-current={current ? 'page' : undefined}
                className={`${row} transition-colors ${current ? 'bg-accent text-brand' : 'text-ink hover:bg-soft hover:text-brand'}`}
              >
                <Icon className="h-[18px] w-[18px] shrink-0" aria-hidden="true" />
                <span className="flex-1">{label}</span>
                {Boolean(count) && (
                  <span className="rounded-full bg-[#007DA5] px-2 py-0.5 text-xs font-bold tabular-nums text-white">
                    {count}<span className="sr-only"> {unread}</span>
                  </span>
                )}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  ));
}
