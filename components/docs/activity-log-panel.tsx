'use client'

import { History } from 'lucide-react'
import { formatDate } from '@/lib/docs/utils'
import { useDocsStore } from '@/lib/docs/store'

export function ActivityLogPanel() {
  const activityLog = useDocsStore((s) => s.activityLog)

  return (
    <div className="rounded-lg border border-border bg-card p-4">
      <div className="mb-3 flex items-center gap-2 text-sm font-semibold">
        <History className="size-4 text-muted-foreground" />
        Activity Log
      </div>
      <ul className="max-h-48 space-y-2 overflow-y-auto">
        {activityLog.slice(0, 10).map((entry) => (
          <li
            key={entry.id}
            className="flex gap-3 text-xs border-b border-border/50 pb-2 last:border-0"
          >
            <span className="shrink-0 text-muted-foreground w-20">
              {formatDate(entry.timestamp)}
            </span>
            <span className="text-foreground">
              <strong>{entry.user}</strong> {entry.action}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}
