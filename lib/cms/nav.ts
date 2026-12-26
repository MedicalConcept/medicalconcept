import type { UserRole } from '@/generated/prisma/enums';
import { hasRole } from '@/lib/auth/roles';
import t from '@/locales/fr/cms.json';

type ItemId = keyof typeof t.nav.items;
type GroupId = keyof typeof t.nav.groups;

/** `href` is missing until the page exists. `role` only hides the link: each page checks the role itself. */
const MENU: { group: GroupId; items: { id: ItemId; href?: string; role?: UserRole }[] }[] = [
  { group: 'main', items: [{ id: 'dashboard', href: '/espace' }, { id: 'requests', href: '/espace/demandes', role: 'admin' }] },
  {
    group: 'content',
    items: [
      { id: 'articles', href: '/espace/articles' }, { id: 'events', href: '/espace/evenements' }, { id: 'brands' }, { id: 'products' },
      { id: 'professions' }, { id: 'testimonials' }, { id: 'media', href: '/espace/mediatheque' },
      { id: 'brochures', href: '/espace/brochures', role: 'admin' }, { id: 'pages' },
    ],
  },
  {
    group: 'settings',
    items: [
      { id: 'contact', href: '/espace/coordonnees', role: 'admin' },
      { id: 'accounts', role: 'superadmin' },
      { id: 'history', href: '/espace/historique', role: 'admin' },
    ],
  },
];

export interface NavGroup {
  id: GroupId;
  label: string;
  items: { id: ItemId; label: string; href?: string; count?: number }[];
}

/** `counts` shows a number next to an item, such as the unread requests. */
export function menuFor(role: UserRole, counts: Partial<Record<ItemId, number>> = {}): NavGroup[] {
  return MENU.map(({ group, items }) => ({
    id: group,
    label: t.nav.groups[group],
    items: items
      .filter((item) => hasRole(role, item.role ?? 'editor'))
      .map(({ id, href }) => ({ id, href, label: t.nav.items[id], count: counts[id] })),
  })).filter(({ items }) => items.length);
}
