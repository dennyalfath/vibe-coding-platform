'use client'

import { Bold, Italic, List, ListOrdered } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'

export function RichTextEditor({
  value,
  onChange,
  placeholder = 'Write something...',
  className,
  minHeight = '120px',
}: {
  value: string
  onChange: (html: string) => void
  placeholder?: string
  className?: string
  minHeight?: string
}) {
  const exec = (cmd: string, val?: string) => {
    document.execCommand(cmd, false, val)
  }

  return (
    <div className={cn('rounded-lg border border-border overflow-hidden', className)}>
      <div className="flex items-center gap-0.5 border-b border-border bg-muted/40 px-2 py-1">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-7"
          onMouseDown={(e) => {
            e.preventDefault()
            exec('bold')
          }}
        >
          <Bold className="size-3.5" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-7"
          onMouseDown={(e) => {
            e.preventDefault()
            exec('italic')
          }}
        >
          <Italic className="size-3.5" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-7"
          onMouseDown={(e) => {
            e.preventDefault()
            exec('insertUnorderedList')
          }}
        >
          <List className="size-3.5" />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="size-7"
          onMouseDown={(e) => {
            e.preventDefault()
            exec('insertOrderedList')
          }}
        >
          <ListOrdered className="size-3.5" />
        </Button>
      </div>
      <div
        contentEditable
        suppressContentEditableWarning
        className="prose prose-sm dark:prose-invert max-w-none px-3 py-2 text-sm outline-none focus:ring-0 [&:empty]:before:text-muted-foreground [&:empty]:before:content-[attr(data-placeholder)]"
        style={{ minHeight }}
        data-placeholder={placeholder}
        dangerouslySetInnerHTML={{ __html: value || '' }}
        onBlur={(e) => onChange(e.currentTarget.innerHTML)}
      />
    </div>
  )
}
