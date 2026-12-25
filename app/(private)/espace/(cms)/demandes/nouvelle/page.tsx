import type { Metadata } from 'next';
import { BackLink } from '@/components/cms/back-link';
import { CmsForm } from '@/components/cms/form';
import { PageHeader } from '@/components/cms/parts';
import { RequestFields } from '@/components/cms/request-fields';
import { requireUser } from '@/lib/auth/session';
import { productNames, REQUESTS_PATH } from '@/lib/cms/requests';
import t from '@/locales/fr/cms.json';
import { createRequest } from '../actions';

export const metadata: Metadata = { title: t.requests.new };
export const instant = false;

const START = { category: 'CONTACT', source: 'phone', urgency: 'Moyenne', brochureLocale: 'fr', brochureChannel: 'email' };

export default async function NewRequestPage() {
  await requireUser('admin');
  return (
    <>
      <BackLink href={REQUESTS_PATH}>{t.requests.back}</BackLink>
      <PageHeader title={t.requests.new} intro={t.requests.form.intro} />
      <CmsForm action={createRequest} values={START}>
        <RequestFields category={START.category} products={await productNames()} isNew />
      </CmsForm>
    </>
  );
}
