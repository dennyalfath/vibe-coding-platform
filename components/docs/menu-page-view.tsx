'use client'

import { DocumentationOverview } from '@/components/docs/documentation-overview'
import { MeetingNotesSection } from '@/components/docs/meeting-notes-section'
import { RevisionHistorySection } from '@/components/docs/revision-history-section'
import { ActivityLogPanel } from '@/components/docs/activity-log-panel'
import { RightSidebarToc } from '@/components/docs/right-sidebar-toc'
import { Breadcrumbs } from '@/components/docs/breadcrumbs'
import { extractTocFromPage } from '@/lib/docs/utils'
import type { MenuItem, Module } from '@/lib/docs/types'

export function MenuPageView({
  module,
  menu,
  onOpenRevision,
}: {
  module: Module
  menu: MenuItem
  onOpenRevision: (revisionId: string) => void
}) {
  const toc = extractTocFromPage([
    'overview',
    'meeting-notes',
    'revision-history',
  ])

  const revisionOptions = menu.revisions.map((r) => ({
    id: r.id,
    label: `R${r.number}: ${r.title}`,
  }))

  return (
    <div className="flex min-h-0 flex-1">
      <div className="min-w-0 flex-1 overflow-y-auto">
        <div className="mx-auto max-w-3xl px-8 py-6">
          <Breadcrumbs
            items={[
              { label: 'Documentation', onClick: undefined },
              { label: module.name },
              { label: menu.name },
            ]}
            className="mb-6"
          />
          <div className="space-y-12 pb-16">
            <DocumentationOverview
              moduleId={module.id}
              menuId={menu.id}
              moduleName={module.name}
              menuName={menu.name}
              documentation={menu.documentation}
            />
            <MeetingNotesSection
              moduleId={module.id}
              menuId={menu.id}
              notes={menu.meetingNotes}
              revisionOptions={revisionOptions}
            />
            <RevisionHistorySection
              moduleId={module.id}
              menuId={menu.id}
              revisions={menu.revisions}
              onOpenRevision={onOpenRevision}
            />
            <ActivityLogPanel />
          </div>
        </div>
      </div>
      <div className="hidden shrink-0 border-l border-border px-6 py-6 lg:block">
        <RightSidebarToc items={toc} />
      </div>
    </div>
  )
}
