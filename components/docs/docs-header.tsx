'use client'

import { useState } from 'react'
import {
  Moon,
  Plus,
  Search,
  Sun,
  User,
  X,
} from 'lucide-react'
import { useTheme } from 'next-themes'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover'
import { getGreeting, searchDocs } from '@/lib/docs/utils'
import { useDocsStore } from '@/lib/docs/store'

export function DocsHeader({
  onNavigate,
  onCreateNew,
}: {
  onNavigate: (moduleId: string, menuId: string) => void
  onCreateNew: () => void
}) {
  const { theme, setTheme } = useTheme()
  const currentUser = useDocsStore((s) => s.currentUser)
  const modules = useDocsStore((s) => s.modules)
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const results = searchDocs(modules, query)

  return (
    <header className="flex h-14 shrink-0 items-center gap-4 border-b border-border bg-background px-6">
      <div className="min-w-0 flex-1">
        <p className="text-xs text-muted-foreground">
          {getGreeting()}, {currentUser.name.split(' ')[0]}
        </p>
        <h1 className="truncate text-base font-semibold tracking-tight">
          Design Team Documentation
        </h1>
      </div>

      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger asChild>
          <div className="relative w-72 max-w-[40vw]">
            <Search className="absolute left-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search docs, notes, revisions..."
              className="h-9 pl-9 pr-8"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value)
                setOpen(true)
              }}
              onFocus={() => setOpen(true)}
            />
            {query && (
              <button
                type="button"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                onClick={() => setQuery('')}
              >
                <X className="size-3.5" />
              </button>
            )}
          </div>
        </PopoverTrigger>
        {query && (
          <PopoverContent className="w-80 p-0" align="end">
            {results.length === 0 ? (
              <p className="px-4 py-6 text-center text-sm text-muted-foreground">
                No results for &ldquo;{query}&rdquo;
              </p>
            ) : (
              <ul className="max-h-64 overflow-y-auto py-1">
                {results.slice(0, 8).map((r, i) => (
                  <li key={i}>
                    <button
                      type="button"
                      className="flex w-full flex-col px-4 py-2 text-left text-sm hover:bg-muted/60"
                      onClick={() => {
                        onNavigate(r.moduleId, r.menuId)
                        setOpen(false)
                        setQuery('')
                      }}
                    >
                      <span className="font-medium">
                        {r.moduleName} / {r.menuName}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        {r.type} · {r.match}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </PopoverContent>
        )}
      </Popover>

      <Button size="sm" className="gap-1.5" onClick={onCreateNew}>
        <Plus className="size-4" />
        Create New
      </Button>

      <Button
        variant="ghost"
        size="icon"
        onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        aria-label="Toggle dark mode"
      >
        <Sun className="size-4 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
        <Moon className="absolute size-4 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
      </Button>

      <div className="flex items-center gap-2 rounded-full border border-border bg-muted/30 py-1 pl-1 pr-3">
        <div className="flex size-7 items-center justify-center rounded-full bg-primary text-xs font-medium text-primary-foreground">
          {currentUser.avatar}
        </div>
        <div className="hidden sm:block">
          <p className="text-xs font-medium leading-none">{currentUser.name}</p>
          <p className="text-[10px] text-muted-foreground">{currentUser.role}</p>
        </div>
        <User className="size-3.5 text-muted-foreground sm:hidden" />
      </div>
    </header>
  )
}
