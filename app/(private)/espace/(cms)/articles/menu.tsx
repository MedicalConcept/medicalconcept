import Link from 'next/link';
import { ExternalLink, EyeOff, Eye, Maximize2, Pencil, Trash2, Undo2 } from 'lucide-react';
import type { Article } from '@/generated/prisma/client';
import { ActionMenu, MENU_ITEM } from '@/components/cms/action-menu';
import { DeleteButton } from '@/components/cms/delete-button';
import { MenuText } from '@/components/cms/parts';
import { ARTICLES_PATH, PREVIEW_PATH } from '@/lib/cms/articles';
import { entityUrl } from '@/lib/i18n/paths';
import t from '@/locales/fr/cms.json';
import { deleteArticle, discardArticle, setLeadArticle, unpublishArticle } from './actions';

const texts = t.articles;

/** Everything that can be done with an article, in the list and in its editor. */
export function ArticleMenu({ article, isLead, inEditor = false }: { article: Pick<Article, 'id' | 'type' | 'status' | 'draft' | 'titleFr' | 'slugFr' | 'slugEn'>; isLead: boolean; inEditor?: boolean }) {
  const { id, titleFr } = article;
  const isLive = article.status === 'published';
  const named = (text: string) => text.replace('{name}', () => titleFr);
  return (
    <ActionMenu name={titleFr}>
      {!inEditor && (
        <>
          <Link href={`${ARTICLES_PATH}/${id}`} className={MENU_ITEM}><MenuText icon={Pencil} label={texts.edit} help={texts.editHelp} /></Link>
          <a href={`${PREVIEW_PATH}/articles/${id}`} target="_blank" className={MENU_ITEM}><MenuText icon={Eye} label={texts.preview} help={texts.previewHelp} /></a>
        </>
      )}
      {isLive && <a href={entityUrl('article', article.slugFr, article.slugEn, 'fr')} target="_blank" className={MENU_ITEM}><MenuText icon={ExternalLink} label={texts.view} help={texts.viewHelp} /></a>}
      {isLive && article.type === 'article' && !isLead && (
        <form action={setLeadArticle}>
          <input type="hidden" name="id" value={id} />
          <button type="submit" className={MENU_ITEM}><MenuText icon={Maximize2} label={texts.lead} help={texts.leadHelp} /></button>
        </form>
      )}
      {isLive && article.draft !== null && (
        <DeleteButton action={discardArticle} fields={{ id }} title={texts.discardTitle} text={texts.discardText} confirm={texts.discardConfirm} className={MENU_ITEM}>
          <MenuText icon={Undo2} label={texts.discard} help={texts.discardHelp} />
        </DeleteButton>
      )}
      {isLive ? (
        <DeleteButton action={unpublishArticle} fields={{ id }} title={named(texts.unpublishTitle)} text={texts.unpublishText} confirm={texts.unpublish} className={MENU_ITEM}>
          <MenuText icon={EyeOff} label={texts.unpublish} help={texts.unpublishHelp} />
        </DeleteButton>
      ) : (
        <DeleteButton action={deleteArticle} fields={{ id }} title={named(texts.deleteTitle)} text={texts.deleteText} className={MENU_ITEM}>
          <MenuText icon={Trash2} label={t.form.delete} help={texts.deleteHelp} />
        </DeleteButton>
      )}
    </ActionMenu>
  );
}
