'use client'

import { useState } from 'react'
import {
  ArrowDown,
  ArrowUp,
  CheckSquare,
  GripVertical,
  Plus,
  Trash2,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import { Checkbox } from '@/components/ui/checkbox'
import { StatusBadge } from '@/components/docs/status-badge'
import { PRIORITY_COLORS, formatDate } from '@/lib/docs/utils'
import type { DocStatus, FeedbackItem, Priority } from '@/lib/docs/types'
import { generateId } from '@/lib/docs/sample-data'
import { useDocsStore } from '@/lib/docs/store'
import { track, checkTaskCompleted } from '@/lib/docs/analytics'
import { cn } from '@/lib/utils'

export function FeedbackChecklist({
  moduleId,
  menuId,
  revisionId,
  items,
}: {
  moduleId: string
  menuId: string
  revisionId: string
  items: FeedbackItem[]
}) {
  const addFeedbackItem = useDocsStore((s) => s.addFeedbackItem)
  const updateFeedbackItem = useDocsStore((s) => s.updateFeedbackItem)
  const deleteFeedbackItem = useDocsStore((s) => s.deleteFeedbackItem)
  const reorderFeedbackItems = useDocsStore((s) => s.reorderFeedbackItems)
  const bulkUpdateFeedbackStatus = useDocsStore(
    (s) => s.bulkUpdateFeedbackStatus
  )

  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editing, setEditing] = useState<FeedbackItem | null>(null)

  const sorted = [...items].sort((a, b) => a.order - b.order)

  const toggleSelect = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }

  const move = (id: string, dir: -1 | 1) => {
    const ids = sorted.map((i) => i.id)
    const idx = ids.indexOf(id)
    const swap = idx + dir
    if (swap < 0 || swap >= ids.length) return
    ;[ids[idx], ids[swap]] = [ids[swap], ids[idx]]
    reorderFeedbackItems(moduleId, menuId, revisionId, ids)
  }

  const openCreate = () => {
    setEditing({
      id: generateId('fb'),
      title: '',
      description: '',
      status: 'todo',
      priority: 'medium',
      assignee: '',
      reviewer: '',
      dueDate: new Date().toISOString().split('T')[0],
      notes: '',
      order: items.length,
      comments: [],
    })
    setDialogOpen(true)
  }

  const save = () => {
    if (!editing?.title.trim()) return
    const exists = items.some((i) => i.id === editing.id)
    if (exists) {
      updateFeedbackItem(moduleId, menuId, revisionId, editing.id, editing)
    } else {
      addFeedbackItem(moduleId, menuId, revisionId, editing)
      track('feedback_item_added', {
        module_id: moduleId,
        menu_id: menuId,
        revision_id: revisionId,
        priority: editing.priority,
      })
      checkTaskCompleted(moduleId, menuId, revisionId, 'feedback')
    }
    setDialogOpen(false)
  }

  return (
    <section id="feedback-checklist" className="scroll-mt-24">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-lg font-semibold">Feedback Checklist</h3>
        <div className="flex gap-2">
          {selected.size > 0 && (
            <>
              <Button
                size="sm"
                variant="outline"
                onClick={() => {
                  bulkUpdateFeedbackStatus(
                    moduleId,
                    menuId,
                    revisionId,
                    [...selected],
                    'done'
                  )
                  setSelected(new Set())
                }}
              >
                <CheckSquare className="mr-1 size-3.5" />
                Mark Done ({selected.size})
              </Button>
            </>
          )}
          <Button size="sm" onClick={openCreate} className="gap-1">
            <Plus className="size-3.5" />
            Add Item
          </Button>
        </div>
      </div>

      {sorted.length === 0 ? (
        <p className="text-sm text-muted-foreground rounded-lg border border-dashed p-8 text-center">
          No feedback items. Add items to track design review feedback.
        </p>
      ) : (
        <ul className="space-y-2">
          {sorted.map((item) => (
            <li
              key={item.id}
              className="flex items-start gap-2 rounded-lg border border-border bg-card p-3"
            >
              <Checkbox
                checked={selected.has(item.id)}
                onCheckedChange={() => toggleSelect(item.id)}
                className="mt-1"
              />
              <GripVertical className="mt-1 size-4 shrink-0 text-muted-foreground/50" />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-medium text-sm">{item.title}</span>
                  <StatusBadge status={item.status} />
                  <span
                    className={cn(
                      'text-xs font-medium uppercase',
                      PRIORITY_COLORS[item.priority]
                    )}
                  >
                    {item.priority}
                  </span>
                </div>
                <p className="mt-1 text-xs text-muted-foreground line-clamp-2">
                  {item.description}
                </p>
                <div className="mt-2 flex flex-wrap gap-3 text-[11px] text-muted-foreground">
                  <span>Assignee: {item.assignee || '—'}</span>
                  <span>Reviewer: {item.reviewer || '—'}</span>
                  <span>Due: {formatDate(item.dueDate)}</span>
                </div>
                {item.notes && (
                  <p className="mt-1 text-xs italic text-muted-foreground">
                    {item.notes}
                  </p>
                )}
              </div>
              <div className="flex shrink-0 flex-col gap-0.5">
                <Button
                  size="icon"
                  variant="ghost"
                  className="size-7"
                  onClick={() => move(item.id, -1)}
                >
                  <ArrowUp className="size-3.5" />
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  className="size-7"
                  onClick={() => move(item.id, 1)}
                >
                  <ArrowDown className="size-3.5" />
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  className="size-7"
                  onClick={() => {
                    setEditing(item)
                    setDialogOpen(true)
                  }}
                >
                  Edit
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  className="size-7 text-destructive"
                  onClick={() =>
                    deleteFeedbackItem(
                      moduleId,
                      menuId,
                      revisionId,
                      item.id
                    )
                  }
                >
                  <Trash2 className="size-3.5" />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>
              {editing && items.some((i) => i.id === editing.id)
                ? 'Edit Feedback'
                : 'New Feedback Item'}
            </DialogTitle>
          </DialogHeader>
          {editing && (
            <div className="space-y-3">
              <Input
                placeholder="Title"
                value={editing.title}
                onChange={(e) =>
                  setEditing({ ...editing, title: e.target.value })
                }
              />
              <Textarea
                placeholder="Description"
                value={editing.description}
                onChange={(e) =>
                  setEditing({ ...editing, description: e.target.value })
                }
              />
              <div className="grid grid-cols-2 gap-2">
                <Select
                  value={editing.status}
                  onValueChange={(v) =>
                    setEditing({ ...editing, status: v as DocStatus })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="todo">Todo</SelectItem>
                    <SelectItem value="in-progress">In Progress</SelectItem>
                    <SelectItem value="done">Done</SelectItem>
                  </SelectContent>
                </Select>
                <Select
                  value={editing.priority}
                  onValueChange={(v) =>
                    setEditing({ ...editing, priority: v as Priority })
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Priority" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="critical">Critical</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Input
                placeholder="Assignee"
                value={editing.assignee}
                onChange={(e) =>
                  setEditing({ ...editing, assignee: e.target.value })
                }
              />
              <Input
                placeholder="Reviewer"
                value={editing.reviewer}
                onChange={(e) =>
                  setEditing({ ...editing, reviewer: e.target.value })
                }
              />
              <Input
                type="date"
                value={editing.dueDate}
                onChange={(e) =>
                  setEditing({ ...editing, dueDate: e.target.value })
                }
              />
              <Textarea
                placeholder="Notes"
                value={editing.notes}
                onChange={(e) =>
                  setEditing({ ...editing, notes: e.target.value })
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
