'use client'

import { useState } from 'react'
import { MessageSquare, Send } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { formatDate } from '@/lib/docs/utils'
import type { Comment } from '@/lib/docs/types'
import { generateId } from '@/lib/docs/sample-data'

export function CommentsPanel({
  comments,
  onAdd,
  currentUser,
}: {
  comments: Comment[]
  onAdd: (comment: Comment) => void
  currentUser: string
}) {
  const [text, setText] = useState('')

  const submit = () => {
    if (!text.trim()) return
    const mentions = [...text.matchAll(/@([\w\s]+?)(?=\s|$|[,.])/g)].map((m) =>
      m[1].trim()
    )
    onAdd({
      id: generateId('c'),
      author: currentUser,
      content: text.trim(),
      createdAt: new Date().toISOString(),
      mentions: mentions.length ? mentions : undefined,
    })
    setText('')
  }

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2 text-xs font-medium text-muted-foreground">
        <MessageSquare className="size-3.5" />
        Comments ({comments.length})
      </div>
      {comments.length === 0 ? (
        <p className="text-xs text-muted-foreground">No comments yet.</p>
      ) : (
        <ul className="space-y-2">
          {comments.map((c) => (
            <li
              key={c.id}
              className="rounded-md border border-border bg-muted/20 px-3 py-2 text-sm"
            >
              <div className="flex items-baseline justify-between gap-2">
                <span className="font-medium text-foreground">{c.author}</span>
                <span className="text-xs text-muted-foreground">
                  {formatDate(c.createdAt)}
                </span>
              </div>
              <p className="mt-1 text-muted-foreground">{c.content}</p>
            </li>
          ))}
        </ul>
      )}
      <div className="flex gap-2">
        <Input
          placeholder="Add a comment... Use @Name to mention"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && submit()}
          className="h-8 text-sm"
        />
        <Button size="icon" className="size-8 shrink-0" onClick={submit}>
          <Send className="size-3.5" />
        </Button>
      </div>
    </div>
  )
}
