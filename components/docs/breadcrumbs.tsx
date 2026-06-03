import { ChevronRight } from 'lucide-react'
import { cn } from '@/lib/utils'

export function Breadcrumbs({
  items,
  className,
}: {
  items: { label: string; onClick?: () => void }[]
  className?: string
}) {
  return (
    <nav className={cn('flex items-center gap-1 text-sm', className)} aria-label="Breadcrumb">
      {items.map((item, i) => (
        <span key={i} className="flex items-center gap-1">
          {i > 0 && <ChevronRight className="size-3.5 text-muted-foreground" />}
          {item.onClick ? (
            <button
              type="button"
              onClick={item.onClick}
              className="text-muted-foreground transition-colors hover:text-foreground"
            >
              {item.label}
            </button>
          ) : (
            <span className="font-medium text-foreground">{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  )
}
