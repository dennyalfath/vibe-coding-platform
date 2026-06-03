import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { Module } from './types'
import {
  extractTocFromContent,
  extractTocFromPage,
  findMenu,
  formatDate,
  getGreeting,
  searchDocs,
  STATUS_LABELS,
} from './utils'

const mockModule: Module = {
  id: 'bom-management',
  name: 'BOM Management',
  menus: [
    {
      id: 'bom-structure',
      name: 'BOM Structure',
      status: 'done',
      documentation: {
        description: 'Multi-level BOM visualization for manufacturing ERP',
        owner: 'Sarah Kim',
        status: 'done',
        tags: ['UX'],
        lastUpdated: '2026-01-15',
        publishStatus: 'published',
      },
      meetingNotes: [
        {
          id: 'mn-1',
          title: 'BOM Hierarchy Design Review',
          date: '2026-01-10',
          participants: ['Sarah Kim'],
          summary: '',
          decisions: '',
          actionItems: '',
          relatedRevisionIds: [],
          attachments: [],
          comments: [],
        },
      ],
      revisions: [
        {
          id: 'rev-1',
          number: 1,
          title: 'Initial BOM Tree Concept',
          description: 'First-pass wireframes',
          status: 'done',
          date: '2026-01-01',
          attachments: [],
          audit: { createdBy: 'Alex', createdAt: '2026-01-01' },
          content: [],
          feedbackItems: [],
          publishStatus: 'published',
        },
      ],
    },
  ],
}

describe('STATUS_LABELS', () => {
  it('maps all doc statuses to display labels', () => {
    expect(STATUS_LABELS.todo).toBe('Todo')
    expect(STATUS_LABELS['in-progress']).toBe('In Progress')
    expect(STATUS_LABELS.done).toBe('Done')
  })
})

describe('formatDate', () => {
  it('formats ISO date strings in en-US locale', () => {
    expect(formatDate('2026-03-15')).toMatch(/Mar\s+15,\s+2026/)
  })

  it('returns the input when parsing fails', () => {
    expect(formatDate('not-a-date')).toBe('not-a-date')
  })
})

describe('getGreeting', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('returns Good morning before noon', () => {
    vi.setSystemTime(new Date('2026-06-03T09:00:00'))
    expect(getGreeting()).toBe('Good morning')
  })

  it('returns Good afternoon between noon and 5pm', () => {
    vi.setSystemTime(new Date('2026-06-03T14:00:00'))
    expect(getGreeting()).toBe('Good afternoon')
  })

  it('returns Good evening after 5pm', () => {
    vi.setSystemTime(new Date('2026-06-03T18:00:00'))
    expect(getGreeting()).toBe('Good evening')
  })
})

describe('extractTocFromContent', () => {
  it('extracts headings and subheadings with correct levels', () => {
    const toc = extractTocFromContent([
      { id: 'h1', type: 'heading', content: 'Overview' },
      { id: 'p1', type: 'paragraph', content: 'Body text' },
      { id: 'h2', type: 'subheading', content: 'Details' },
    ])
    expect(toc).toEqual([
      { id: 'h1', text: 'Overview', level: 1 },
      { id: 'h2', text: 'Details', level: 2 },
    ])
  })
})

describe('extractTocFromPage', () => {
  it('maps known section ids to labels', () => {
    const toc = extractTocFromPage(['overview', 'meeting-notes'])
    expect(toc[0].text).toBe('Documentation Overview')
    expect(toc[1].text).toBe('Meeting Notes')
  })

  it('falls back to section id for unknown sections', () => {
    const toc = extractTocFromPage(['custom-section'])
    expect(toc[0].text).toBe('custom-section')
  })
})

describe('findMenu', () => {
  it('returns module and menu when both exist', () => {
    const { module, menu } = findMenu(
      [mockModule],
      'bom-management',
      'bom-structure'
    )
    expect(module?.name).toBe('BOM Management')
    expect(menu?.name).toBe('BOM Structure')
  })

  it('returns undefined when module or menu is missing', () => {
    expect(findMenu([mockModule], 'missing', 'bom-structure').menu).toBeUndefined()
    expect(findMenu([mockModule], 'bom-management', 'missing').menu).toBeUndefined()
  })
})

describe('searchDocs', () => {
  it('returns empty array for blank query', () => {
    expect(searchDocs([mockModule], '')).toEqual([])
    expect(searchDocs([mockModule], '   ')).toEqual([])
  })

  it('finds menus by module name, menu name, or description', () => {
    const byModule = searchDocs([mockModule], 'bom management')
    expect(byModule.some((r) => r.type === 'menu')).toBe(true)

    const byDesc = searchDocs([mockModule], 'manufacturing ERP')
    expect(byDesc.some((r) => r.type === 'menu')).toBe(true)
  })

  it('finds meeting notes and revisions by title', () => {
    const meetings = searchDocs([mockModule], 'hierarchy design')
    expect(meetings.some((r) => r.type === 'meeting')).toBe(true)

    const revisions = searchDocs([mockModule], 'bom tree')
    expect(revisions.some((r) => r.type === 'revision')).toBe(true)
    expect(revisions.find((r) => r.type === 'revision')?.match).toContain('R1')
  })

  it('is case-insensitive', () => {
    const results = searchDocs([mockModule], 'BOM MANAGEMENT')
    expect(results.length).toBeGreaterThan(0)
  })
})
