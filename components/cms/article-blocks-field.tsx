'use client';

import { FileText, Image as ImageIcon, Images, MessageSquareQuote, MousePointerClick, Play, SquareMenu, Table, TextAlignStart } from 'lucide-react';
import { SocialIcon } from '@/components/common/social-icons';
import type { BlockType } from '@/lib/blocks';
import t from '@/locales/fr/cms.json';
import { DocumentField } from './document-field';
import { BilingualField, Field, HiddenField } from './form';
import { PhotoField } from './photo-field';
import { PostField } from './post-field';
import { Repeater, type ItemIcon, type ItemTypes } from './repeater';
import { RichTextField } from './rich-text-field';
import { TableField } from './table-field';

const { fields, blocks } = t.articles;
const InstagramIcon = ({ className }: { className?: string }) => <span className={`flex items-center justify-center ${className ?? ''}`}><SocialIcon id="instagram" /></span>;
const ICONS: Record<BlockType, ItemIcon> = {
  text: TextAlignStart, photo: ImageIcon, gallery: Images, youtube: Play, instagram: InstagramIcon,
  quote: MessageSquareQuote, table: Table, box: SquareMenu, buttons: MousePointerClick, pdf: FileText,
};
const TYPES: ItemTypes = Object.fromEntries((Object.keys(ICONS) as BlockType[]).map((type) => [type, { label: blocks.types[type], help: blocks.helps[type], Icon: ICONS[type] }]));

const PhotoTexts = ({ name }: { name: string }) => (
  <>
    <BilingualField name={`${name}caption`} label={fields.caption} optional />
    <BilingualField name={`${name}alt`} label={fields.imageAlt} help={fields.imageAltHelp} optional />
  </>
);

/** The body of an article: blocks of any kind, in any order. */
export function ArticleBlocksField({ links }: { links: string[] }) {
  const link = (name: string, label: string) => <Field name={name} label={label} help={fields.linkHelp} suggestions={links} optional />;
  const views: Record<BlockType, (name: string) => React.ReactNode> = {
    text: (name) => (
      <>
        <HiddenField name={`${name}anchor`} />
        <BilingualField name={`${name}title`} label={fields.partTitle} help={fields.partTitleHelp} optional />
        <div className="grid gap-4 @2xl:grid-cols-2">
          <RichTextField name={`${name}htmlFr`} label={`${fields.content} (${t.form.french})`} lang="fr" links={links} />
          <RichTextField name={`${name}htmlEn`} label={`${fields.content} (${t.form.english})`} lang="en" links={links} />
        </div>
      </>
    ),
    photo: (name) => <><PhotoField name={`${name}url`} label={fields.galleryPhoto} required /><PhotoTexts name={name} /></>,
    gallery: (name) => (
      <Repeater name={`${name}photos`} item={fields.galleryPhoto} add={fields.addPhoto} max={30}>
        {(photo) => <><PhotoField name={`${photo}url`} label={fields.galleryPhoto} required /><PhotoTexts name={photo} /></>}
      </Repeater>
    ),
    youtube: (name) => <><Field name={`${name}url`} label={blocks.youtube.url} help={blocks.youtube.help} /><BilingualField name={`${name}title`} label={blocks.youtube.title} optional /></>,
    instagram: (name) => <PostField name={`${name}url`} />,
    quote: (name) => <><BilingualField name={`${name}text`} label={blocks.quote.text} rows={3} /><BilingualField name={`${name}author`} label={blocks.quote.author} help={blocks.quote.authorHelp} optional /></>,
    table: (name) => <><BilingualField name={`${name}title`} label={fields.partTitle} optional /><TableField name={`${name}rows`} /></>,
    box: (name) => (
      <>
        <BilingualField name={`${name}title`} label={fields.calloutTitle} />
        <BilingualField name={`${name}description`} label={fields.description} rows={3} optional />
        <BilingualField name={`${name}linkText`} label={fields.linkText} optional />
        {link(`${name}linkUrl`, fields.linkUrl)}
      </>
    ),
    buttons: (name) => (
      <>
        <BilingualField name={`${name}primaryText`} label={fields.primaryText} />
        {link(`${name}primaryUrl`, `${fields.linkUrl} (${fields.primaryText.toLowerCase()})`)}
        <BilingualField name={`${name}secondaryText`} label={fields.secondaryText} optional />
        {link(`${name}secondaryUrl`, `${fields.linkUrl} (${fields.secondaryText.toLowerCase()})`)}
      </>
    ),
    pdf: (name) => <><DocumentField name={`${name}url`} /><BilingualField name={`${name}label`} label={blocks.pdf.label} optional /></>,
  };
  return <Repeater name="blocks" item="" add={blocks.add} max={40} types={TYPES}>{(name, type) => views[type as BlockType]?.(name)}</Repeater>;
}
