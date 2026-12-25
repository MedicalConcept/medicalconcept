'use client';

import { useState } from 'react';
import { Field, SelectField } from '@/components/cms/form';
import { Panel } from '@/components/cms/parts';
import { SAV_URGENCIES } from '@/lib/validation/sav-rules';
import t from '@/locales/fr/cms.json';

const { fields, form } = t.requests;
const urgencies = Object.fromEntries(SAV_URGENCIES.map((value) => [value, value]));

/** The fields of a request. What a visitor wrote on the website is shown, but can't be changed. */
export function RequestFields({ category: initial, original, products, isNew }: {
  category: string;
  /** The visitor's message, for a request sent from the website. */
  original?: string;
  products: string[];
  isNew: boolean;
}) {
  const [category, setCategory] = useState(initial);
  return (
    <>
      <Panel title={form.who}>
        <div className="grid gap-4 md:grid-cols-2">
          <Field name="fullName" label={fields.name} />
          <Field name="company" label={fields.company} optional />
          <Field name="phone" type="tel" label={fields.phone} help={form.phoneOrEmail} />
          <Field name="email" type="email" label={fields.email} optional />
          <Field name="profession" label={fields.profession} optional />
          <Field name="city" label={fields.city} optional />
        </div>
      </Panel>
      <Panel title={form.what}>
        <div className="grid gap-4 md:grid-cols-2">
          <SelectField name="category" label={fields.category} options={t.requests.categories} onValue={setCategory} />
          {original === undefined && <SelectField name="source" label={fields.source} options={t.requests.teamSources} />}
          <Field name="device" label={fields.device} suggestions={products} optional />
          {category === 'SAV' && (
            <>
              <Field name="serialNumber" label={fields.serialNumber} optional />
              <SelectField name="urgency" label={fields.urgency} options={urgencies} />
            </>
          )}
          {category === 'BROCHURE' && (
            <>
              <SelectField name="brochureLocale" label={fields.brochureLocale} options={t.requests.languages} />
              <SelectField name="brochureChannel" label={fields.brochureChannel} options={t.requests.channels} />
            </>
          )}
        </div>
        <div className="mt-4 space-y-4">
          {original === undefined
            ? <Field name="message" label={form.message} rows={5} optional />
            : (
              <div>
                <p className="mb-1.5 text-sm font-semibold text-heading">{fields.message}</p>
                <p className="whitespace-pre-wrap break-words rounded-lg bg-soft p-3.5 text-base text-ink">{original || t.requests.noMessage}</p>
                <p className="mt-1 text-xs text-ink-muted">{form.locked}</p>
              </div>
            )}
          {isNew && <Field name="notes" label={t.requests.notes} help={t.requests.notesHelp} rows={3} optional />}
        </div>
      </Panel>
    </>
  );
}
