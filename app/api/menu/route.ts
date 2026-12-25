import { endSession, getCurrentUser } from '@/lib/auth/session';
import { audit } from '@/lib/auth/request';
import t from '@/locales/fr/account.json';

const headers = { 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex' };
const nothing = () => new Response(null, { status: 204, headers });

/** Texts and addresses come from here, so the public site's code never mentions the private area. */
export async function GET() {
  const user = await getCurrentUser();
  if (!user) return nothing();
  return Response.json(
    {
      name: user.username,
      role: t.roles[user.role],
      label: t.menu.label,
      links: [
        { id: 'home', label: t.menu.space, href: '/espace' },
        { id: 'password', label: t.menu.changePassword, href: '/espace/mot-de-passe' },
      ],
      signOut: t.menu.logout,
    },
    { headers },
  );
}

/** Signs out. Another site cannot call this: browsers refuse cross-site DELETE requests and keep the cookie back. */
export async function DELETE() {
  const user = await getCurrentUser();
  await endSession();
  if (user) await audit({ username: user.username, action: 'LOGOUT' });
  return nothing();
}
