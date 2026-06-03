'use client'

import { ChevronRight, FileText, Search } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { ScrollArea } from '@/components/ui/scroll-area'
import { StatusBadge } from '@/components/docs/status-badge'
import { cn } from '@/lib/utils'
import { useDocsStore } from '@/lib/docs/store'

export function LeftSidebar({
  moduleId,
  menuId,
  onSelect,
}: {
  moduleId: string | null
  menuId: string | null
  onSelect: (moduleId: string, menuId: string) => void
}) {
  const modules = useDocsStore((s) => s.modules)
  const sidebarSearch = useDocsStore((s) => s.sidebarSearch)
  const setSidebarSearch = useDocsStore((s) => s.setSidebarSearch)
  const collapsedModules = useDocsStore((s) => s.collapsedModules)
  const toggleModuleCollapse = useDocsStore((s) => s.toggleModuleCollapse)

  const q = sidebarSearch.toLowerCase()

  return (
    <aside className="flex w-64 shrink-0 flex-col border-r border-border bg-sidebar">
      <div className="border-b border-sidebar-border px-3 py-3">
        <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Documentation Explorer
        </p>
        <div className="relative">
          <Search className="absolute left-2 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Filter modules..."
            className="h-8 bg-background pl-8 text-xs"
            value={sidebarSearch}
            onChange={(e) => setSidebarSearch(e.target.value)}
          />
        </div>
      </div>
      <ScrollArea className="flex-1">
        <nav className="space-y-1 p-2">
          {modules.map((mod) => {
            const filteredMenus = mod.menus.filter(
              (m) =>
                !q ||
                mod.name.toLowerCase().includes(q) ||
                m.name.toLowerCase().includes(q)
            )
            if (q && filteredMenus.length === 0) return null

            const collapsed = collapsedModules[mod.id] ?? false

            return (
              <div key={mod.id} className="rounded-md">
                <button
                  type="button"
                  className="flex w-full items-center gap-1 rounded-md px-2 py-1.5 text-left text-sm font-medium text-foreground hover:bg-sidebar-accent"
                  onClick={() => toggleModuleCollapse(mod.id)}
                >
                  <ChevronRight
                    className={cn(
                      'size-3.5 shrink-0 text-muted-foreground transition-transform',
                      !collapsed && 'rotate-90'
                    )}
                  />
                  <span className="truncate">{mod.name}</span>
                </button>
                {!collapsed && (
                  <ul className="ml-3 border-l border-sidebar-border pl-2">
                    {filteredMenus.map((menu) => {
                      const active =
                        moduleId === mod.id && menuId === menu.id
                      return (
                        <li key={menu.id}>
                          <button
                            type="button"
                            onClick={() => onSelect(mod.id, menu.id)}
                            className={cn(
                              'group flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm transition-colors',
                              active
                                ? 'bg-sidebar-accent font-medium text-sidebar-accent-foreground'
                                : 'text-muted-foreground hover:bg-sidebar-accent/50 hover:text-foreground'
                            )}
                          >
                            <FileText className="size-3.5 shrink-0 opacity-60" />
                            <span className="min-w-0 flex-1 truncate">
                              {menu.name}
                            </span>
                            <StatusBadge
                              status={menu.status}
                              className="scale-90 opacity-80 group-hover:opacity-100"
                            />
                          </button>
                        </li>
                      )
                    })}
                  </ul>
                )}
              </div>
            )
          })}
        </nav>
      </ScrollArea>
    </aside>
  )
}
