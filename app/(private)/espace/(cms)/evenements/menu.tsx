import Link from 'next/link';
import { Eye, EyeOff, Pencil, Trash2, Undo2 } from 'lucide-react';
import type { Event } from '@/generated/prisma/client';
import { ActionMenu, MENU_ITEM } from '@/components/cms/action-menu';
import { DeleteButton } from '@/components/cms/delete-button';
import { MenuText } from '@/components/cms/parts';
import { PREVIEW_PATH } from '@/lib/cms/articles';
import { EVENTS_PATH } from '@/lib/cms/events';
import t from '@/locales/fr/cms.json';
import { deleteEvent, discardEvent, unpublishEvent } from './actions';

const texts = t.events;

/** Everything that can be done with an event, in the list and in its editor. */
export function EventMenu({ event, inEditor = false }: { event: Pick<Event, 'id' | 'status' | 'draft' | 'titleFr'>; inEditor?: boolean }) {
  const { id, titleFr } = event;
  const isLive = event.status === 'published';
  const named = (text: string) => text.replace('{name}', () => titleFr);
  return (
    <ActionMenu name={titleFr}>
      {!inEditor && <Link href={`${EVENTS_PATH}/${id}`} className={MENU_ITEM}><MenuText icon={Pencil} label={texts.edit} help={texts.editHelp} /></Link>}
      <a href={`${PREVIEW_PATH}/evenements/${id}`} target="_blank" className={MENU_ITEM}><MenuText icon={Eye} label={texts.preview} help={texts.previewHelp} /></a>
      {isLive && event.draft !== null && (
        <DeleteButton action={discardEvent} fields={{ id }} title={texts.discardTitle} text={texts.discardText} confirm={texts.discardConfirm} className={MENU_ITEM}>
          <MenuText icon={Undo2} label={texts.discard} help={texts.discardHelp} />
        </DeleteButton>
      )}
      {isLive ? (
        <DeleteButton action={unpublishEvent} fields={{ id }} title={named(texts.unpublishTitle)} text={texts.unpublishText} confirm={texts.unpublish} className={MENU_ITEM}>
          <MenuText icon={EyeOff} label={texts.unpublish} help={texts.unpublishHelp} />
        </DeleteButton>
      ) : (
        <DeleteButton action={deleteEvent} fields={{ id }} title={named(texts.deleteTitle)} text={texts.deleteText} className={MENU_ITEM}>
          <MenuText icon={Trash2} label={t.form.delete} help={texts.deleteHelp} />
        </DeleteButton>
      )}
    </ActionMenu>
  );
}
