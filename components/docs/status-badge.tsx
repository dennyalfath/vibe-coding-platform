import { cn } from '@/lib/utils'
import { STATUS_COLORS, STATUS_LABELS } from '@/lib/docs/utils'
import type { DocStatus } from '@/lib/docs/types'

export function StatusBadge({
  status,
  className,
}: {
  status: DocStatus
  className?: string
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium',
        STATUS_COLORS[status],
        className
      )}
    >
      <span
        className={cn(
          'mr-1.5 size-1.5 rounded-full',
          status === 'todo' && 'bg-zinc-500',
          status === 'in-progress' && 'bg-amber-500',
          status === 'done' && 'bg-emerald-500'
        )}
      />
      {STATUS_LABELS[status]}
    </span>
  )
}
