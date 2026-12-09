'use client'

import { useMemo, useState } from 'react'
import {
  Calendar,
  Filter,
  Paperclip,
  Plus,
  Trash2,
  Users,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Textarea } from '@/components/ui/textarea'
import { EmptyState } from '@/components/docs/empty-state'
import { RichTextEditor } from '@/components/docs/rich-text-editor'
import { CommentsPanel } from '@/components/docs/comments-panel'
import { formatDate } from '@/lib/docs/utils'
import type { MeetingNote } from '@/lib/docs/types'
import { generateId } from '@/lib/docs/sample-data'
import { useDocsStore } from '@/lib/docs/store'
import { track, checkTaskCompleted } from '@/lib/docs/analytics'

const emptyNote = (): MeetingNote => ({
  id: generateId('mn'),
  title: '',
  date: new Date().toISOString().split('T')[0],
  participants: [],
  summary: '',
  decisions: '',
  actionItems: '',
  relatedRevisionIds: [],
  attachments: [],
  comments: [],
})

export function MeetingNotesSection({
  moduleId,
  menuId,
  notes,
  revisionOptions,
  revisionId,
}: {
  moduleId: string
  menuId: string
  revisionId: string
  notes: MeetingNote[]
  revisionOptions: { id: string; label: string }[]
}) {
  const currentUser = useDocsStore((s) => s.currentUser.name)
  const addMeetingNote = useDocsStore((s) => s.addMeetingNote)
  const updateMeetingNote = useDocsStore((s) => s.updateMeetingNote)
  const deleteMeetingNote = useDocsStore((s) => s.deleteMeetingNote)
  const addMeetingComment = useDocsStore((s) => s.addMeetingComment)

  const [filter, setFilter] = useState('')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<MeetingNote | null>(null)
  const [expanded, setExpanded] = useState<string | null>(null)

  const filtered = useMemo(() => {
    const q = filter.toLowerCase()
    if (!q) return notes
    return notes.filter(
      (n) =>
        n.title.toLowerCase().includes(q) ||
        n.participants.some((p) => p.toLowerCase().includes(q))
    )
  }, [notes, filter])

  const openCreate = () => {
    setEditing(emptyNote())
    setDialogOpen(true)
  }

  const openEdit = (note: MeetingNote) => {
    setEditing({ ...note })
    setDialogOpen(true)
  }

  const save = () => {
    if (!editing?.title.trim()) return
    const exists = notes.some((n) => n.id === editing.id)
    if (exists) {
      updateMeetingNote(moduleId, menuId, editing.id, editing)
    } else {
      addMeetingNote(moduleId, menuId, editing)
      track('meeting_note_added', {
        module_id: moduleId,
        menu_id: menuId,
        revision_id: revisionId,
      })
      checkTaskCompleted(moduleId, menuId, revisionId, 'note')
    }
    setDialogOpen(false)
    setEditing(null)
  }

  return (
    <section id="meeting-notes" className="scroll-mt-24">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-lg font-semibold">Meeting Notes</h3>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Filter className="absolute left-2 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Filter notes..."
              className="h-8 w-40 pl-8 text-xs"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            />
          </div>
          <Button size="sm" onClick={openCreate} className="gap-1">
            <Plus className="size-3.5" />
            Add Note
          </Button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title="No meeting notes"
          description="Capture design reviews, decisions, and action items from team meetings."
          actionLabel="Add Meeting Note"
          onAction={openCreate}
        />
      ) : (
        <div className="space-y-3">
          {filtered.map((note) => (
            <article
              key={note.id}
              className="rounded-lg border border-border bg-card transition-shadow hover:shadow-sm"
            >
              <button
                type="button"
                className="flex w-full items-start justify-between gap-4 p-4 text-left"
                onClick={() =>
                  setExpanded(expanded === note.id ? null : note.id)
                }
              >
                <div>
                  <h4 className="font-medium">{note.title}</h4>
                  <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Calendar className="size-3" />
                      {formatDate(note.date)}
                    </span>
                    <span className="flex items-center gap-1">
                      <Users className="size-3" />
                      {note.participants.join(', ')}
                    </span>
                    {note.attachments.length > 0 && (
                      <span className="flex items-center gap-1">
                        <Paperclip className="size-3" />
                        {note.attachments.length} file(s)
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => openEdit(note)}
                  >
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-destructive"
                    onClick={() =>
                      deleteMeetingNote(moduleId, menuId, note.id)
                    }
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                </div>
              </button>
              {expanded === note.id && (
                <div className="space-y-4 border-t border-border px-4 pb-4 pt-3">
                  <Block label="Summary" html={note.summary} />
                  <Block label="Decisions" html={note.decisions} />
                  <Block label="Action Items" html={note.actionItems} />
                  {note.relatedRevisionIds.length > 0 && (
                    <p className="text-xs text-muted-foreground">
                      Related:{' '}
                      {note.relatedRevisionIds
                        .map(
                          (id) =>
                            revisionOptions.find((r) => r.id === id)?.label ??
                            id
                        )
                        .join(', ')}
                    </p>
                  )}
                  <CommentsPanel
                    comments={note.comments}
                    currentUser={currentUser}
                    onAdd={(c) =>
                      addMeetingComment(moduleId, menuId, note.id, c)
                    }
                  />
                </div>
              )}
            </article>
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editing && notes.some((n) => n.id === editing.id)
                ? 'Edit Meeting Note'
                : 'New Meeting Note'}
            </DialogTitle>
          </DialogHeader>
          {editing && (
            <div className="space-y-4">
              <Input
                placeholder="Title"
                value={editing.title}
                onChange={(e) =>
                  setEditing({ ...editing, title: e.target.value })
                }
              />
              <Input
                type="date"
                value={editing.date}
                onChange={(e) =>
                  setEditing({ ...editing, date: e.target.value })
                }
              />
              <Input
                placeholder="Participants (comma-separated)"
                value={editing.participants.join(', ')}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    participants: e.target.value
                      .split(',')
                      .map((p) => p.trim())
                      .filter(Boolean),
                  })
                }
              />
              <div>
                <p className="mb-1 text-xs font-medium text-muted-foreground">
                  Summary
                </p>
                <RichTextEditor
                  value={editing.summary}
                  onChange={(summary) => setEditing({ ...editing, summary })}
                />
              </div>
              <div>
                <p className="mb-1 text-xs font-medium text-muted-foreground">
                  Decisions
                </p>
                <RichTextEditor
                  value={editing.decisions}
                  onChange={(decisions) =>
                    setEditing({ ...editing, decisions })
                  }
                />
              </div>
              <Textarea
                placeholder="Action items"
                value={editing.actionItems.replace(/<[^>]+>/g, '')}
                onChange={(e) =>
                  setEditing({ ...editing, actionItems: e.target.value })
                }
              />
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={save}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  )
}

function Block({ label, html }: { label: string; html: string }) {
  if (!html) return null
  return (
    <div>
      <p className="mb-1 text-xs font-medium text-muted-foreground">{label}</p>
      <div
        className="prose prose-sm dark:prose-invert max-w-none text-sm"
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </div>
  )
}
