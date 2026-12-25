'use client';

import { useEffect, useRef, useState } from 'react';
import { ChevronDown, KeyRound, LayoutGrid, LogOut, type LucideIcon } from 'lucide-react';
import { MENU_COOKIE } from '@/lib/menu-cookie';

export interface UserMenuData {
  name: string;
  role: string;
  label: string;
  links: { id: string; label: string; href: string }[];
  signOut: string;
}

const ICONS: Record<string, LucideIcon> = { home: LayoutGrid, password: KeyRound };

/** Kept between pages and shared by both headers, so the server is asked once per page load. */
let request: Promise<UserMenuData | null> | undefined;

async function load(): Promise<UserMenuData | null> {
  if (!document.cookie.split('; ').some((cookie) => cookie.startsWith(`${MENU_COOKIE}=`))) return null;
  try {
    const response = await fetch('/api/menu');
    if (response.status === 200) return await response.json();
    if (response.status === 204) document.cookie = `${MENU_COOKIE}=; path=/; max-age=0`;
  } catch {
    // Offline: the page works without the menu.
  }
  return null;
}

/** The signed-in person's menu, or null for everyone else. */
export function useUserMenu() {
  const [menu, setMenu] = useState<UserMenuData | null>(null);
  useEffect(() => {
    let mounted = true;
    request ??= load();
    request.then((data) => mounted && setMenu(data));
    return () => {
      mounted = false;
    };
  }, []);
  const signOut = async () => {
    const response = await fetch('/api/menu', { method: 'DELETE' }).catch(() => null);
    if (!response?.ok) return;
    request = Promise.resolve(null);
    setMenu(null);
  };
  return { menu, signOut };
}

function Initial({ name }: { name: string }) {
  return (
    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#007DA5] text-xs font-bold uppercase text-white ring-1 ring-white/30" aria-hidden="true">
      {name.charAt(0)}
    </span>
  );
}

function Items({ menu, onSignOut }: { menu: UserMenuData; onSignOut: () => void }) {
  const item = 'flex min-h-[44px] w-full items-center gap-3 rounded-lg px-3 text-left text-sm font-semibold text-ink transition-colors hover:bg-sky-50 hover:text-brand';
  return (
    <>
      {menu.links.map(({ id, label, href }) => {
        const Icon = ICONS[id];
        return (
          <a key={id} href={href} className={item}>
            {Icon && <Icon className="h-4 w-4 text-ink-muted" aria-hidden="true" />}
            {label}
          </a>
        );
      })}
      <button type="button" onClick={onSignOut} className={`${item} mt-1 border-t border-line-soft`}>
        <LogOut className="h-4 w-4 text-ink-muted" aria-hidden="true" />
        {menu.signOut}
      </button>
    </>
  );
}

/** Round button with a dropdown, for the dark top strip. */
export function UserMenuButton({ menu, onSignOut, className = '' }: { menu: UserMenuData; onSignOut: () => void; className?: string }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointer = (event: PointerEvent) => {
      if (!box.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener('pointerdown', onPointer);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointer);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div
      ref={box} lang="fr" className={`relative ${className}`}
      onBlur={(event) => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <button
        ref={button} type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-label={`${menu.label} ${menu.name}`}
        className="flex items-center gap-1 rounded-full text-slate-300 transition-colors hover:text-white"
      >
        <Initial name={menu.name} />
        <ChevronDown className={`h-3.5 w-3.5 transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>
      {open && (
        <div className="absolute right-0 top-full z-10 mt-2 w-64 rounded-xl border border-line bg-surface p-2 shadow-2xl">
          <div className="mb-1 border-b border-line-soft px-3 pb-2.5 pt-1.5">
            <p className="truncate text-sm font-bold text-heading">{menu.name}</p>
            <p className="text-xs text-ink-muted">{menu.role}</p>
          </div>
          <Items menu={menu} onSignOut={onSignOut} />
        </div>
      )}
    </div>
  );
}

/** The same links, always open, for the phone menu. */
export function UserMenuPanel({ menu, onSignOut }: { menu: UserMenuData; onSignOut: () => void }) {
  return (
    <section lang="fr" aria-label={`${menu.label} ${menu.name}`} className="rounded-xl border border-line bg-soft p-2">
      <div className="mb-1 flex items-center gap-3 px-3 py-1.5">
        <Initial name={menu.name} />
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-heading">{menu.name}</p>
          <p className="text-xs text-ink-muted">{menu.role}</p>
        </div>
      </div>
      <Items menu={menu} onSignOut={onSignOut} />
    </section>
  );
}
