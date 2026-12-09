'use client'

import { useMemo, useState } from 'react'
import {
  Clock,
  FileEdit,
  Filter,
  GitBranch,
  Paperclip,
  Plus,
  Trash2,
  User,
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
import { StatusBadge } from '@/components/docs/status-badge'
import { formatDate } from '@/lib/docs/utils'
import type { Revision } from '@/lib/docs/types'
import { generateId } from '@/lib/docs/sample-data'
import { useDocsStore } from '@/lib/docs/store'
import { track } from '@/lib/docs/analytics'

export function RevisionHistorySection({
  moduleId,
  menuId,
  revisions,
  onOpenRevision,
}: {
  moduleId: string
  menuId: string
  revisions: Revision[]
  onOpenRevision: (revisionId: string) => void
}) {
  const currentUser = useDocsStore((s) => s.currentUser.name)
  const addRevision = useDocsStore((s) => s.addRevision)
  const updateRevision = useDocsStore((s) => s.updateRevision)
  const deleteRevision = useDocsStore((s) => s.deleteRevision)

  const [filter, setFilter] = useState('')
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<Partial<Revision> | null>(null)

  const filtered = useMemo(() => {
    const q = filter.toLowerCase()
    const sorted = [...revisions].sort((a, b) => b.number - a.number)
    if (!q) return sorted
    return sorted.filter(
      (r) =>
        r.title.toLowerCase().includes(q) ||
        r.description.toLowerCase().includes(q) ||
        String(r.number).includes(q)
    )
  }, [revisions, filter])

  const openCreate = () => {
    track('revision_started', { module_id: moduleId, menu_id: menuId })
    const nextNum =
      revisions.reduce((max, r) => Math.max(max, r.number), 0) + 1
    setEditing({
      id: generateId('rev'),
      number: nextNum,
      title: '',
      description: '',
      status: 'todo',
      date: new Date().toISOString().split('T')[0],
      attachments: [],
      audit: { createdBy: currentUser, createdAt: new Date().toISOString().split('T')[0] },
      content: [],
      feedbackItems: [],
      publishStatus: 'draft',
    })
    setDialogOpen(true)
  }

  const save = () => {
    if (!editing?.title?.trim() || !editing.id) {
      track('revision_save_failed', {
        module_id: moduleId,
        menu_id: menuId,
        reason: 'empty_title',
      })
      return
    }
    const full = editing as Revision
    const exists = revisions.some((r) => r.id === full.id)
    if (exists) {
      updateRevision(moduleId, menuId, full.id, full)
    } else {
      addRevision(moduleId, menuId, full)
      track('revision_created', {
        module_id: moduleId,
        menu_id: menuId,
        revision_id: full.id,
        has_description: Boolean(full.description?.trim()),
      })
    }
    setDialogOpen(false)
  }

  // Dialog "New Revision" ditutup tanpa Save (Cancel, Esc, klik luar).
  const dismiss = () => {
    const isNew = editing?.id && !revisions.some((r) => r.id === editing.id)
    if (isNew) {
      track('dialog_dismissed', {
        step: 'revision',
        module_id: moduleId,
        menu_id: menuId,
      })
    }
    setDialogOpen(false)
  }

  return (
    <section id="revision-history" className="scroll-mt-24">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-lg font-semibold">Revision History</h3>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Filter className="absolute left-2 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Filter revisions..."
              className="h-8 w-44 pl-8 text-xs"
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            />
          </div>
          <Button size="sm" onClick={openCreate} className="gap-1">
            <Plus className="size-3.5" />
            New Revision
          </Button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={GitBranch}
          title="No revisions yet"
          description="Track design iterations with version numbers, audit trails, and attachments."
          actionLabel="Create Revision"
          onAction={openCreate}
        />
      ) : (
        <div className="relative space-y-0">
          <div className="absolute left-[19px] top-3 bottom-3 w-px bg-border" />
          {filtered.map((rev) => (
            <div key={rev.id} className="relative flex gap-4 pb-4">
              <div className="relative z-10 mt-3 flex size-10 shrink-0 items-center justify-center rounded-full border-2 border-background bg-muted text-xs font-bold">
                R{rev.number}
              </div>
              <article
                className="min-w-0 flex-1 cursor-pointer rounded-lg border border-border bg-card p-4 transition-all hover:border-foreground/20 hover:shadow-sm"
                onClick={() => onOpenRevision(rev.id)}
                onKeyDown={(e) =>
                  e.key === 'Enter' && onOpenRevision(rev.id)
                }
                role="button"
                tabIndex={0}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="font-medium">{rev.title}</h4>
                    <p className="mt-1 text-sm text-muted-foreground line-clamp-2">
                      {rev.description}
                    </p>
                  </div>
                  <StatusBadge status={rev.status} />
                </div>
                <div className="mt-3 flex flex-wrap gap-4 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Clock className="size-3" />
                    {formatDate(rev.date)}
                  </span>
                  {rev.attachments.length > 0 && (
                    <span className="flex items-center gap-1">
                      <Paperclip className="size-3" />
                      {rev.attachments.length}
                    </span>
                  )}
                  <span className="flex items-center gap-1">
                    <User className="size-3" />
                    {rev.audit.createdBy}
                  </span>
                </div>
                <div className="mt-2 flex flex-wrap gap-2 text-[10px] text-muted-foreground">
                  {rev.audit.editedBy && (
                    <span className="flex items-center gap-0.5">
                      <FileEdit className="size-3" />
                      Edited by {rev.audit.editedBy}
                    </span>
                  )}
                  {rev.audit.publishedBy && (
                    <span>Published by {rev.audit.publishedBy}</span>
                  )}
                </div>
                <div
                  className="mt-2 flex gap-1"
                  onClick={(e) => e.stopPropagation()}
                >
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      setEditing({ ...rev })
                      setDialogOpen(true)
                    }}
                  >
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-destructive"
                    onClick={() =>
                      deleteRevision(moduleId, menuId, rev.id)
                    }
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                </div>
              </article>
            </div>
          ))}
        </div>
      )}

      <Dialog open={dialogOpen} onOpenChange={(o) => (o ? setDialogOpen(true) : dismiss())}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editing && revisions.some((r) => r.id === editing.id)
                ? 'Edit Revision'
                : 'New Revision'}
            </DialogTitle>
          </DialogHeader>
          {editing && (
            <div className="space-y-3">
              <Input
                placeholder="Title"
                value={editing.title ?? ''}
                onChange={(e) =>
                  setEditing({ ...editing, title: e.target.value })
                }
              />
              <Textarea
                placeholder="Description"
                value={editing.description ?? ''}
                onChange={(e) =>
                  setEditing({ ...editing, description: e.target.value })
                }
              />
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={dismiss}>
              Cancel
            </Button>
            <Button onClick={save}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </section>
  )
}
