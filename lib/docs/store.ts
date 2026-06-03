'use client'

import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { initialDocsState, generateId } from './sample-data'
import type {
  ActivityEntry,
  Comment,
  DocumentationMeta,
  FeedbackItem,
  MeetingNote,
  Module,
  Revision,
  RevisionContentBlock,
} from './types'

function logActivity(
  log: ActivityEntry[],
  action: string,
  user: string,
  entityType: string,
  entityId: string
): ActivityEntry[] {
  return [
    {
      id: generateId('act'),
      action,
      user,
      timestamp: new Date().toISOString().split('T')[0],
      entityType,
      entityId,
    },
    ...log.slice(0, 49),
  ]
}

interface DocsStore {
  modules: Module[]
  activityLog: ActivityEntry[]
  currentUser: (typeof initialDocsState)['currentUser']
  collapsedModules: Record<string, boolean>
  sidebarSearch: string

  setSidebarSearch: (q: string) => void
  toggleModuleCollapse: (moduleId: string) => void

  updateDocumentation: (
    moduleId: string,
    menuId: string,
    patch: Partial<DocumentationMeta>
  ) => void

  addMeetingNote: (moduleId: string, menuId: string, note: MeetingNote) => void
  updateMeetingNote: (
    moduleId: string,
    menuId: string,
    noteId: string,
    patch: Partial<MeetingNote>
  ) => void
  deleteMeetingNote: (moduleId: string, menuId: string, noteId: string) => void
  addMeetingComment: (
    moduleId: string,
    menuId: string,
    noteId: string,
    comment: Comment
  ) => void

  addRevision: (moduleId: string, menuId: string, revision: Revision) => void
  updateRevision: (
    moduleId: string,
    menuId: string,
    revisionId: string,
    patch: Partial<Revision>
  ) => void
  deleteRevision: (moduleId: string, menuId: string, revisionId: string) => void
  publishRevision: (moduleId: string, menuId: string, revisionId: string) => void

  updateRevisionContent: (
    moduleId: string,
    menuId: string,
    revisionId: string,
    content: RevisionContentBlock[]
  ) => void

  addFeedbackItem: (
    moduleId: string,
    menuId: string,
    revisionId: string,
    item: FeedbackItem
  ) => void
  updateFeedbackItem: (
    moduleId: string,
    menuId: string,
    revisionId: string,
    itemId: string,
    patch: Partial<FeedbackItem>
  ) => void
  deleteFeedbackItem: (
    moduleId: string,
    menuId: string,
    revisionId: string,
    itemId: string
  ) => void
  reorderFeedbackItems: (
    moduleId: string,
    menuId: string,
    revisionId: string,
    orderedIds: string[]
  ) => void
  bulkUpdateFeedbackStatus: (
    moduleId: string,
    menuId: string,
    revisionId: string,
    itemIds: string[],
    status: FeedbackItem['status']
  ) => void

  addMenu: (moduleId: string, name: string) => void
}

function updateMenu<T>(
  modules: Module[],
  moduleId: string,
  menuId: string,
  updater: (menu: Module['menus'][0]) => Module['menus'][0]
): Module[] {
  return modules.map((mod) =>
    mod.id !== moduleId
      ? mod
      : {
          ...mod,
          menus: mod.menus.map((menu) =>
            menu.id !== menuId ? menu : updater(menu)
          ),
        }
  )
}

export const useDocsStore = create<DocsStore>()(
  persist(
    (set, get) => ({
      modules: initialDocsState.modules,
      activityLog: initialDocsState.activityLog,
      currentUser: initialDocsState.currentUser,
      collapsedModules: {},
      sidebarSearch: '',

      setSidebarSearch: (q) => set({ sidebarSearch: q }),
      toggleModuleCollapse: (moduleId) =>
        set((s) => ({
          collapsedModules: {
            ...s.collapsedModules,
            [moduleId]: !s.collapsedModules[moduleId],
          },
        })),

      updateDocumentation: (moduleId, menuId, patch) => {
        const user = get().currentUser.name
        set((s) => ({
          modules: updateMenu(s.modules, moduleId, menuId, (menu) => ({
            ...menu,
            documentation: {
              ...menu.documentation,
              ...patch,
              lastUpdated: new Date().toISOString().split('T')[0],
            },
            status: patch.status ?? menu.status,
          })),
          activityLog: logActivity(
            s.activityLog,
            'Updated documentation',
            user,
            'documentation',
            menuId
          ),
        }))
      },

      addMeetingNote: (moduleId, menuId, note) => {
        const user = get().currentUser.name
        set((s) => ({
          modules: updateMenu(s.modules, moduleId, menuId, (menu) => ({
            ...menu,
            meetingNotes: [note, ...menu.meetingNotes],
          })),
          activityLog: logActivity(
            s.activityLog,
            `Added meeting note: ${note.title}`,
            user,
            'meeting',
            note.id
          ),
        }))
      },

      updateMeetingNote: (moduleId, menuId, noteId, patch) => {
        const user = get().currentUser.name
        set((s) => ({
          modules: updateMenu(s.modules, moduleId, menuId, (menu) => ({
            ...menu,
            meetingNotes: menu.meetingNotes.map((n) =>
              n.id === noteId ? { ...n, ...patch } : n
            ),
          })),
          activityLog: logActivity(
            s.activityLog,
            'Updated meeting note',
            user,
            'meeting',
            noteId
          ),
        }))
      },

      deleteMeetingNote: (moduleId, menuId, noteId) => {
        const user = get().currentUser.name
        set((s) => ({
          modules: updateMenu(s.modules, moduleId, menuId, (menu) => ({
            ...menu,
            meetingNotes: menu.meetingNotes.filter((n) => n.id !== noteId),
          })),
          activityLog: logActivity(
            s.activityLog,
            'Deleted meeting note',
            user,
            'meeting',
            noteId
          ),
        }))
      },

      addMeetingComment: (moduleId, menuId, noteId, comment) =>
        set((s) => ({
          modules: updateMenu(s.modules, moduleId, menuId, (menu) => ({
            ...menu,
            meetingNotes: menu.meetingNotes.map((n) =>
              n.id === noteId
                ? { ...n, comments: [...n.comments, comment] }
                : n
            ),
          })),
        })),

      addRevision: (moduleId, menuId, revision) => {
        const user = get().currentUser.name
        set((s) => ({
          modules: updateMenu(s.modules, moduleId, menuId, (menu) => ({
            ...menu,
            revisions: [revision, ...menu.revisions],
          })),
          activityLog: logActivity(
            s.activityLog,
            `Created revision R${revision.number}`,
            user,
            'revision',
            revision.id
          ),
        }))
      },

      updateRevision: (moduleId, menuId, revisionId, patch) => {
        const user = get().currentUser.name
        set((s) => ({
          modules: updateMenu(s.modules, moduleId, menuId, (menu) => ({
            ...menu,
            revisions: menu.revisions.map((r) =>
              r.id === revisionId
                ? {
                    ...r,
                    ...patch,
                    audit: {
                      ...r.audit,
                      editedBy: user,
                      editedAt: new Date().toISOString().split('T')[0],
                    },
                  }
                : r
            ),
          })),
          activityLog: logActivity(
            s.activityLog,
            'Updated revision',
            user,
            'revision',
            revisionId
          ),
        }))
      },

      deleteRevision: (moduleId, menuId, revisionId) => {
        const user = get().currentUser.name
        set((s) => ({
          modules: updateMenu(s.modules, moduleId, menuId, (menu) => ({
            ...menu,
            revisions: menu.revisions.filter((r) => r.id !== revisionId),
          })),
          activityLog: logActivity(
            s.activityLog,
            'Deleted revision',
            user,
            'revision',
            revisionId
          ),
        }))
      },

      publishRevision: (moduleId, menuId, revisionId) => {
        const user = get().currentUser.name
        const today = new Date().toISOString().split('T')[0]
        set((s) => ({
          modules: updateMenu(s.modules, moduleId, menuId, (menu) => ({
            ...menu,
            revisions: menu.revisions.map((r) =>
              r.id === revisionId
                ? {
                    ...r,
                    publishStatus: 'published' as const,
                    status: 'done' as const,
                    audit: {
                      ...r.audit,
                      publishedBy: user,
                      publishedAt: today,
                    },
                  }
                : r
            ),
          })),
          activityLog: logActivity(
            s.activityLog,
            'Published revision',
            user,
            'revision',
            revisionId
          ),
        }))
      },

      updateRevisionContent: (moduleId, menuId, revisionId, content) =>
        set((s) => ({
          modules: updateMenu(s.modules, moduleId, menuId, (menu) => ({
            ...menu,
            revisions: menu.revisions.map((r) =>
              r.id === revisionId ? { ...r, content } : r
            ),
          })),
        })),

      addFeedbackItem: (moduleId, menuId, revisionId, item) =>
        set((s) => ({
          modules: updateMenu(s.modules, moduleId, menuId, (menu) => ({
            ...menu,
            revisions: menu.revisions.map((r) =>
              r.id === revisionId
                ? { ...r, feedbackItems: [...r.feedbackItems, item] }
                : r
            ),
          })),
        })),

      updateFeedbackItem: (moduleId, menuId, revisionId, itemId, patch) =>
        set((s) => ({
          modules: updateMenu(s.modules, moduleId, menuId, (menu) => ({
            ...menu,
            revisions: menu.revisions.map((r) =>
              r.id === revisionId
                ? {
                    ...r,
                    feedbackItems: r.feedbackItems.map((f) =>
                      f.id === itemId ? { ...f, ...patch } : f
                    ),
                  }
                : r
            ),
          })),
        })),

      deleteFeedbackItem: (moduleId, menuId, revisionId, itemId) =>
        set((s) => ({
          modules: updateMenu(s.modules, moduleId, menuId, (menu) => ({
            ...menu,
            revisions: menu.revisions.map((r) =>
              r.id === revisionId
                ? {
                    ...r,
                    feedbackItems: r.feedbackItems.filter(
                      (f) => f.id !== itemId
                    ),
                  }
                : r
            ),
          })),
        })),

      reorderFeedbackItems: (moduleId, menuId, revisionId, orderedIds) =>
        set((s) => ({
          modules: updateMenu(s.modules, moduleId, menuId, (menu) => ({
            ...menu,
            revisions: menu.revisions.map((r) => {
              if (r.id !== revisionId) return r
              const map = new Map(
                r.feedbackItems.map((f) => [f.id, f] as const)
              )
              return {
                ...r,
                feedbackItems: orderedIds
                  .map((id, order) => {
                    const item = map.get(id)
                    return item ? { ...item, order } : null
                  })
                  .filter(Boolean) as FeedbackItem[],
              }
            }),
          })),
        })),

      bulkUpdateFeedbackStatus: (
        moduleId,
        menuId,
        revisionId,
        itemIds,
        status
      ) =>
        set((s) => ({
          modules: updateMenu(s.modules, moduleId, menuId, (menu) => ({
            ...menu,
            revisions: menu.revisions.map((r) =>
              r.id === revisionId
                ? {
                    ...r,
                    feedbackItems: r.feedbackItems.map((f) =>
                      itemIds.includes(f.id) ? { ...f, status } : f
                    ),
                  }
                : r
            ),
          })),
        })),

      addMenu: (moduleId, name) => {
        const user = get().currentUser.name
        const menuId = generateId('menu')
        set((s) => ({
          modules: s.modules.map((mod) =>
            mod.id !== moduleId
              ? mod
              : {
                  ...mod,
                  menus: [
                    ...mod.menus,
                    {
                      id: menuId,
                      name,
                      status: 'todo' as const,
                      documentation: {
                        description: '',
                        owner: user,
                        status: 'todo' as const,
                        tags: [],
                        lastUpdated: new Date().toISOString().split('T')[0],
                        publishStatus: 'draft' as const,
                      },
                      meetingNotes: [],
                      revisions: [],
                    },
                  ],
                }
          ),
          activityLog: logActivity(
            s.activityLog,
            `Created menu: ${name}`,
            user,
            'menu',
            menuId
          ),
        }))
      },
    }),
    {
      name: 'design-team-docs',
      partialize: (s) => ({
        modules: s.modules,
        activityLog: s.activityLog,
        collapsedModules: s.collapsedModules,
      }),
    }
  )
)
