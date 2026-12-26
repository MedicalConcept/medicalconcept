'use client';

import { useState } from 'react';
import type { FormState } from '@/lib/cms/form';
import t from '@/locales/fr/cms.json';
import { ArticleBlocksField } from './article-blocks-field';
import { Choices, Toggle } from './choices';
import { BilingualField, CmsForm, Field, FieldGroup, HiddenField, SelectField } from './form';
import { Panel } from './parts';
import { PhotoField } from './photo-field';

const { fields, panels, intros } = t.articles;
/** Same value as NEW_CATEGORY on the server. */
const NEW = '+';

export function ArticleForm({ action, values, categories, related, links, preview }: {
  action: (state: FormState, form: FormData) => Promise<FormState>;
  values: Record<string, string>;
  categories: string[];
  /** Titles of the other articles, by address. */
  related: Record<string, string>;
  links: string[];
  /** Address of the live preview. */
  preview: string;
}) {
  const [category, setCategory] = useState(values.mainCategory);
  return (
    <CmsForm action={action} values={values} preview={preview}>
      <HiddenField name="version" />
      <Panel title={panels.main}>
        <div className="space-y-5">
          <div className="grid gap-4 @md:grid-cols-2">
            <SelectField name="type" label={fields.type} options={t.articles.types} />
            <Field name="date" label={fields.date} type="date" />
          </div>
          <BilingualField name="title" label={fields.title} />
          <BilingualField name="subtitle" label={fields.subtitle} help={fields.subtitleHelp} rows={3} />
        </div>
      </Panel>
      <Panel title={panels.photo}>
        <div className="space-y-5">
          <PhotoField name="photo" label={fields.galleryPhoto} help={fields.photoHelp} />
          <BilingualField name="imageAlt" label={fields.imageAlt} help={fields.imageAltHelp} optional />
        </div>
      </Panel>
      <Panel title={panels.content}>
        <ArticleBlocksField links={links} />
      </Panel>
      <Panel title={panels.classify}>
        <div className="space-y-5">
          <div className="grid gap-4 @2xl:grid-cols-2">
            <SelectField
              name="mainCategory" label={fields.mainCategory} onValue={setCategory}
              options={{ '': fields.choose, ...Object.fromEntries(categories.map((name) => [name, name])), [NEW]: `${fields.newCategory}…` }}
            />
          </div>
          {category === NEW && <BilingualField name="newCategory" label={fields.newCategoryName} />}
          <Choices name="otherCategories" label={fields.otherCategories} options={categories.filter((name) => name !== category)} />
          <BilingualField name="tags" label={fields.tags} help={fields.tagsHelp} rows={5} optional />
          <div className="grid gap-4 @2xl:grid-cols-3">
            {[1, 2, 3].map((index) => <SelectField key={index} name={`related${index}`} label={`${fields.related} (${index})`} options={{ '': fields.none, ...related }} />)}
          </div>
          <Toggle name="featured" label={fields.featured} help={fields.featuredHelp} />
        </div>
      </Panel>
      <FieldGroup title={panels.end} intro={intros.end}>
        <BilingualField name="bannerTitle" label={fields.bannerTitle} optional />
        <BilingualField name="bannerDescription" label={fields.description} rows={3} optional />
        <BilingualField name="bannerButtonText" label={fields.buttonText} optional />
        <Field name="bannerButtonUrl" label={fields.linkUrl} help={fields.linkHelp} suggestions={links} optional />
        <BilingualField name="bannerWhatsappMsg" label={fields.whatsappMsg} optional />
      </FieldGroup>
      <FieldGroup title={panels.details} intro={intros.details}>
        <BilingualField name="meta" label={fields.meta} help={fields.metaHelp} optional />
        <BilingualField name="badge" label={fields.badge} optional />
        <BilingualField name="sidebarTitle" label={fields.sidebarTitle} optional />
      </FieldGroup>
      <FieldGroup title={panels.seo} intro={intros.seo}>
        <BilingualField name="seoTitle" label={fields.seoTitle} optional />
        <BilingualField name="seoDescription" label={fields.seoDescription} rows={3} optional />
        <PhotoField name="ogImage" label={fields.ogImage} help={fields.ogImageHelp} />
        <div className="grid gap-4 @2xl:grid-cols-2">
          <Field name="slugFr" label={fields.slugFr} help={fields.slugHelp} optional />
          <Field name="slugEn" label={fields.slugEn} help={fields.slugHelp} optional />
        </div>
      </FieldGroup>
    </CmsForm>
  );
}
