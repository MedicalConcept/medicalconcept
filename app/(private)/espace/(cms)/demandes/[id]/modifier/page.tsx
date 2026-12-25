import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { BackLink } from '@/components/cms/back-link';
import { CmsForm } from '@/components/cms/form';
import { PageHeader } from '@/components/cms/parts';
import { RequestFields } from '@/components/cms/request-fields';
import { requireUser } from '@/lib/auth/session';
import { labelOf } from '@/lib/cms/format';
import { productNames, REQUESTS_PATH } from '@/lib/cms/requests';
import { getPrisma } from '@/lib/db';
import t from '@/locales/fr/cms.json';
import { updateRequest } from '../../actions';

export const metadata: Metadata = { title: t.requests.edit };
export const instant = false;

export default async function EditRequestPage({ params }: { params: Promise<{ id: string }> }) {
  await requireUser('admin');
  const { id } = await params;
  const request = await getPrisma().message.findUnique({ where: { id } });
  if (!request) redirect(REQUESTS_PATH);
  const { fullName, formCategory, source, message } = request;
  const values = {
    fullName, source, message, category: formCategory,
    ...Object.fromEntries((['company', 'phone', 'email', 'profession', 'city', 'device', 'serialNumber'] as const).map((key) => [key, request[key] ?? ''])),
    urgency: labelOf(t.requests.urgencies, request.urgency ?? 'medium'),
    brochureLocale: request.brochureLocale ?? 'fr',
    brochureChannel: request.brochureChannel ?? 'email',
  };
  return (
    <>
      <BackLink href={`${REQUESTS_PATH}/${id}`}>{t.requests.backToOne}</BackLink>
      <PageHeader title={t.requests.edit} intro={`${fullName} · ${request.referenceId}`} />
      <CmsForm action={updateRequest.bind(null, id)} values={values}>
        <RequestFields category={formCategory} original={source === 'website' ? message : undefined} products={await productNames()} isNew={false} />
      </CmsForm>
    </>
  );
}
