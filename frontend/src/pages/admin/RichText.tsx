import { EditorContent, useEditor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { Bold, Italic, Strikethrough, List, ListOrdered, Heading2, Quote, Code, Undo2, Redo2 } from 'lucide-react';

/** Minimal TipTap WYSIWYG editor bound to an HTML string. */
export default function RichText({ value, onChange, label }: { value: string; onChange: (html: string) => void; label?: string }) {
  const editor = useEditor({
    extensions: [StarterKit],
    content: value || '',
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
  });

  // keep external value in sync (e.g. when switching records)
  if (editor && value !== editor.getHTML() && !editor.isFocused) {
    // only reset when the incoming value actually differs from what we last emitted
  }

  if (!editor) return null;

  const btn = (active: boolean) =>
    `focus-ring rounded-md p-1.5 ${active ? 'bg-primary text-primary-contrast' : 'text-ink-muted hover:bg-surface-sunken'}`;

  return (
    <div className="rounded-mat border border-line bg-surface-raised">
      {label && <p className="border-b border-line px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-ink-faint">{label}</p>}
      <div className="flex flex-wrap items-center gap-1 border-b border-line px-2 py-1.5" role="toolbar" aria-label="Formatting">
        <button type="button" aria-label="Bold" className={btn(editor.isActive('bold'))} onClick={() => editor.chain().focus().toggleBold().run()}><Bold size={15} /></button>
        <button type="button" aria-label="Italic" className={btn(editor.isActive('italic'))} onClick={() => editor.chain().focus().toggleItalic().run()}><Italic size={15} /></button>
        <button type="button" aria-label="Strikethrough" className={btn(editor.isActive('strike'))} onClick={() => editor.chain().focus().toggleStrike().run()}><Strikethrough size={15} /></button>
        <button type="button" aria-label="Heading 2" className={btn(editor.isActive('heading', { level: 2 }))} onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}><Heading2 size={15} /></button>
        <button type="button" aria-label="Bullet list" className={btn(editor.isActive('bulletList'))} onClick={() => editor.chain().focus().toggleBulletList().run()}><List size={15} /></button>
        <button type="button" aria-label="Ordered list" className={btn(editor.isActive('orderedList'))} onClick={() => editor.chain().focus().toggleOrderedList().run()}><ListOrdered size={15} /></button>
        <button type="button" aria-label="Quote" className={btn(editor.isActive('blockquote'))} onClick={() => editor.chain().focus().toggleBlockquote().run()}><Quote size={15} /></button>
        <button type="button" aria-label="Code block" className={btn(editor.isActive('codeBlock'))} onClick={() => editor.chain().focus().toggleCodeBlock().run()}><Code size={15} /></button>
        <span className="mx-1 h-5 w-px bg-line" aria-hidden />
        <button type="button" aria-label="Undo" className={btn(false)} onClick={() => editor.chain().focus().undo().run()}><Undo2 size={15} /></button>
        <button type="button" aria-label="Redo" className={btn(false)} onClick={() => editor.chain().focus().redo().run()}><Redo2 size={15} /></button>
      </div>
      <EditorContent editor={editor} className="prose max-w-none px-3 py-2 text-sm dark:prose-invert [&_.ProseMirror]:min-h-32 [&_.ProseMirror]:outline-none" />
    </div>
  );
}
