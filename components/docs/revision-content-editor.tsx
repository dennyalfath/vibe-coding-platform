'use client'

import type { ComponentType } from 'react'
import {
  ExternalLink,
  Heading1,
  Heading2,
  Image,
  Layout,
  Plus,
  Table,
  Trash2,
  Type,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { RichTextEditor } from '@/components/docs/rich-text-editor'
import type { RevisionContentBlock } from '@/lib/docs/types'
import { generateId } from '@/lib/docs/sample-data'

export function RevisionContentEditor({
  blocks,
  onChange,
}: {
  blocks: RevisionContentBlock[]
  onChange: (blocks: RevisionContentBlock[]) => void
}) {
  const addBlock = (type: RevisionContentBlock['type']) => {
    const defaults: Record<RevisionContentBlock['type'], string> = {
      heading: 'New Section',
      subheading: 'New Subsection',
      paragraph: '<p>Enter content...</p>',
      image: '',
      table: JSON.stringify({ headers: ['Col 1', 'Col 2'], rows: [['', '']] }),
      prototype: 'https://figma.com/proto/...',
    }
    onChange([
      ...blocks,
      {
        id: generateId('blk'),
        type,
        content: defaults[type],
        meta: type === 'prototype' ? { label: 'Prototype Link' } : undefined,
      },
    ])
  }

  const update = (id: string, patch: Partial<RevisionContentBlock>) => {
    onChange(blocks.map((b) => (b.id === id ? { ...b, ...patch } : b)))
  }

  const remove = (id: string) => {
    onChange(blocks.filter((b) => b.id !== id))
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1 rounded-lg border border-border bg-muted/30 p-2">
        <ToolbarBtn icon={Heading1} label="H1" onClick={() => addBlock('heading')} />
        <ToolbarBtn icon={Heading2} label="H2" onClick={() => addBlock('subheading')} />
        <ToolbarBtn icon={Type} label="Text" onClick={() => addBlock('paragraph')} />
        <ToolbarBtn icon={Image} label="Image" onClick={() => addBlock('image')} />
        <ToolbarBtn icon={Table} label="Table" onClick={() => addBlock('table')} />
        <ToolbarBtn icon={Layout} label="Prototype" onClick={() => addBlock('prototype')} />
      </div>

      {blocks.length === 0 ? (
        <p className="text-sm text-muted-foreground text-center py-8 border border-dashed rounded-lg">
          Add content blocks to build the revision specification.
        </p>
      ) : (
        blocks.map((block) => (
          <div
            key={block.id}
            id={block.id}
            className="group relative rounded-lg border border-border bg-card p-4"
          >
            <Button
              size="icon"
              variant="ghost"
              className="absolute right-2 top-2 size-7 opacity-0 group-hover:opacity-100 text-destructive"
              onClick={() => remove(block.id)}
            >
              <Trash2 className="size-3.5" />
            </Button>

            {block.type === 'heading' && (
              <Input
                className="text-lg font-semibold border-0 shadow-none px-0 focus-visible:ring-0"
                value={block.content}
                onChange={(e) => update(block.id, { content: e.target.value })}
              />
            )}

            {block.type === 'subheading' && (
              <Input
                className="text-base font-medium border-0 shadow-none px-0 focus-visible:ring-0"
                value={block.content}
                onChange={(e) => update(block.id, { content: e.target.value })}
              />
            )}

            {block.type === 'paragraph' && (
              <RichTextEditor
                value={block.content}
                onChange={(content) => update(block.id, { content })}
                minHeight="80px"
              />
            )}

            {block.type === 'image' && (
              <div className="space-y-2">
                <Input
                  placeholder="Image URL"
                  value={block.content}
                  onChange={(e) => update(block.id, { content: e.target.value })}
                />
                <Input
                  placeholder="Alt text"
                  value={block.meta?.alt ?? ''}
                  onChange={(e) =>
                    update(block.id, {
                      meta: { ...block.meta, alt: e.target.value },
                    })
                  }
                />
                {block.content && (
                  <div className="rounded-md border border-border bg-muted/20 p-4 flex items-center justify-center min-h-[120px]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={block.content}
                      alt={block.meta?.alt ?? ''}
                      className="max-h-48 max-w-full object-contain"
                      onError={(e) => {
                        ;(e.target as HTMLImageElement).style.display = 'none'
                      }}
                    />
                  </div>
                )}
              </div>
            )}

            {block.type === 'prototype' && (
              <div className="space-y-2">
                <Input
                  placeholder="Prototype URL"
                  value={block.content}
                  onChange={(e) => update(block.id, { content: e.target.value })}
                />
                <Input
                  placeholder="Link label"
                  value={block.meta?.label ?? ''}
                  onChange={(e) =>
                    update(block.id, {
                      meta: { ...block.meta, label: e.target.value },
                    })
                  }
                />
                {block.content && (
                  <a
                    href={block.content}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-md border border-border bg-muted/40 px-4 py-3 text-sm font-medium hover:bg-muted"
                  >
                    <ExternalLink className="size-4" />
                    {block.meta?.label ?? block.content}
                  </a>
                )}
              </div>
            )}

            {block.type === 'table' && (
              <TableBlockEditor
                data={block.content}
                onChange={(content) => update(block.id, { content })}
              />
            )}
          </div>
        ))
      )}
    </div>
  )
}

function ToolbarBtn({
  icon: Icon,
  label,
  onClick,
}: {
  icon: ComponentType<{ className?: string }>
  label: string
  onClick: () => void
}) {
  return (
    <Button type="button" variant="ghost" size="sm" className="h-8 gap-1 text-xs" onClick={onClick}>
      <Icon className="size-3.5" />
      {label}
    </Button>
  )
}

function TableBlockEditor({
  data,
  onChange,
}: {
  data: string
  onChange: (json: string) => void
}) {
  let parsed = { headers: ['A', 'B'], rows: [['', '']] as string[][] }
  try {
    parsed = JSON.parse(data)
  } catch {
    /* keep default */
  }

  const setCell = (row: number, col: number, val: string) => {
    const rows = parsed.rows.map((r, i) =>
      i === row ? r.map((c, j) => (j === col ? val : c)) : r
    )
    onChange(JSON.stringify({ ...parsed, rows }))
  }

  const setHeader = (col: number, val: string) => {
    const headers = parsed.headers.map((h, i) => (i === col ? val : h))
    onChange(JSON.stringify({ ...parsed, headers }))
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-sm">
        <thead>
          <tr>
            {parsed.headers.map((h, i) => (
              <th key={i} className="border border-border p-1 bg-muted/40">
                <input
                  className="w-full bg-transparent px-2 py-1 outline-none font-medium"
                  value={h}
                  onChange={(e) => setHeader(i, e.target.value)}
                />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {parsed.rows.map((row, ri) => (
            <tr key={ri}>
              {row.map((cell, ci) => (
                <td key={ci} className="border border-border p-1">
                  <input
                    className="w-full bg-transparent px-2 py-1 outline-none"
                    value={cell}
                    onChange={(e) => setCell(ri, ci, e.target.value)}
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <Button
        type="button"
        variant="ghost"
        size="sm"
        className="mt-2"
        onClick={() =>
          onChange(
            JSON.stringify({
              headers: parsed.headers,
              rows: [...parsed.rows, parsed.headers.map(() => '')],
            })
          )
        }
      >
        <Plus className="size-3.5 mr-1" />
        Add row
      </Button>
    </div>
  )
}
