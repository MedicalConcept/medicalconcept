'use server';

import { refresh, updateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import { Prisma } from '@/generated/prisma/client';
import { audit } from '@/lib/auth/request';
import { checkUser, requireUser } from '@/lib/auth/session';
import { CONTENT_TAG } from '@/lib/cache';
import {
  articleColumns, articleData, articleRules, articleValues, ARTICLES_PATH, categoryNames, freeSlug, NEW_CATEGORY, photoFields, PREVIEW_PATH, slugTaken, storedPhotos,
} from '@/lib/cms/articles';
import { cleanTexts, missingDocuments, readShape } from '@/lib/cms/blocks';
import { findPhotos, sameValues, versionOf, withDraft } from '@/lib/cms/content';
import { slugify } from '@/lib/cms/files';
import { oneOf, readForm, type FormState } from '@/lib/cms/form';
import { getPrisma } from '@/lib/db';
import t from '@/locales/fr/cms.json';

const problems = t.form.errors;

/** Only a title: the rest is written in the editor, on a draft that already exists. */
export async function createArticle(_: FormState, form: FormData): Promise<FormState> {
  const { values, errors } = readForm(form, { titleFr: { max: 160 }, titleEn: { max: 160, optional: true }, type: { max: 20, check: oneOf(t.articles.types) } });
  const user = await checkUser('editor');
  if (typeof user === 'string') return { status: user, values };
  if (errors) return { status: 'invalid', errors, values };
  let id: string;
  try {
    const publishedAt = new Date(`${new Date().toISOString().slice(0, 10)}T00:00:00Z`);
    const slugFr = await freeSlug(values.titleFr);
    ({ id } = await getPrisma().article.create({
      data: { titleFr: values.titleFr, titleEn: values.titleEn, type: values.type as 'article', slugFr, slugEn: values.titleEn ? await freeSlug(values.titleEn) : slugFr, publishedAt, status: 'draft', blocks: [{ type: 'text' }] },
    }));
    await audit({ username: user.username, entity: 'article', entityId: id, action: 'ARTICLE_CREATE', details: values.titleFr });
  } catch (error) {
    console.error('Article not created:', error);
    return { status: 'failed', values };
  }
  redirect(`${ARTICLES_PATH}/${id}`);
}

/**
 * Saves a draft or publishes. The changes of a published article wait in its `draft` column:
 * visitors keep seeing the published version until someone publishes them.
 */
export async function saveArticle(id: string, _: FormState, form: FormData): Promise<FormState> {
  const intent = form.get('intent');
  const publish = intent === 'publish';
  const shape = readShape(form);
  cleanTexts(form, shape);
  const { values: typed, errors: found } = readForm(form, articleRules(form, shape, publish));
  const values: Record<string, string> = { ...typed, version: String(form.get('version') ?? '').slice(0, 16) };
  const user = await checkUser('editor');
  if (typeof user === 'string') return { status: user, values };

  try {
    const db = getPrisma();
    const { article, auditLog } = db;
    const row = await article.findUniqueOrThrow({ where: { id: String(id) } });
    const current = withDraft(row);
    const before = articleValues(current);
    if (values.version !== versionOf(before)) return { status: 'conflict', values };

    const chosen = photoFields(values, shape);
    const [categories, photos, others] = await Promise.all([
      categoryNames(), findPhotos(chosen.map(([, url]) => url)),
      article.findMany({ where: { id: { not: row.id } }, select: { slugFr: true, aliases: true } }),
    ]);
    const errors = { ...found };
    const kept = storedPhotos(before);
    for (const [name, url] of chosen) if (!photos.has(url) && !kept.has(url)) errors[name] = problems.photo;
    for (const name of await missingDocuments(values, shape)) errors[name] ??= problems.documentMissing;
    if (values.mainCategory && values.mainCategory !== NEW_CATEGORY && !Object.hasOwn(categories, values.mainCategory)) errors.mainCategory = problems.choice;
    for (const name of ['related1', 'related2', 'related3']) {
      if (!values[name]) continue;
      const other = others.find(({ slugFr, aliases }) => slugFr === values[name] || aliases.includes(values[name]));
      if (other) values[name] = other.slugFr;
      else errors[name] = problems.choice;
    }
    values.slugFr = values.slugFr ? slugify(values.slugFr) : await freeSlug(values.titleFr || 'article', row.id);
    values.slugEn = values.slugEn ? slugify(values.slugEn) : values.titleEn ? await freeSlug(values.titleEn, row.id) : values.slugFr;
    for (const name of ['slugFr', 'slugEn']) if (await slugTaken(values[name], row.id)) errors[name] = problems.slugTaken;
    if (Object.keys(errors).length) return { status: 'invalid', errors, values };

    const isLive = row.status === 'published';
    const preview = intent === 'preview' ? `${PREVIEW_PATH}/articles/${row.id}` : undefined;
    const same = sameValues(values, before);
    if (same && (publish ? isLive && !row.draft : true)) return preview ? { status: 'saved', values, preview, message: t.form.draftSaved } : { status: 'unchanged', values };

    const { data, unknown } = await articleData(values, shape, current, categories, photos);
    if (unknown.length) return { status: 'invalid', errors: Object.fromEntries(unknown.map((name) => [name, problems.instagramUnknown])), values };
    /** Its address may be known outside: on the site now, or before it was taken down. */
    const wasLive = isLive || (await auditLog.count({ where: { entityId: row.id, action: 'ARTICLE_UNPUBLISH' } })) > 0;
    const saved = await db.$transaction(async (tx) => {
      const where = { id: row.id, updatedAt: row.updatedAt };
      if (!publish && isLive) return (await tx.article.updateMany({ where, data: { draft: data as unknown as Prisma.InputJsonObject } })).count;
      const { count } = await tx.article.updateMany({
        where,
        data: {
          ...articleColumns(data), draft: Prisma.DbNull,
          ...(publish && { status: 'published' as const, deletedAt: null }),
          // Links and search results that use the old address keep working.
          ...(wasLive && { aliases: [...new Set([...row.aliases, row.slugFr, row.slugEn])].filter((slug) => slug !== data.slugFr && slug !== data.slugEn) }),
        },
      });
      if (count && publish && row.slugFr !== data.slugFr) {
        for (const other of await tx.article.findMany({ where: { relatedSlugs: { has: row.slugFr } }, select: { id: true, relatedSlugs: true } })) {
          await tx.article.update({ where: { id: other.id }, data: { relatedSlugs: other.relatedSlugs.map((slug) => (slug === row.slugFr ? data.slugFr : slug)) } });
        }
      }
      return count;
    });
    if (!saved) return { status: 'conflict', values };
    await audit({ username: user.username, entity: 'article', entityId: row.id, action: publish ? 'ARTICLE_PUBLISH' : 'ARTICLE_DRAFT', details: data.titleFr });

    values.version = versionOf(articleValues(withDraft(await article.findUniqueOrThrow({ where: { id: row.id } }))));
    if (publish) updateTag(CONTENT_TAG);
    refresh();
    return { status: 'saved', values, preview, message: publish ? t.form.published : t.form.draftSaved };
  } catch (error) {
    console.error('Article not saved:', error);
    return { status: 'failed', values };
  }
}

const find = (form: FormData) => getPrisma().article.findUnique({ where: { id: String(form.get('id')) } });

export async function unpublishArticle(form: FormData) {
  const user = await requireUser('editor');
  const row = await find(form);
  if (row?.status === 'published') {
    await getPrisma().article.updateMany({ where: { id: row.id }, data: { status: 'draft' } });
    await audit({ username: user.username, entity: 'article', entityId: row.id, action: 'ARTICLE_UNPUBLISH', details: row.titleFr });
    updateTag(CONTENT_TAG);
  }
  refresh();
}

/** Back to the published version. */
export async function discardArticle(form: FormData) {
  const user = await requireUser('editor');
  const row = await find(form);
  if (row?.draft && row.status === 'published') {
    await getPrisma().article.updateMany({ where: { id: row.id }, data: { draft: Prisma.DbNull } });
    await audit({ username: user.username, entity: 'article', entityId: row.id, action: 'ARTICLE_DISCARD', details: row.titleFr });
  }
  // Not the editor: its form would still hold the abandoned texts.
  redirect(ARTICLES_PATH);
}

/** The large article of the blog's home page. */
export async function setLeadArticle(form: FormData) {
  const user = await requireUser('editor');
  const row = await find(form);
  if (row?.status === 'published' && row.type === 'article') {
    const data = { leadId: row.id };
    await getPrisma().siteConfig.upsert({ where: { key: 'blog' }, create: { key: 'blog', data }, update: { data } });
    await audit({ username: user.username, entity: 'article', entityId: row.id, action: 'ARTICLE_LEAD', details: row.titleFr });
    updateTag(CONTENT_TAG);
  }
  refresh();
}

/** Permanent, and only for what is no longer on the site. */
export async function deleteArticle(form: FormData) {
  const user = await requireUser('editor');
  const row = await find(form);
  if (row && (await getPrisma().article.deleteMany({ where: { id: row.id, status: { not: 'published' } } })).count) {
    await audit({ username: user.username, entity: 'article', entityId: row.id, action: 'ARTICLE_DELETE', details: row.titleFr });
  }
  redirect(ARTICLES_PATH);
}
