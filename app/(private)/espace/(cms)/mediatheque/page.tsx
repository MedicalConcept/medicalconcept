import type { Metadata } from 'next';
import Link from 'next/link';
import { Eye, EyeOff, Globe, Trash2 } from 'lucide-react';
import { ActionMenu, MENU_ITEM } from '@/components/cms/action-menu';
import { Pagination } from '@/components/cms/data-table';
import { DeleteButton } from '@/components/cms/delete-button';
import { Filters } from '@/components/cms/filters';
import { Badge, MenuText, PageHeader, Panel } from '@/components/cms/parts';
import { PhotoGrid } from '@/components/cms/photo-grid';
import { PhotoUpload } from '@/components/cms/photo-upload';
import { SelectBox, Selection } from '@/components/cms/selection';
import { requireUser } from '@/lib/auth/session';
import { formatSize } from '@/lib/cms/format';
import { GRID_SIZES, listHref, readList, type SearchParams } from '@/lib/cms/list';
import { findPhotoUses, isUploaded, photoName, PHOTOS_PATH } from '@/lib/cms/photos';
import { getPrisma } from '@/lib/db';
import t from '@/locales/fr/cms.json';
import { deletePhotos, setPrivacy } from './actions';

export const metadata: Metadata = { title: t.media.title };
export const instant = false;

const SEARCHED = ['titleFr', 'altFr', 'altEn', 'originalName', 'filename'] as const;

export default async function PhotosPage({ searchParams }: { searchParams: SearchParams }) {
  await requireUser('editor');
  const { text, perPage, pageOf } = await readList(searchParams, GRID_SIZES);
  const q = text('q');
  const folder = Object.keys(t.media.folders).find((value) => value === text('categorie'));
  const view = (Object.keys(t.media.views) as (keyof typeof t.media.views)[]).find((value) => value === text('afficher'));

  const { mediaAsset } = getPrisma();
  const [usesOf, toSort] = await Promise.all([findPhotoUses(), mediaAsset.count({ where: { kind: 'image', isPrivate: true } })]);
  const found = await mediaAsset.findMany({
    where: {
      kind: 'image', isPrivate: view === 'private',
      ...(folder && { folder }),
      ...(view === 'undescribed' && { altFr: '' }),
      ...(q && { OR: SEARCHED.map((field) => ({ [field]: { contains: q, mode: 'insensitive' as const } })) }),
    },
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
  });
  // Where a photo is used is worked out here, not stored, so this filter can't be left to the database.
  const all = view === 'unused' ? found.filter((photo) => !usesOf(photo).length) : found;
  const { page, skip, take } = pageOf(all.length);
  const photos = all.slice(skip, skip + take);

  const list = (
    <PhotoGrid total={all.length}>
      {photos.map((photo) => {
        const name = photoName(photo);
        const uses = usesOf(photo).length;
        return (
          <li key={photo.id} className="relative flex gap-3 rounded-xl border border-line p-3 sm:group-data-cards/grid:flex-col">
            {view === 'private' && <SelectBox id={photo.id} name={name} />}
            <Link href={`${PHOTOS_PATH}/${photo.id}`} aria-label={`${t.media.open} : ${name}`} className="block w-28 shrink-0 overflow-hidden rounded-lg bg-muted sm:w-40 sm:group-data-cards/grid:w-full">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photo.thumbnailUrl ?? photo.url} alt="" loading="lazy" className="aspect-[4/3] w-full object-contain" />
            </Link>
            <div className="flex min-w-0 flex-1 flex-col gap-3">
              <div className="min-w-0 flex-1">
                <p className="line-clamp-2 break-words text-sm font-semibold text-heading">{name}</p>
                <p className="mt-0.5 text-xs tabular-nums text-ink-muted">{photo.width} × {photo.height} · {formatSize(photo.sizeBytes)}</p>
              </div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                {photo.isPrivate
                  ? <Badge tone="warning">{t.media.private}</Badge>
                  : <Badge tone={uses ? 'good' : 'neutral'}>{!uses ? t.media.unused : uses === 1 ? t.media.usedOnce : t.media.used.replace('{count}', String(uses))}</Badge>}
                <ActionMenu name={name}>
                  <Link href={`${PHOTOS_PATH}/${photo.id}`} className={MENU_ITEM}><MenuText icon={Eye} label={t.media.open} help={t.media.openHelp} /></Link>
                  {isUploaded(photo) && !uses && (
                    <form action={setPrivacy}>
                      <input type="hidden" name="ids" value={photo.id} />
                      <input type="hidden" name="private" value={photo.isPrivate ? '' : '1'} />
                      <button type="submit" className={MENU_ITEM}>
                        {photo.isPrivate
                          ? <MenuText icon={Globe} label={t.media.publish} help={t.media.publishHelp} />
                          : <MenuText icon={EyeOff} label={t.media.hide} help={t.media.hideHelp} />}
                      </button>
                    </form>
                  )}
                  {!uses && (
                    <DeleteButton
                      action={deletePhotos} fields={{ ids: photo.id, stay: '1' }} className={MENU_ITEM}
                      title={t.media.deleteTitle.replace('{name}', () => name)} text={t.media.deleteText}
                    >
                      <MenuText icon={Trash2} label={t.form.delete} help={t.media.deleteHelp} />
                    </DeleteButton>
                  )}
                </ActionMenu>
              </div>
            </div>
          </li>
        );
      })}
    </PhotoGrid>
  );

  return (
    <>
      <PageHeader title={t.media.title} intro={view === 'private' ? t.media.sortHelp : t.media.intro}>
        {toSort > 0 && view !== 'private' && (
          <Link href={listHref(PHOTOS_PATH, { afficher: 'private' }, perPage)} className="inline-flex min-h-[44px] shrink-0 items-center text-sm font-semibold text-brand hover:underline">
            {toSort === 1 ? t.media.toSortOne : t.media.toSort.replace('{count}', String(toSort))}
          </Link>
        )}
      </PageHeader>
      <div className="space-y-5">
        {view !== 'private' && <Panel title={t.media.upload.title}><PhotoUpload path={PHOTOS_PATH} /></Panel>}
        <Panel>
          <Filters
            action={PHOTOS_PATH} perPage={perPage}
            search={{ label: t.media.search, value: q }}
            choices={[
              { name: 'categorie', label: t.media.folder, all: t.media.allFolders, value: folder ?? '', options: t.media.folders },
              { name: 'afficher', label: t.media.show, all: t.media.onSite, value: view ?? '', options: t.media.views },
            ]}
          />
          {!photos.length
            ? <p className="py-10 text-center text-sm text-ink-muted">{q || folder ? t.media.noMatch : t.media.empty}</p>
            : view === 'private'
              ? <Selection ids={photos.map(({ id }) => id)} publish={setPrivacy} remove={deletePhotos}>{list}</Selection>
              : list}
          <Pagination path={PHOTOS_PATH} filters={{ q, categorie: folder, afficher: view }} page={page} perPage={perPage} total={all.length} />
        </Panel>
      </div>
    </>
  );
}
