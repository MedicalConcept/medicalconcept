'use client';

import { useId, useState } from 'react';
import { EditorContent, useEditor, useEditorState } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { Bold, Heading, Italic, Link2, List, ListOrdered } from 'lucide-react';
import { BUTTON_SECONDARY } from '@/lib/button-styles';
import { isSafeLink } from '@/lib/links';
import t from '@/locales/fr/cms.json';
import { FIELD_BOX, useField } from './form';

const texts = t.articles.blocks.format;

/** Same formatting as cleanRichText on the server: anything else would be lost when saving. */
const EXTENSIONS = [
  StarterKit.configure({
    blockquote: false, code: false, codeBlock: false, horizontalRule: false, strike: false, underline: false, trailingNode: false,
    heading: { levels: [3] },
    link: { openOnClick: false, autolink: false, isAllowedUri: (url) => isSafeLink(url), HTMLAttributes: { target: null, rel: null } },
  }),
];

/** A text with bold, italic, subheadings, lists and links. `links` are offered while typing an address. */
export function RichTextField({ name, label, lang, links }: { name: string; label: string; lang: 'fr' | 'en'; links: string[] }) {
  const { id, error, value, touch } = useField(name);
  const listId = useId();
  /** Kept exactly as stored until someone changes it, so that opening an article never counts as a change. */
  const [html, setHtml] = useState(value);
  const [link, setLink] = useState<string | null>(null);
  const [isWrong, setWrong] = useState(false);
  const editor = useEditor({
    extensions: EXTENSIONS,
    content: value,
    // The page is first drawn on the server, where there is no editor.
    immediatelyRender: false,
    editorProps: {
      attributes: {
        id, lang, role: 'textbox', 'aria-multiline': 'true', 'aria-labelledby': `${id}-label`,
        class: 'rich-text min-h-40 px-3.5 py-3 text-base leading-relaxed text-ink-strong focus:outline-none',
      },
    },
    onUpdate: ({ editor: current }) => {
      setHtml(current.isEmpty ? '' : current.getHTML());
      touch();
    },
  });
  const active = useEditorState({
    editor,
    selector: ({ editor: current }) => ({
      bold: current?.isActive('bold'), italic: current?.isActive('italic'), heading: current?.isActive('heading'),
      bullets: current?.isActive('bulletList'), numbers: current?.isActive('orderedList'), link: current?.isActive('link'),
    }),
  });

  const closeLink = () => {
    setLink(null);
    setWrong(false);
  };
  const applyLink = () => {
    const href = (link ?? '').trim();
    if (!isSafeLink(href)) {
      setWrong(true);
      return;
    }
    const chain = editor!.chain().focus();
    // Nothing selected: the address itself becomes the text.
    if (editor!.state.selection.empty && !active?.link) chain.insertContent({ type: 'text', text: href, marks: [{ type: 'link', attrs: { href } }] }).run();
    else chain.extendMarkRange('link').setLink({ href }).run();
    closeLink();
  };

  const tools = [
    { key: 'bold', label: texts.bold, Icon: Bold, run: () => editor!.chain().focus().toggleBold().run() },
    { key: 'italic', label: texts.italic, Icon: Italic, run: () => editor!.chain().focus().toggleItalic().run() },
    { key: 'heading', label: texts.heading, Icon: Heading, run: () => editor!.chain().focus().toggleHeading({ level: 3 }).run() },
    { key: 'bullets', label: texts.bullets, Icon: List, run: () => editor!.chain().focus().toggleBulletList().run() },
    { key: 'numbers', label: texts.numbers, Icon: ListOrdered, run: () => editor!.chain().focus().toggleOrderedList().run() },
    {
      key: 'link', label: texts.link, Icon: Link2,
      run: () => setLink(String(editor!.getAttributes('link').href ?? '')),
    },
  ] as const;

  return (
    <div className="min-w-0">
      <p id={`${id}-label`} className="mb-1.5 text-sm font-semibold text-heading">{label}</p>
      <input type="hidden" name={name} value={html} />
      <div className={`rounded-lg border bg-surface transition-colors focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/20 ${error ? 'border-rose-700' : 'border-line-strong'}`}>
        <div role="toolbar" aria-label={`${texts.toolbar} : ${label}`} className="flex flex-wrap border-b border-line p-1">
          {tools.map(({ key, label: text, Icon, run }) => (
            <button
              key={key} type="button" disabled={!editor} aria-pressed={Boolean(active?.[key])} aria-label={text} title={text} onClick={run}
              // The text keeps its selection.
              onMouseDown={(event) => event.preventDefault()}
              className={`flex h-10 w-10 items-center justify-center rounded-md transition-colors ${active?.[key] ? 'bg-accent text-brand' : 'text-ink-soft hover:bg-soft hover:text-brand'}`}
            >
              <Icon className="h-4 w-4" aria-hidden="true" />
            </button>
          ))}
        </div>
        {link !== null && (
          <div className="space-y-2 border-b border-line bg-soft p-3">
            <input
              autoFocus type="text" value={link} list={listId} autoComplete="off" aria-label={texts.address} placeholder={texts.address} aria-invalid={isWrong}
              onChange={(event) => {
                // Not a change of the article yet.
                event.stopPropagation();
                setLink(event.target.value);
                setWrong(false);
              }}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault();
                  applyLink();
                } else if (event.key === 'Escape') {
                  closeLink();
                  editor?.commands.focus();
                }
              }}
              className={`${FIELD_BOX} ${isWrong ? 'border-rose-700' : 'border-line-strong'}`}
            />
            <datalist id={listId}>{links.map((path) => <option key={path} value={path} />)}</datalist>
            {isWrong && <p role="alert" className="text-sm font-semibold text-rose-700">{t.form.errors.link}</p>}
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={applyLink} className={`${BUTTON_SECONDARY} !px-4`}>{texts.apply}</button>
              {active?.link && (
                <button
                  type="button" className="min-h-[44px] px-2 text-sm font-semibold text-ink-soft hover:text-brand hover:underline"
                  onClick={() => {
                    editor!.chain().focus().extendMarkRange('link').unsetLink().run();
                    closeLink();
                  }}
                >
                  {texts.unlink}
                </button>
              )}
              <button type="button" onClick={closeLink} className="min-h-[44px] px-2 text-sm font-semibold text-ink-soft hover:text-brand hover:underline">{t.form.cancel}</button>
            </div>
          </div>
        )}
        <div data-invalid={Boolean(error)} tabIndex={-1} onFocus={(event) => event.target === event.currentTarget && editor?.commands.focus()} className="focus:outline-none">
          {editor ? <EditorContent editor={editor} /> : <div className="min-h-40" />}
        </div>
      </div>
      {error && <p className="mt-1 text-sm font-semibold text-rose-700">{error}</p>}
    </div>
  );
}
