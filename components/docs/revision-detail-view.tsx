'use client'

import { useEffect } from 'react'
import { ArrowLeft, Save, Upload } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Breadcrumbs } from '@/components/docs/breadcrumbs'
import { DocumentationOverview } from '@/components/docs/documentation-overview'
import { MeetingNotesSection } from '@/components/docs/meeting-notes-section'
import { RevisionHistorySection } from '@/components/docs/revision-history-section'
import { FeedbackChecklist } from '@/components/docs/feedback-checklist'
import { RightSidebarToc } from '@/components/docs/right-sidebar-toc'
import { StatusBadge } from '@/components/docs/status-badge'
import { extractTocFromPage } from '@/lib/docs/utils'
import type { MenuItem, Module, Revision } from '@/lib/docs/types'
import { useDocsStore } from '@/lib/docs/store'
import { track } from '@/lib/docs/analytics'

export function RevisionDetailView({
  module,
  menu,
  revision,
  onBack,
  onOpenRevision,
}: {
  module: Module
  menu: MenuItem
  revision: Revision
  onBack: () => void
  onOpenRevision: (id: string) => void
}) {
  const publishRevision = useDocsStore((s) => s.publishRevision)
  const updateRevision = useDocsStore((s) => s.updateRevision)

  useEffect(() => {
    track('revision_opened', {
      module_id: module.id,
      menu_id: menu.id,
      revision_id: revision.id,
    })
  }, [module.id, menu.id, revision.id])

  const toc = extractTocFromPage([
    'overview',
    'meeting-notes',
    'revision-history',
    'feedback-checklist',
  ])

  const revisionOptions = menu.revisions.map((r) => ({
    id: r.id,
    label: `R${r.number}: ${r.title}`,
  }))

  return (
    <div className="flex min-h-0 flex-1">
      <div className="min-w-0 flex-1 overflow-y-auto">
        <div className="mx-auto max-w-3xl px-8 py-6">
          <div className="mb-6">
            <Button
              variant="ghost"
              size="sm"
              className="mb-3 -ml-2 gap-1 text-muted-foreground"
              onClick={onBack}
            >
              <ArrowLeft className="size-4" />
              Back to menu
            </Button>
            <Breadcrumbs
              items={[
                { label: module.name, onClick: onBack },
                { label: menu.name, onClick: onBack },
                { label: `R${revision.number}: ${revision.title}` },
              ]}
            />
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-2xl font-semibold tracking-tight">
                  R{revision.number}: {revision.title}
                </h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  {revision.description}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <StatusBadge status={revision.status} />
                <Badge
                  variant={
                    revision.publishStatus === 'published' ? 'default' : 'outline'
                  }
                >
                  {revision.publishStatus}
                </Badge>
                {revision.publishStatus === 'draft' && (
                  <>
                    <Button
                      size="sm"
                      variant="outline"
                      className="gap-1"
                      onClick={() =>
                        updateRevision(module.id, menu.id, revision.id, {
                          publishStatus: 'draft',
                        })
                      }
                    >
                      <Save className="size-3.5" />
                      Save Draft
                    </Button>
                    <Button
                      size="sm"
                      className="gap-1"
                      onClick={() =>
                        publishRevision(module.id, menu.id, revision.id)
                      }
                    >
                      <Upload className="size-3.5" />
                      Publish
                    </Button>
                  </>
                )}
              </div>
            </div>
          </div>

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
              revisionId={revision.id}
            />

            <RevisionHistorySection
              moduleId={module.id}
              menuId={menu.id}
              revisions={menu.revisions}
              onOpenRevision={onOpenRevision}
            />

            <FeedbackChecklist
              moduleId={module.id}
              menuId={menu.id}
              revisionId={revision.id}
              items={revision.feedbackItems}
            />
          </div>
        </div>
      </div>
      <div className="hidden shrink-0 border-l border-border px-6 py-6 lg:block">
        <RightSidebarToc items={toc} />
      </div>
    </div>
  )
}
