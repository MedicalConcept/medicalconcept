import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ChevronDown, Download, Printer } from 'lucide-react';
import { BackLink } from '@/components/cms/back-link';
import { DeleteButton } from '@/components/cms/delete-button';
import { CmsForm, Field } from '@/components/cms/form';
import { MarkRead } from '@/components/cms/mark-read';
import { Badge, PageHeader, Panel } from '@/components/cms/parts';
import { PreviewPdf, PrintPdf } from '@/components/cms/pdf-actions';
import { ReplyBox } from '@/components/cms/reply-box';
import type { MessageStatus } from '@/generated/prisma/enums';
import { requireUser } from '@/lib/auth/session';
import { BUTTON_SECONDARY } from '@/lib/button-styles';
import { brochuresFor, type Brochure } from '@/lib/cms/brochures';
import { formatDateTime, labelOf } from '@/lib/cms/format';
import { REQUESTS_PATH, STATUS_TONES, whatsappDigits } from '@/lib/cms/requests';
import { getPrisma } from '@/lib/db';
import t from '@/locales/fr/cms.json';
import { deleteRequest, markRead, saveNotes, setStatus } from '../actions';

export const metadata: Metadata = { title: t.requests.one };
export const instant = false;

function StatusButton({ id, status, label }: { id: string; status: MessageStatus; label: string }) {
  return (
    <form action={setStatus} className="flex-1">
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="status" value={status} />
      <button type="submit" className={`${BUTTON_SECONDARY} w-full whitespace-nowrap !px-4`}>{label}</button>
    </form>
  );
}

const FILE_BUTTON = 'flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-ink-soft transition-colors hover:bg-soft hover:text-brand disabled:opacity-60';

/** The name shows the PDF; the icons download and print it. */
function BrochureList({ items }: { items: Brochure[] }) {
  return (
    <ul className="divide-y divide-line-soft">
      {items.map(({ id, label, locale }) => {
        const url = `/api/brochures/${id}`;
        const name = `${label} (${labelOf(t.requests.languages, locale)})`;
        return (
          <li key={id} className="flex items-center gap-1 py-1.5 text-sm">
            <PreviewPdf url={url} name={name} className="mr-auto flex min-h-[44px] min-w-0 items-center text-left font-semibold text-brand hover:underline">
              {name}
            </PreviewPdf>
            <a href={url} download title={t.brochures.download} aria-label={`${t.brochures.download} ${name}`} className={FILE_BUTTON}>
              <Download className="h-[18px] w-[18px]" aria-hidden="true" />
            </a>
            <PrintPdf url={url} label={`${t.brochures.print} ${name}`} className={FILE_BUTTON}>
              <Printer className="h-[18px] w-[18px]" aria-hidden="true" />
            </PrintPdf>
          </li>
        );
      })}
    </ul>
  );
}

export default async function RequestPage({ params }: { params: Promise<{ id: string }> }) {
  await requireUser('admin');
  const { id } = await params;
  const request = await getPrisma().message.findUnique({ where: { id } });
  if (!request) redirect(REQUESTS_PATH);

  const isBrochure = request.formCategory === 'BROCHURE';
  const locale = request.brochureLocale === 'en' ? 'en' : 'fr';
  const brochures = isBrochure ? await brochuresFor(request.device, locale) : null;
  const file = request.attachmentMeta as { name?: string; size?: number } | null;
  const { fields } = t.requests;
  const details: [string, React.ReactNode][] = [
    [fields.phone, request.phone && <a href={`tel:${request.phone.replace(/[^+\d]/g, '')}`} className="font-semibold text-brand hover:underline">{request.phone}</a>],
    [fields.email, request.email],
    [fields.company, request.company],
    [fields.source, request.source !== 'website' && t.requests.sources[request.source]],
    [fields.createdBy, request.createdBy],
    [fields.profession, request.profession],
    [fields.city, request.city],
    [fields.device, request.device],
    [fields.serialNumber, request.serialNumber],
    [fields.urgency, request.urgency && labelOf(t.requests.urgencies, request.urgency)],
    [fields.brochureLocale, isBrochure && t.requests.languages[locale]],
    [fields.brochureChannel, request.brochureChannel && labelOf(t.requests.channels, request.brochureChannel)],
    [fields.attachment, file?.name && (
      <>
        {file.name}{file.size ? ` (${(file.size / 1024 / 1024).toLocaleString('fr-FR', { maximumFractionDigits: 1, minimumFractionDigits: 1 })} Mo)` : ''}
        <span className="block text-xs text-ink-muted">{request.smtpDelivered ? t.requests.fileSent : t.requests.fileLost}</span>
      </>
    )],
  ];
  const known = { name: request.fullName, device: request.device ?? '', reference: request.referenceId };
  const fill = (text: string) => text.replace(/\{(name|device|reference)\}/g, (_, key: keyof typeof known) => known[key]);
  const { subject, messages } = t.requests.reply;
  // A brochure request always names a product, except when the visitor left the field empty.
  const template = isBrochure && !request.device ? 'BROCHURE_ANY' : request.formCategory;

  return (
    <>
      {request.status === 'unread' && <MarkRead action={markRead.bind(null, id)} />}
      <BackLink href={REQUESTS_PATH}>{t.requests.back}</BackLink>
      <PageHeader title={request.fullName} intro={`${t.requests.categories[request.formCategory]} · ${formatDateTime(request.createdAt)} · ${request.referenceId}`}>
        <div className="flex shrink-0 flex-wrap gap-3">
          <Link href={`${REQUESTS_PATH}/${id}/modifier`} className={`${BUTTON_SECONDARY} flex-1 !px-4`}>{t.requests.editShort}</Link>
          {request.status === 'archived'
            ? (
              <>
                <StatusButton id={id} status="read" label={t.requests.restore} />
                <DeleteButton
                  action={deleteRequest} fields={{ id }} className={`${BUTTON_SECONDARY} flex-1 !px-4`}
                  title={t.requests.deleteTitle.replace('{name}', () => request.fullName)} text={t.requests.deleteText}
                >
                  {t.form.delete}
                </DeleteButton>
              </>
            )
            : (
              <>
                <StatusButton id={id} status="unread" label={t.requests.markUnread} />
                <StatusButton id={id} status="archived" label={t.requests.archive} />
              </>
            )}
        </div>
      </PageHeader>
      <div className="grid items-start gap-5 xl:grid-cols-[3fr_2fr] xl:grid-rows-[auto_1fr]">
        <Panel
          title={t.requests.one}
          action={request.status === 'archived' && <Badge tone={STATUS_TONES.archived}>{t.requests.statuses.archived}</Badge>}
        >
          <dl className="divide-y divide-line-soft text-sm">
            {details.filter(([, value]) => value).map(([label, value]) => (
              <div key={label} className="grid gap-1 py-2.5 sm:grid-cols-[11rem_1fr] sm:gap-4">
                <dt className="text-ink-muted">{label}</dt>
                <dd className="min-w-0 break-words text-ink-strong">{value}</dd>
              </div>
            ))}
          </dl>
          <h3 className="mb-2 mt-5 text-sm font-bold text-heading">{fields.message}</h3>
          <p className="whitespace-pre-wrap break-words text-base text-ink">{request.message || t.requests.noMessage}</p>
          {request.source === 'website' && !request.smtpDelivered && <p className="mt-5 text-xs text-ink-muted">{t.requests.notNotified}</p>}
        </Panel>
        <div className="min-w-0 space-y-5 xl:row-span-2">
          {brochures && (
            <Panel title={t.requests.brochure.title} intro={t.requests.brochure.help}>
              {!brochures.matches.length && <p className="text-sm text-ink">{t.requests.brochure.none}</p>}
              {brochures.matches.length > 0 && !brochures.matches.some((item) => item.locale === locale) && (
                <p className="mb-2 rounded-lg bg-amber-50 p-3 text-sm font-semibold text-amber-900">{t.requests.brochure.otherLanguage[locale]}</p>
              )}
              <BrochureList items={brochures.matches} />
              {brochures.others.length > 0 && (
                <details className="group mt-3">
                  <summary className="flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-3 text-sm font-semibold text-ink-soft hover:text-brand [&::-webkit-details-marker]:hidden">
                    {t.requests.brochure.others}
                    <ChevronDown className="h-[18px] w-[18px] transition-transform group-open:rotate-180 motion-reduce:transition-none" aria-hidden="true" />
                  </summary>
                  <BrochureList items={brochures.others} />
                </details>
              )}
            </Panel>
          )}
          <Panel title={t.requests.reply.title}>
            <ReplyBox
              // Prepared again when the request is edited.
              key={`${locale} ${fill(messages.fr[template])}`}
              email={request.email} whatsapp={whatsappDigits(request.phone)} locale={locale}
              subjects={{ fr: fill(subject.fr), en: fill(subject.en) }}
              messages={{ fr: fill(messages.fr[template]), en: fill(messages.en[template]) }}
            />
          </Panel>
        </div>
        <Panel title={t.requests.notes} intro={t.requests.notesHelp}>
          <CmsForm action={saveNotes.bind(null, id)} values={{ notes: request.adminNotes ?? '' }} savedText={t.requests.notesSaved} inline>
            <Field name="notes" label={t.requests.notesLabel} rows={4} optional />
          </CmsForm>
        </Panel>
      </div>
    </>
  );
}
