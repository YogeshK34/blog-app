"use client"

import { useEffect, useState } from "react"
import { EditorContent, useEditor } from "@tiptap/react"
import { StarterKit } from "@tiptap/starter-kit"
import { TextAlign } from "@tiptap/extension-text-align"
import { Underline } from "@tiptap/extension-underline"
import { Bold } from "@tiptap/extension-bold"
import { Italic } from "@tiptap/extension-italic"
import { Button } from "@/components/ui/button"
import { BoldIcon, ItalicIcon, UnderlineIcon, Undo2, Redo2 } from 'lucide-react'
import "./blog-editor.css"

interface BlogEditorProps {
  initialContent?: string
  onChange?: (html: string) => void
  onEditorReady?: (editor: ReturnType<typeof useEditor>) => void
}

export function BlogEditor({ initialContent = "", onChange, onEditorReady }: BlogEditorProps) {
  const [mounted, setMounted] = useState(false)

  const editor = useEditor({
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class: "prose dark:prose-invert prose-sm sm:prose-base lg:prose-lg xl:prose-2xl focus:outline-none max-w-none min-h-[300px] px-4 py-3",
      },
    },
    extensions: [
      StarterKit.configure({
        heading: {
          levels: [1, 2, 3],
        },
      }),
      TextAlign.configure({
        types: ["heading", "paragraph"],
      }),
      Underline,
      Bold,
      Italic,
    ],
    content: initialContent || "<p>Start typing your blog content...</p>",
    onUpdate: ({ editor }) => {
      onChange?.(editor.getHTML())
    },
  })

  useEffect(() => {
    setMounted(true)
    if (editor) {
      onEditorReady?.(editor)
    }
  }, [editor, onEditorReady])

  // Update editor content when initialContent prop changes
  useEffect(() => {
    if (editor && initialContent && editor.getHTML() !== initialContent) {
      editor.commands.setContent(initialContent)
    }
  }, [initialContent, editor])

  if (!mounted) return null

  return (
    <div className="border rounded-lg overflow-hidden bg-background">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-2 border-b bg-muted p-3">
        <Button
          size="sm"
          variant="ghost"
          onClick={() => editor?.commands.toggleBold()}
          className={editor?.isActive("bold") ? "bg-accent" : ""}
          title="Bold (Ctrl+B)"
        >
          <BoldIcon className="h-4 w-4" />
        </Button>

        <Button
          size="sm"
          variant="ghost"
          onClick={() => editor?.commands.toggleItalic()}
          className={editor?.isActive("italic") ? "bg-accent" : ""}
          title="Italic (Ctrl+I)"
        >
          <ItalicIcon className="h-4 w-4" />
        </Button>

        <Button
          size="sm"
          variant="ghost"
          onClick={() => editor?.commands.toggleUnderline()}
          className={editor?.isActive("underline") ? "bg-accent" : ""}
          title="Underline (Ctrl+U)"
        >
          <UnderlineIcon className="h-4 w-4" />
        </Button>

        <div className="w-px h-6 bg-border" />

        <Button
          size="sm"
          variant="ghost"
          onClick={() => editor?.commands.toggleHeading({ level: 1 })}
          className={editor?.isActive("heading", { level: 1 }) ? "bg-accent" : ""}
          title="Heading 1"
        >
          H1
        </Button>

        <Button
          size="sm"
          variant="ghost"
          onClick={() => editor?.commands.toggleHeading({ level: 2 })}
          className={editor?.isActive("heading", { level: 2 }) ? "bg-accent" : ""}
          title="Heading 2"
        >
          H2
        </Button>

        <Button
          size="sm"
          variant="ghost"
          onClick={() => editor?.commands.toggleHeading({ level: 3 })}
          className={editor?.isActive("heading", { level: 3 }) ? "bg-accent" : ""}
          title="Heading 3"
        >
          H3
        </Button>

        <div className="w-px h-6 bg-border" />

        <Button
          size="sm"
          variant="ghost"
          onClick={() => editor?.commands.toggleBulletList()}
          className={editor?.isActive("bulletList") ? "bg-accent" : ""}
          title="Bullet List"
        >
          • List
        </Button>

        <Button
          size="sm"
          variant="ghost"
          onClick={() => editor?.commands.toggleOrderedList()}
          className={editor?.isActive("orderedList") ? "bg-accent" : ""}
          title="Ordered List"
        >
          1. List
        </Button>

        <div className="w-px h-6 bg-border" />

        <Button
          size="sm"
          variant="ghost"
          onClick={() => editor?.commands.undo()}
          disabled={!editor?.can().undo()}
          title="Undo (Ctrl+Z)"
        >
          <Undo2 className="h-4 w-4" />
        </Button>

        <Button
          size="sm"
          variant="ghost"
          onClick={() => editor?.commands.redo()}
          disabled={!editor?.can().redo()}
          title="Redo (Ctrl+Y)"
        >
          <Redo2 className="h-4 w-4" />
        </Button>
      </div>

      {/* Editor */}
      <EditorContent editor={editor} />
    </div>
  )
}
