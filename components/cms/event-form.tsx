'use client';

import type { FormState } from '@/lib/cms/form';
import t from '@/locales/fr/cms.json';
import { DurationReminder } from './duration-reminder';
import { BilingualField, CmsForm, Field, HiddenField, SelectField } from './form';
import { Panel } from './parts';
import { PhotoField } from './photo-field';

const { fields, panels, intros } = t.events;

export function EventForm({ action, values, brands, links, preview }: {
  action: (state: FormState, form: FormData) => Promise<FormState>;
  values: Record<string, string>;
  brands: string[];
  links: string[];
  /** Address of the live preview. */
  preview: string;
}) {
  return (
    <CmsForm action={action} values={values} preview={preview}>
      <HiddenField name="version" />
      <Panel title={panels.main}>
        <div className="space-y-5">
          <BilingualField name="title" label={fields.title} />
          <BilingualField name="type" label={fields.type} help={fields.typeHelp} />
          <div className="grid gap-4 @2xl:grid-cols-3">
            <Field name="dateStart" type="date" label={fields.dateStart} />
            <Field name="dateEnd" type="date" label={fields.dateEnd} help={fields.dateEndHelp} optional />
            <Field name="startTime" type="time" label={fields.startTime} help={fields.startTimeHelp} optional />
          </div>
          <BilingualField name="description" label={fields.description} rows={6} />
        </div>
      </Panel>
      <Panel title={panels.practical}>
        <div className="space-y-5">
          <BilingualField name="location" label={fields.location} optional />
          <div>
            <BilingualField name="duration" label={fields.duration} help={fields.durationHelp} optional />
            <DurationReminder values={values} />
          </div>
          <div className="grid gap-4 @2xl:grid-cols-3">
            <Field name="instructor" label={fields.instructor} optional />
            <Field name="seatsLeft" label={fields.seatsLeft} help={fields.seatsHelp} optional />
            <SelectField name="brandRelated" label={fields.brand} options={{ '': fields.noBrand, ...Object.fromEntries(brands.map((name) => [name, name])) }} />
          </div>
        </div>
      </Panel>
      <Panel title={panels.photo} intro={intros.photo}>
        <div className="space-y-5">
          <PhotoField name="photo" label={panels.photo} />
          <BilingualField name="imageAlt" label={fields.imageAlt} optional />
        </div>
      </Panel>
      <Panel title={panels.button} intro={intros.button}>
        <div className="space-y-5">
          <BilingualField name="ctaLabel" label={fields.ctaLabel} optional />
          <Field name="ctaUrl" label={fields.ctaUrl} help={t.articles.fields.linkHelp} suggestions={links} optional />
        </div>
      </Panel>
    </CmsForm>
  );
}
