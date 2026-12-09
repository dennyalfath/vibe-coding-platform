'use client'

import { useState, type ReactNode } from 'react'
import { Pencil, Save, Tag } from 'lucide-react'
import { Badge } from '@/components/ui/badge'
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
import { StatusBadge } from '@/components/docs/status-badge'
import { formatDate } from '@/lib/docs/utils'
import type { DocumentationMeta, DocStatus } from '@/lib/docs/types'
import { useDocsStore } from '@/lib/docs/store'
import { track } from '@/lib/docs/analytics'

export function DocumentationOverview({
  moduleId,
  menuId,
  moduleName,
  menuName,
  documentation,
}: {
  moduleId: string
  menuId: string
  moduleName: string
  menuName: string
  documentation: DocumentationMeta
}) {
  const updateDocumentation = useDocsStore((s) => s.updateDocumentation)
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(documentation)

  const save = () => {
    const wasEmpty = !documentation.description?.trim()
    const changed = draft.description !== documentation.description
    updateDocumentation(moduleId, menuId, draft)
    if (changed) {
      track('menu_description_edited', {
        module_id: moduleId,
        menu_id: menuId,
        is_first_edit: wasEmpty,
      })
    }
    setEditing(false)
  }

  return (
    <section id="overview" className="scroll-mt-24">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            {moduleName}
          </p>
          <h2 className="text-xl font-semibold tracking-tight">{menuName}</h2>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant={documentation.publishStatus === 'published' ? 'default' : 'outline'}>
            {documentation.publishStatus === 'published' ? 'Published' : 'Draft'}
          </Badge>
          {editing ? (
            <Button size="sm" onClick={save} className="gap-1">
              <Save className="size-3.5" />
              Save
            </Button>
          ) : (
            <Button
              size="sm"
              variant="outline"
              onClick={() => {
                setDraft(documentation)
                setEditing(true)
              }}
              className="gap-1"
            >
              <Pencil className="size-3.5" />
              Edit
            </Button>
          )}
        </div>
      </div>

      <div className="grid gap-4 rounded-lg border border-border bg-card p-5 sm:grid-cols-2 lg:grid-cols-3">
        <Field label="Description" className="sm:col-span-2 lg:col-span-3">
          {editing ? (
            <Textarea
              value={draft.description}
              onChange={(e) =>
                setDraft({ ...draft, description: e.target.value })
              }
              rows={3}
            />
          ) : (
            <p className="text-sm text-muted-foreground leading-relaxed">
              {documentation.description || 'No description yet.'}
            </p>
          )}
        </Field>
        <Field label="Owner">
          {editing ? (
            <Input
              value={draft.owner}
              onChange={(e) => setDraft({ ...draft, owner: e.target.value })}
            />
          ) : (
            <p className="text-sm font-medium">{documentation.owner}</p>
          )}
        </Field>
        <Field label="Status">
          {editing ? (
            <Select
              value={draft.status}
              onValueChange={(v) =>
                setDraft({ ...draft, status: v as DocStatus })
              }
            >
              <SelectTrigger className="h-9">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="todo">Todo</SelectItem>
                <SelectItem value="in-progress">In Progress</SelectItem>
                <SelectItem value="done">Done</SelectItem>
              </SelectContent>
            </Select>
          ) : (
            <StatusBadge status={documentation.status} />
          )}
        </Field>
        <Field label="Last Updated">
          <p className="text-sm">{formatDate(documentation.lastUpdated)}</p>
        </Field>
        <Field label="Tags" className="sm:col-span-2 lg:col-span-3">
          {editing ? (
            <Input
              value={draft.tags.join(', ')}
              onChange={(e) =>
                setDraft({
                  ...draft,
                  tags: e.target.value.split(',').map((t) => t.trim()).filter(Boolean),
                })
              }
              placeholder="UX, Manufacturing, Core"
            />
          ) : (
            <div className="flex flex-wrap gap-1.5">
              {documentation.tags.length === 0 ? (
                <span className="text-sm text-muted-foreground">No tags</span>
              ) : (
                documentation.tags.map((tag) => (
                  <Badge key={tag} variant="secondary" className="gap-1">
                    <Tag className="size-3" />
                    {tag}
                  </Badge>
                ))
              )}
            </div>
          )}
        </Field>
      </div>
    </section>
  )
}

function Field({
  label,
  children,
  className,
}: {
  label: string
  children: ReactNode
  className?: string
}) {
  return (
    <div className={className}>
      <p className="mb-1 text-xs font-medium text-muted-foreground">{label}</p>
      {children}
    </div>
  )
}
