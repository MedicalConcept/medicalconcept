'use server';

import { setRequestLocale } from 'next-intl/server';
import { EventPreview } from '@/components/cms/event-preview';
import { ArticlePage } from '@/components/entity/article-page';
import type { AppLocale } from '@/i18n/routing';
import { checkUser } from '@/lib/auth/session';
import { articleFromForm } from '@/lib/cms/articles';
import { withDraft } from '@/lib/cms/content';
import { eventFromForm } from '@/lib/cms/events';
import type { Drawing } from '@/lib/cms/live';
import { getPrisma } from '@/lib/db';
import t from '@/locales/fr/cms.json';

/** Draws the texts of an editor's form with the public page's own components. Nothing is saved. */

export async function drawArticle(id: string, language: AppLocale, form: FormData): Promise<Drawing> {
  const user = await checkUser('editor');
  if (typeof user === 'string') return { problem: t.form[user] };
  const locale = language === 'en' ? 'en' : 'fr';
  const row = await getPrisma().article.findUnique({ where: { id: String(id) } });
  if (!row) return { problem: t.live.failed };
  return { view: <InLanguage locale={locale}><ArticlePage article={await articleFromForm(form, withDraft(row))} locale={locale} /></InLanguage> };
}

export async function drawEvent(id: string, language: AppLocale, form: FormData): Promise<Drawing> {
  const user = await checkUser('editor');
  if (typeof user === 'string') return { problem: t.form[user] };
  const locale = language === 'en' ? 'en' : 'fr';
  const row = await getPrisma().event.findUnique({ where: { id: String(id) } });
  if (!row) return { problem: t.live.failed };
  return { view: <InLanguage locale={locale}><EventPreview event={await eventFromForm(form, withDraft(row))} locale={locale} /></InLanguage> };
}

/** The language must be set while drawing, not in the action itself, to reach the components inside. */
function InLanguage({ locale, children }: { locale: AppLocale; children: React.ReactNode }) {
  setRequestLocale(locale);
  return children;
}
