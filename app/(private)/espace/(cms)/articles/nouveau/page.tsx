import type { Metadata } from 'next';
import { BackLink } from '@/components/cms/back-link';
import { BilingualField, CmsForm, SelectField } from '@/components/cms/form';
import { PageHeader, Panel } from '@/components/cms/parts';
import { requireUser } from '@/lib/auth/session';
import { ARTICLES_PATH } from '@/lib/cms/articles';
import t from '@/locales/fr/cms.json';
import { createArticle } from '../actions';

export const metadata: Metadata = { title: t.articles.new };
export const instant = false;

export default async function NewArticlePage() {
  await requireUser('editor');
  return (
    <>
      <BackLink href={ARTICLES_PATH}>{t.articles.back}</BackLink>
      <PageHeader title={t.articles.new} intro={t.articles.newIntro} />
      <Panel>
        <CmsForm action={createArticle} values={{ type: 'article' }} saveText={t.articles.create} inline>
          <BilingualField name="title" label={t.articles.fields.title} />
          <div className="grid gap-4 md:grid-cols-2"><SelectField name="type" label={t.articles.fields.type} options={t.articles.types} /></div>
        </CmsForm>
      </Panel>
    </>
  );
}
