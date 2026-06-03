export type DocStatus = 'todo' | 'in-progress' | 'done'
export type PublishStatus = 'draft' | 'published'
export type Priority = 'low' | 'medium' | 'high' | 'critical'

export interface Attachment {
  id: string
  name: string
  url: string
  size: string
}

export interface Comment {
  id: string
  author: string
  content: string
  createdAt: string
  mentions?: string[]
}

export interface ActivityEntry {
  id: string
  action: string
  user: string
  timestamp: string
  entityType: string
  entityId: string
}

export interface AuditTrail {
  createdBy: string
  createdAt: string
  editedBy?: string
  editedAt?: string
  publishedBy?: string
  publishedAt?: string
}

export interface DocumentationMeta {
  description: string
  owner: string
  status: DocStatus
  tags: string[]
  lastUpdated: string
  publishStatus: PublishStatus
}

export interface MeetingNote {
  id: string
  title: string
  date: string
  participants: string[]
  summary: string
  decisions: string
  actionItems: string
  relatedRevisionIds: string[]
  attachments: Attachment[]
  comments: Comment[]
}

export interface RevisionContentBlock {
  id: string
  type: 'heading' | 'subheading' | 'paragraph' | 'image' | 'table' | 'prototype'
  content: string
  meta?: Record<string, string>
}

export interface FeedbackItem {
  id: string
  title: string
  description: string
  status: DocStatus
  priority: Priority
  assignee: string
  reviewer: string
  dueDate: string
  notes: string
  order: number
  comments: Comment[]
}

export interface Revision {
  id: string
  number: number
  title: string
  description: string
  status: DocStatus
  date: string
  attachments: Attachment[]
  audit: AuditTrail
  content: RevisionContentBlock[]
  feedbackItems: FeedbackItem[]
  publishStatus: PublishStatus
}

export interface MenuItem {
  id: string
  name: string
  status: DocStatus
  documentation: DocumentationMeta
  meetingNotes: MeetingNote[]
  revisions: Revision[]
}

export interface Module {
  id: string
  name: string
  collapsed?: boolean
  menus: MenuItem[]
}

export interface DocsUser {
  name: string
  role: string
  avatar: string
}

export interface DocsState {
  modules: Module[]
  activityLog: ActivityEntry[]
  currentUser: DocsUser
}
