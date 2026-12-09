'use client'

import { track } from '@/lib/docs/analytics'
import { useCallback, useMemo, useState } from 'react'
import { useQueryState } from 'nuqs'
import { DocsHeader } from '@/components/docs/docs-header'
import { LeftSidebar } from '@/components/docs/left-sidebar'
import { MenuPageView } from '@/components/docs/menu-page-view'
import { RevisionDetailView } from '@/components/docs/revision-detail-view'
import { DocsWelcome } from '@/components/docs/docs-welcome'
import { CreateNewDialog } from '@/components/docs/create-new-dialog'
import { findMenu } from '@/lib/docs/utils'
import { useDocsStore } from '@/lib/docs/store'

export function DocsApp() {
  const modules = useDocsStore((s) => s.modules)
  const [moduleId, setModuleId] = useQueryState('module')
  const [menuId, setMenuId] = useQueryState('menu')
  const [revisionId, setRevisionId] = useQueryState('revision')
  const [createOpen, setCreateOpen] = useState(false)

  const navigate = useCallback(
    (modId: string, menId: string, revId?: string | null) => {
      setModuleId(modId)
      setMenuId(menId)
      setRevisionId(revId ?? null)
    },
    [setModuleId, setMenuId, setRevisionId]
  )

  const { module, menu } = useMemo(
    () =>
      moduleId && menuId
        ? findMenu(modules, moduleId, menuId)
        : { module: undefined, menu: undefined },
    [modules, moduleId, menuId]
  )

  const revision = useMemo(() => {
    if (!menu || !revisionId) return undefined
    return menu.revisions.find((r) => r.id === revisionId)
  }, [menu, revisionId])

  const showRevisionDetail = Boolean(module && menu && revision)

  return (
    <div className="docs-app flex h-screen flex-col bg-background text-foreground">
      <DocsHeader
        onNavigate={(modId, menId) => navigate(modId, menId)}
        onCreateNew={() => {
          track('menu_create_started', { module_count: modules.length })
          setCreateOpen(true)
        }}
      />
      <div className="flex min-h-0 flex-1">
        <LeftSidebar
          moduleId={moduleId}
          menuId={menuId}
          onSelect={(modId, menId) => navigate(modId, menId, null)}
        />
        {showRevisionDetail && module && menu && revision ? (
          <RevisionDetailView
            module={module}
            menu={menu}
            revision={revision}
            onBack={() => setRevisionId(null)}
            onOpenRevision={(id) => setRevisionId(id)}
          />
        ) : module && menu ? (
          <MenuPageView
            module={module}
            menu={menu}
            onOpenRevision={(id) => setRevisionId(id)}
          />
        ) : (
          <DocsWelcome />
        )}
      </div>
      <CreateNewDialog
        open={createOpen}
        onOpenChange={setCreateOpen}
        onCreated={(modId, menId) => navigate(modId, menId)}
      />
    </div>
  )
}
