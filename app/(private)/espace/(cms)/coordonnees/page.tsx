import type { Metadata } from 'next';
import { BilingualField, CmsForm, Field } from '@/components/cms/form';
import { PageHeader, Panel } from '@/components/cms/parts';
import { requireUser } from '@/lib/auth/session';
import { getPrisma } from '@/lib/db';
import t from '@/locales/fr/cms.json';
import { saveContact } from './actions';

export const metadata: Metadata = { title: t.contact.title };
export const instant = false;

export default async function ContactDetailsPage() {
  await requireUser('admin');
  const row = await getPrisma().siteConfig.findUnique({ where: { key: 'contact' } });
  const data = (row?.data ?? {}) as Record<string, string | undefined>;
  const values = {
    phone: data.phoneFormatted || data.phone || '',
    whatsapp: data.whatsappDisplay || data.whatsapp || '',
    ...Object.fromEntries(['email', 'savEmail', 'addressFr', 'addressEn', 'addressShort', 'hoursFr', 'hoursEn'].map((key) => [key, data[key] ?? ''])),
  };
  return (
    <>
      <PageHeader title={t.contact.title} intro={t.contact.intro} />
      <CmsForm action={saveContact} values={values}>
        <Panel title={t.contact.phones}>
          <div className="grid gap-4 md:grid-cols-2">
            <Field name="phone" type="tel" label={t.contact.phone} help={t.contact.phoneHelp} />
            <Field name="whatsapp" type="tel" label={t.contact.whatsapp} help={t.contact.phoneHelp} />
          </div>
        </Panel>
        <Panel title={t.contact.emails} intro={t.contact.emailsHelp}>
          <div className="grid gap-4 md:grid-cols-2">
            <Field name="email" type="email" label={t.contact.email} />
            <Field name="savEmail" type="email" label={t.contact.savEmail} />
          </div>
        </Panel>
        <Panel title={t.contact.place}>
          <div className="space-y-5">
            <BilingualField name="address" label={t.contact.address} rows={2} />
            <Field name="addressShort" label={t.contact.addressShort} help={t.contact.addressShortHelp} />
            <BilingualField name="hours" label={t.contact.hours} rows={2} />
          </div>
        </Panel>
      </CmsForm>
    </>
  );
}
