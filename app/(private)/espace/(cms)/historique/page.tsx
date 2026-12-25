import type { Metadata } from 'next';
import { DataTable, Filters, Pagination } from '@/components/cms/data-table';
import { Badge, PageHeader, Panel, type Tone } from '@/components/cms/parts';
import { AuditStatus } from '@/generated/prisma/enums';
import { requireUser } from '@/lib/auth/session';
import { formatDateTime, labelOf } from '@/lib/cms/format';
import { getPrisma } from '@/lib/db';
import t from '@/locales/fr/cms.json';

export const metadata: Metadata = { title: t.history.title };
export const instant = false;

const PATH = '/espace/historique';
const PER_PAGE = 25;
const TONES: Record<AuditStatus, Tone> = { success: 'good', failure: 'bad', blocked: 'warning' };

export default async function HistoryPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  await requireUser('admin');
  const params = await searchParams;
  const text = (name: string) => (typeof params[name] === 'string' ? params[name].trim().slice(0, 80) : '');
  const q = text('q');
  const status = Object.values(AuditStatus).find((value) => value === text('resultat'));

  const { auditLog } = getPrisma();
  const where = { ...(q && { username: { contains: q, mode: 'insensitive' as const } }), ...(status && { status }) };
  const total = await auditLog.count({ where });
  const pages = Math.max(1, Math.ceil(total / PER_PAGE));
  const page = Math.min(pages, Math.max(1, Math.trunc(Number(text('page'))) || 1));
  const rows = await auditLog.findMany({
    where, orderBy: [{ timestamp: 'desc' }, { id: 'desc' }], skip: (page - 1) * PER_PAGE, take: PER_PAGE,
  });

  return (
    <>
      <PageHeader title={t.history.title} intro={t.history.intro} />
      <Panel>
        <Filters
          action={PATH} active={Boolean(q || status)}
          search={{ label: t.history.search, value: q }}
          choice={{ name: 'resultat', label: t.history.status, all: t.history.allStatuses, value: status ?? '', options: t.history.statuses }}
        />
        <DataTable
          caption={t.history.title} rows={rows} empty={t.history.empty}
          columns={[
            { id: 'date', label: t.history.columns.date, className: 'whitespace-nowrap', render: (row) => formatDateTime(row.timestamp) },
            { id: 'user', label: t.history.columns.user, render: (row) => <span className="font-semibold text-heading">{labelOf(t.history.users, row.username)}</span> },
            { id: 'action', label: t.history.columns.action, render: (row) => labelOf(t.history.actions, row.action) },
            { id: 'details', label: t.history.columns.details, render: (row) => labelOf(t.history.details, row.details ?? '') || '–' },
            { id: 'ip', label: t.history.columns.ip, render: (row) => row.ip.replace('::ffff:', '') || '–' },
            { id: 'status', label: t.history.columns.status, render: (row) => <Badge tone={TONES[row.status]}>{t.history.statuses[row.status]}</Badge> },
          ]}
        />
        <Pagination
          page={page} pages={pages}
          hrefFor={(to) => `${PATH}?${new URLSearchParams({ ...(q && { q }), ...(status && { resultat: status }), page: String(to) })}`}
        />
      </Panel>
    </>
  );
}
