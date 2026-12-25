import type { Metadata } from 'next';
import Link from 'next/link';
import { Archive, ArchiveRestore, Eye, Pencil, Plus, Trash2, type LucideIcon, Mail, MailOpen } from 'lucide-react';
import { ActionMenu, MENU_ITEM } from '@/components/cms/action-menu';
import { DeleteButton } from '@/components/cms/delete-button';
import { DataTable, Pagination } from '@/components/cms/data-table';
import { Filters } from '@/components/cms/filters';
import { Badge, PageHeader, Panel } from '@/components/cms/parts';
import { FormCategory, MessageStatus, RequestSource } from '@/generated/prisma/enums';
import { requireUser } from '@/lib/auth/session';
import { BUTTON_PRIMARY } from '@/lib/button-styles';
import { formatDateTime } from '@/lib/cms/format';
import { readList, type SearchParams } from '@/lib/cms/list';
import { idsByPhone, REQUESTS_PATH, STATUS_TONES } from '@/lib/cms/requests';
import { getPrisma } from '@/lib/db';
import t from '@/locales/fr/cms.json';
import { deleteRequest, setStatus } from './actions';

export const metadata: Metadata = { title: t.requests.title };
export const instant = false;

const SEARCHED = ['fullName', 'company', 'email', 'phone', 'referenceId', 'device'] as const;

function ItemText({ icon: Icon, label, help }: { icon: LucideIcon; label: string; help: string }) {
  return (
    <>
      <Icon className="mt-0.5 h-4 w-4 shrink-0 text-ink-muted" aria-hidden="true" />
      <span>
        {label}
        <span className="block text-xs font-normal text-ink-muted">{help}</span>
      </span>
    </>
  );
}

function StatusItem({ id, status, ...text }: { id: string; status: MessageStatus } & React.ComponentProps<typeof ItemText>) {
  return (
    <form action={setStatus}>
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="status" value={status} />
      <input type="hidden" name="stay" value="1" />
      <button type="submit" className={MENU_ITEM}><ItemText {...text} /></button>
    </form>
  );
}

export default async function RequestsPage({ searchParams }: { searchParams: SearchParams }) {
  await requireUser('admin');
  const { text, perPage, pageOf } = await readList(searchParams);
  const q = text('q');
  const category = Object.values(FormCategory).find((value) => value === text('type'));
  const status = Object.values(MessageStatus).find((value) => value === text('statut'));
  const source = Object.values(RequestSource).find((value) => value === text('source'));

  const { message } = getPrisma();
  const where = {
    status: status ?? { not: MessageStatus.archived },
    ...(category && { formCategory: category }),
    ...(source && { source }),
    ...(q && {
      OR: [
        ...SEARCHED.map((field) => ({ [field]: { contains: q, mode: 'insensitive' as const } })),
        { id: { in: await idsByPhone(q) } },
      ],
    }),
  };
  const total = await message.count({ where });
  const { page, skip, take } = pageOf(total);
  const rows = await message.findMany({
    where, orderBy: [{ createdAt: 'desc' }, { id: 'desc' }], skip, take,
    select: { id: true, fullName: true, company: true, formCategory: true, device: true, createdAt: true, status: true, source: true },
  });

  return (
    <>
      <PageHeader title={t.requests.title} intro={t.requests.intro}>
        <Link href={`${REQUESTS_PATH}/nouvelle`} className={`${BUTTON_PRIMARY} shrink-0`}>
          <Plus className="h-4 w-4" aria-hidden="true" />
          {t.requests.new}
        </Link>
      </PageHeader>
      <Panel>
        <Filters
          action={REQUESTS_PATH} perPage={perPage}
          search={{ label: t.requests.search, value: q }}
          choices={[
            { name: 'type', label: t.requests.columns.type, all: t.requests.allTypes, value: category ?? '', options: t.requests.categories },
            { name: 'statut', label: t.requests.columns.status, all: t.requests.notArchived, value: status ?? '', options: t.requests.statuses },
            { name: 'source', label: t.requests.fields.source, all: t.requests.allSources, value: source ?? '', options: t.requests.sources },
          ]}
        />
        <DataTable
          caption={t.requests.title} rows={rows} empty={q || category || status || source ? t.requests.noMatch : t.requests.empty}
          columns={[
            {
              id: 'name', label: t.requests.columns.name,
              render: (row) => (
                <>
                  <Link href={`${REQUESTS_PATH}/${row.id}`} className={`text-brand hover:underline ${row.status === 'unread' ? 'font-bold' : 'font-medium'}`}>
                    {row.fullName}
                  </Link>
                  {row.company && <span className="block text-xs text-ink-muted">{row.company}</span>}
                </>
              ),
            },
            {
              id: 'type', label: t.requests.columns.type,
              render: (row) => (
                <>
                  {t.requests.categories[row.formCategory]}
                  {row.source !== 'website' && <span className="block text-xs text-ink-muted">{t.requests.sources[row.source]}</span>}
                </>
              ),
            },
            { id: 'device', label: t.requests.columns.device, render: (row) => row.device || '–' },
            { id: 'date', label: t.requests.columns.date, className: 'whitespace-nowrap', render: (row) => formatDateTime(row.createdAt) },
            { id: 'status', label: t.requests.columns.status, render: (row) => <Badge tone={STATUS_TONES[row.status]}>{t.requests.statuses[row.status]}</Badge> },
            {
              id: 'actions', label: t.table.actions, hideLabel: true, className: 'justify-end md:w-px',
              render: ({ id, fullName, status: now }) => (
                <ActionMenu name={fullName}>
                  <Link href={`${REQUESTS_PATH}/${id}`} className={MENU_ITEM}>
                    <ItemText icon={Eye} label={t.requests.open} help={t.requests.openHelp} />
                  </Link>
                  <Link href={`${REQUESTS_PATH}/${id}/modifier`} className={MENU_ITEM}>
                    <ItemText icon={Pencil} label={t.requests.editShort} help={t.requests.editHelp} />
                  </Link>
                  {now === 'unread' && <StatusItem id={id} status="read" icon={MailOpen} label={t.requests.markRead} help={t.requests.markReadHelp} />}
                  {now === 'read' && <StatusItem id={id} status="unread" icon={Mail} label={t.requests.markUnread} help={t.requests.markUnreadHelp} />}
                  {now === 'archived'
                    ? <StatusItem id={id} status="read" icon={ArchiveRestore} label={t.requests.restore} help={t.requests.restoreHelp} />
                    : <StatusItem id={id} status="archived" icon={Archive} label={t.requests.archive} help={t.requests.archiveHelp} />}
                  {now === 'archived' && (
                    <DeleteButton
                      action={deleteRequest} fields={{ id, stay: '1' }} className={MENU_ITEM}
                      title={t.requests.deleteTitle.replace('{name}', () => fullName)} text={t.requests.deleteText}
                    >
                      <ItemText icon={Trash2} label={t.form.delete} help={t.requests.deleteHelp} />
                    </DeleteButton>
                  )}
                </ActionMenu>
              ),
            },
          ]}
        />
        <Pagination path={REQUESTS_PATH} filters={{ q, type: category, statut: status, source }} page={page} perPage={perPage} total={total} />
      </Panel>
    </>
  );
}
