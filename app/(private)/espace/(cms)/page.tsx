import type { Metadata } from 'next';
import Link from 'next/link';
import { TriangleAlert } from 'lucide-react';
import { DataTable } from '@/components/cms/data-table';
import { Badge, PageHeader, Panel } from '@/components/cms/parts';
import { hasRole } from '@/lib/auth/roles';
import { requireUser } from '@/lib/auth/session';
import { formatDateTime, labelOf } from '@/lib/cms/format';
import { countUnread, REQUESTS_PATH, STATUS_TONES } from '@/lib/cms/requests';
import { getPrisma } from '@/lib/db';
import { getEventsTimeline } from '@/lib/events';
import t from '@/locales/fr/cms.json';

export const metadata: Metadata = { title: t.nav.items.dashboard };
export const instant = false;

export default async function DashboardPage() {
  const user = await requireUser();
  // Requests hold visitors' names: administrators only, until the team decides who handles them.
  const isAdmin = hasRole(user.role, 'admin');
  const prisma = getPrisma();
  const [articles, { upcoming }, brands, products, unread, requests, activity] = await Promise.all([
    prisma.article.count({ where: { status: 'published', deletedAt: null } }),
    getEventsTimeline(),
    prisma.brand.count({ where: { active: true } }),
    prisma.product.count({ where: { status: 'published', deletedAt: null } }),
    isAdmin ? countUnread() : null,
    isAdmin
      ? prisma.message.findMany({
          where: { status: { not: 'archived' } },
          orderBy: { createdAt: 'desc' }, take: 5,
          select: { id: true, fullName: true, formCategory: true, createdAt: true, status: true },
        })
      : null,
    isAdmin ? prisma.auditLog.findMany({ orderBy: { timestamp: 'desc' }, take: 6 }) : null,
  ]);
  const counts = [
    ...(unread === null ? [] : [{ label: t.dashboard.counts.unread, value: unread }]),
    { label: t.dashboard.counts.articles, value: articles },
    { label: t.dashboard.counts.events, value: upcoming.length },
    { label: t.dashboard.counts.brands, value: brands },
    { label: t.dashboard.counts.products, value: products },
  ];

  return (
    <>
      <PageHeader title={`${t.dashboard.welcome} ${user.username}`} intro={t.dashboard.intro} />
      {isAdmin && !process.env.SMTP_PASS?.trim() && (
        <p className="mb-5 flex items-start gap-3 rounded-xl bg-amber-50 p-4 text-sm font-semibold text-amber-900">
          <TriangleAlert className="mt-px h-5 w-5 shrink-0" aria-hidden="true" />
          {t.dashboard.noMail}
        </p>
      )}
      <dl className="mb-5 grid grid-cols-2 gap-px overflow-hidden rounded-2xl border border-line bg-line shadow-xs sm:flex">
        {counts.map(({ label, value }) => (
          <div key={label} className="flex flex-1 flex-col-reverse justify-end bg-surface p-4 max-sm:last:odd:col-span-2 sm:p-5">
            <dt className="mt-1 text-sm text-ink-soft">{label}</dt>
            <dd className="font-display text-3xl font-bold tabular-nums text-heading">{value}</dd>
          </div>
        ))}
      </dl>
      {requests && activity && (
        <div className="grid gap-5 xl:grid-cols-[3fr_2fr]">
          <Panel
            title={t.dashboard.recentRequests}
            action={<Link href={REQUESTS_PATH} className="shrink-0 text-sm font-semibold text-brand hover:underline">{t.dashboard.seeAll}</Link>}
          >
            <DataTable
              caption={t.dashboard.recentRequests} rows={requests} empty={t.dashboard.noRequests}
              columns={[
                { id: 'name', label: t.requests.columns.name, render: (row) => <Link href={`${REQUESTS_PATH}/${row.id}`} className={`text-brand hover:underline ${row.status === 'unread' ? 'font-bold' : 'font-medium'}`}>{row.fullName}</Link> },
                { id: 'type', label: t.requests.columns.type, render: (row) => t.requests.categories[row.formCategory] },
                { id: 'date', label: t.requests.columns.date, render: (row) => formatDateTime(row.createdAt) },
                { id: 'status', label: t.requests.columns.status, render: (row) => <Badge tone={STATUS_TONES[row.status]}>{t.requests.statuses[row.status]}</Badge> },
              ]}
            />
          </Panel>
          <Panel
            title={t.dashboard.recentActivity}
            action={<Link href="/espace/historique" className="text-sm font-semibold text-brand hover:underline">{t.dashboard.seeAll}</Link>}
          >
            <ul className="divide-y divide-line-soft text-sm">
              {activity.map((entry) => (
                <li key={entry.id} className="flex items-baseline justify-between gap-4 py-2.5">
                  <span className="min-w-0 text-ink">
                    {labelOf(t.history.actions, entry.action)}
                    <span className="text-ink-muted"> · {labelOf(t.history.users, entry.username)}</span>
                    {entry.status !== 'success' && <span className="text-rose-700"> · {t.history.statuses[entry.status]}</span>}
                  </span>
                  <time dateTime={entry.timestamp.toISOString()} className="shrink-0 text-xs text-ink-muted">{formatDateTime(entry.timestamp)}</time>
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      )}
    </>
  );
}
