import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { BackLink } from '@/components/cms/back-link';
import { DeleteButton } from '@/components/cms/delete-button';
import { BilingualField, CmsForm, Field, SelectField } from '@/components/cms/form';
import { Badge, PageHeader, Panel } from '@/components/cms/parts';
import { requireUser } from '@/lib/auth/session';
import { BUTTON_SECONDARY } from '@/lib/button-styles';
import { formatDateTime, formatSize } from '@/lib/cms/format';
import { findPhotoUses, isUploaded, photoName, PHOTOS_PATH } from '@/lib/cms/photos';
import { getPrisma } from '@/lib/db';
import t from '@/locales/fr/cms.json';
import { deletePhotos, savePhoto, setPrivacy } from '../actions';

export const metadata: Metadata = { title: t.media.one };
export const instant = false;

export default async function PhotoPage({ params }: { params: Promise<{ id: string }> }) {
  await requireUser('editor');
  const { id } = await params;
  const photo = await getPrisma().mediaAsset.findFirst({ where: { id, kind: 'image' } });
  if (!photo) redirect(PHOTOS_PATH);
  const uses = (await findPhotoUses())(photo);
  const name = photoName(photo);
  const information = [
    [t.media.size, `${photo.width} × ${photo.height}`],
    [t.media.weight, formatSize(photo.sizeBytes)],
    [t.media.file, photo.originalName],
    [t.media.added, formatDateTime(photo.createdAt)],
  ];

  return (
    <>
      <BackLink href={PHOTOS_PATH}>{t.media.back}</BackLink>
      <PageHeader title={name}>
        {!uses.length && (
          <div className="flex shrink-0 flex-wrap gap-3">
            {isUploaded(photo) && (
              <form action={setPrivacy} className="flex-1">
                <input type="hidden" name="ids" value={id} />
                <input type="hidden" name="private" value={photo.isPrivate ? '' : '1'} />
                <button type="submit" className={`${BUTTON_SECONDARY} w-full whitespace-nowrap !px-4`}>{photo.isPrivate ? t.media.publish : t.media.hide}</button>
              </form>
            )}
            <DeleteButton
              action={deletePhotos} fields={{ ids: id }} className={`${BUTTON_SECONDARY} flex-1 !px-4`}
              title={t.media.deleteTitle.replace('{name}', () => name)} text={t.media.deleteText}
            >
              {t.form.delete}
            </DeleteButton>
          </div>
        )}
      </PageHeader>
      <div className="grid items-start gap-5 xl:grid-cols-[3fr_2fr]">
        <div className="min-w-0 space-y-5">
          <Panel>
            <div className="overflow-hidden rounded-xl bg-muted">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photo.optimizedUrl ?? photo.url} alt={photo.altFr} width={photo.width ?? undefined} height={photo.height ?? undefined} className="mx-auto max-h-[60vh] w-auto max-w-full object-contain" />
            </div>
          </Panel>
          <Panel title={t.media.description}>
            <CmsForm action={savePhoto.bind(null, id)} values={{ titleFr: photo.titleFr, folder: photo.folder, altFr: photo.altFr, altEn: photo.altEn }} savedText={t.media.saved} inline>
              <div className="grid gap-4 md:grid-cols-2">
                <Field name="titleFr" label={t.media.name} optional />
                <SelectField name="folder" label={t.media.folder} options={t.media.folders} />
              </div>
              <BilingualField name="alt" label={t.media.alt} help={t.media.altHelp} rows={3} optional />
            </CmsForm>
          </Panel>
        </div>
        <div className="min-w-0 space-y-5">
          <Panel title={t.media.uses}>
            {uses.length ? (
              <>
                <ul className="divide-y divide-line-soft text-sm">
                  {uses.map((use) => (
                    <li key={`${use.place} ${use.name}`} className="py-2.5">
                      <span className="block text-xs text-ink-muted">{t.media.places[use.place]}</span>
                      <span className="break-words font-semibold text-ink">{use.name}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-xs text-ink-muted">{t.media.locked}</p>
              </>
            ) : <p className="text-sm text-ink">{photo.isPrivate ? t.media.noUsePrivate : t.media.noUse}</p>}
          </Panel>
          <Panel title={t.media.information} action={photo.isPrivate && <Badge tone="warning">{t.media.private}</Badge>}>
            <dl className="divide-y divide-line-soft text-sm">
              {information.map(([label, value]) => (
                <div key={label} className="grid gap-1 py-2.5 sm:grid-cols-[9rem_1fr] sm:gap-4">
                  <dt className="text-ink-muted">{label}</dt>
                  <dd className="min-w-0 break-words text-ink-strong">{value}</dd>
                </div>
              ))}
            </dl>
          </Panel>
        </div>
      </div>
    </>
  );
}
