import type { DocStatus, Module, RevisionContentBlock } from './types'

export const STATUS_LABELS: Record<DocStatus, string> = {
  todo: 'Todo',
  'in-progress': 'In Progress',
  done: 'Done',
}

export const STATUS_COLORS: Record<DocStatus, string> = {
  todo: 'bg-zinc-200 text-zinc-700 dark:bg-zinc-700 dark:text-zinc-300',
  'in-progress': 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-300',
  done: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-300',
}

export const PRIORITY_COLORS = {
  low: 'text-muted-foreground',
  medium: 'text-blue-600 dark:text-blue-400',
  high: 'text-amber-600 dark:text-amber-400',
  critical: 'text-red-600 dark:text-red-400',
} as const

export function formatDate(date: string) {
  try {
    const parsed = new Date(date)
    if (Number.isNaN(parsed.getTime())) return date
    return parsed.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    })
  } catch {
    return date
  }
}

export function getGreeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 17) return 'Good afternoon'
  return 'Good evening'
}

export interface TocItem {
  id: string
  text: string
  level: number
}

export function extractTocFromContent(blocks: RevisionContentBlock[]): TocItem[] {
  return blocks
    .filter((b) => b.type === 'heading' || b.type === 'subheading')
    .map((b) => ({
      id: b.id,
      text: b.content,
      level: b.type === 'heading' ? 1 : 2,
    }))
}

export function extractTocFromPage(sectionIds: string[]): TocItem[] {
  const labels: Record<string, string> = {
    overview: 'Documentation Overview',
    'meeting-notes': 'Meeting Notes',
    'revision-history': 'Revision History',
    'revision-content': 'Revision Content',
    'feedback-checklist': 'Feedback Checklist',
  }
  return sectionIds.map((id, i) => ({
    id,
    text: labels[id] ?? id,
    level: 1,
  }))
}

export function findMenu(
  modules: Module[],
  moduleId: string,
  menuId: string
) {
  const mod = modules.find((m) => m.id === moduleId)
  const menu = mod?.menus.find((m) => m.id === menuId)
  return { module: mod, menu }
}

export function searchDocs(modules: Module[], query: string) {
  const q = query.toLowerCase().trim()
  if (!q) return []

  const results: {
    moduleId: string
    moduleName: string
    menuId: string
    menuName: string
    match: string
    type: string
  }[] = []

  for (const mod of modules) {
    for (const menu of mod.menus) {
      if (
        mod.name.toLowerCase().includes(q) ||
        menu.name.toLowerCase().includes(q) ||
        menu.documentation.description.toLowerCase().includes(q)
      ) {
        results.push({
          moduleId: mod.id,
          moduleName: mod.name,
          menuId: menu.id,
          menuName: menu.name,
          match: menu.documentation.description.slice(0, 80),
          type: 'menu',
        })
      }
      for (const note of menu.meetingNotes) {
        if (note.title.toLowerCase().includes(q)) {
          results.push({
            moduleId: mod.id,
            moduleName: mod.name,
            menuId: menu.id,
            menuName: menu.name,
            match: note.title,
            type: 'meeting',
          })
        }
      }
      for (const rev of menu.revisions) {
        if (
          rev.title.toLowerCase().includes(q) ||
          rev.description.toLowerCase().includes(q)
        ) {
          results.push({
            moduleId: mod.id,
            moduleName: mod.name,
            menuId: menu.id,
            menuName: menu.name,
            match: `R${rev.number}: ${rev.title}`,
            type: 'revision',
          })
        }
      }
    }
  }
  return results
}
