import type { DocsState } from './types'

const daysAgo = (n: number) =>
  new Date(Date.now() - n * 86400000).toISOString().split('T')[0]

export const initialDocsState: DocsState = {
  currentUser: {
    name: 'Alex Chen',
    role: 'Product Designer',
    avatar: 'AC',
  },
  activityLog: [
    {
      id: 'act-1',
      action: 'Published revision R3',
      user: 'Sarah Kim',
      timestamp: daysAgo(1),
      entityType: 'revision',
      entityId: 'rev-bom-3',
    },
    {
      id: 'act-2',
      action: 'Added meeting note',
      user: 'Alex Chen',
      timestamp: daysAgo(2),
      entityType: 'meeting',
      entityId: 'mn-bom-1',
    },
    {
      id: 'act-3',
      action: 'Updated feedback checklist',
      user: 'James Park',
      timestamp: daysAgo(3),
      entityType: 'feedback',
      entityId: 'fb-1',
    },
  ],
  modules: [
    {
      id: 'bom-management',
      name: 'BOM Management',
      menus: [
        {
          id: 'bom-structure',
          name: 'BOM Structure & Hierarchy',
          status: 'done',
          documentation: {
            description:
              'Design specifications for multi-level BOM visualization, parent-child relationships, and phantom assembly handling in manufacturing ERP workflows.',
            owner: 'Sarah Kim',
            status: 'done',
            tags: ['UX', 'Manufacturing', 'Core'],
            lastUpdated: daysAgo(2),
            publishStatus: 'published',
          },
          meetingNotes: [
            {
              id: 'mn-bom-1',
              title: 'BOM Hierarchy Design Review',
              date: daysAgo(5),
              participants: ['Sarah Kim', 'Alex Chen', 'James Park', 'Maria Lopez'],
              summary:
                '<p>Reviewed the expandable tree view for BOM structures up to 8 levels deep. Agreed on lazy-loading for large assemblies.</p>',
              decisions:
                '<ul><li>Use accordion pattern for level expansion</li><li>Show quantity and UOM inline</li><li>Phantom items styled with dashed border</li></ul>',
              actionItems:
                '<ul><li>Alex: Update Figma prototypes by Friday</li><li>James: Validate API pagination limits</li></ul>',
              relatedRevisionIds: ['rev-bom-2', 'rev-bom-3'],
              attachments: [
                {
                  id: 'att-1',
                  name: 'bom-tree-wireframe.pdf',
                  url: '#',
                  size: '2.4 MB',
                },
              ],
              comments: [
                {
                  id: 'c-1',
                  author: 'James Park',
                  content: '@Alex Chen can we add bulk expand/collapse?',
                  createdAt: daysAgo(4),
                  mentions: ['Alex Chen'],
                },
              ],
            },
          ],
          revisions: [
            {
              id: 'rev-bom-1',
              number: 1,
              title: 'Initial BOM Tree Concept',
              description: 'First-pass wireframes for BOM hierarchy explorer',
              status: 'done',
              date: daysAgo(30),
              publishStatus: 'published',
              attachments: [],
              audit: {
                createdBy: 'Alex Chen',
                createdAt: daysAgo(30),
                publishedBy: 'Sarah Kim',
                publishedAt: daysAgo(28),
              },
              content: [
                {
                  id: 'blk-1',
                  type: 'heading',
                  content: 'BOM Tree Explorer',
                },
                {
                  id: 'blk-2',
                  type: 'paragraph',
                  content:
                    'Initial concept showing flat list with indent levels. User testing revealed need for collapsible groups.',
                },
              ],
              feedbackItems: [],
            },
            {
              id: 'rev-bom-3',
              number: 3,
              title: 'Production-Ready BOM Explorer',
              description:
                'Final design with lazy-loading, inline editing, and phantom item indicators',
              status: 'in-progress',
              date: daysAgo(2),
              publishStatus: 'draft',
              attachments: [
                {
                  id: 'att-2',
                  name: 'bom-explorer-v3.fig',
                  url: '#',
                  size: '8.1 MB',
                },
              ],
              audit: {
                createdBy: 'Alex Chen',
                createdAt: daysAgo(10),
                editedBy: 'Sarah Kim',
                editedAt: daysAgo(2),
              },
              content: [
                {
                  id: 'blk-3',
                  type: 'heading',
                  content: 'BOM Explorer — Final Specification',
                },
                {
                  id: 'blk-4',
                  type: 'subheading',
                  content: 'Interaction Model',
                },
                {
                  id: 'blk-5',
                  type: 'paragraph',
                  content:
                    'Users can expand/collapse nodes, drag to reorder (with validation), and inline-edit quantities for authorized roles.',
                },
                {
                  id: 'blk-6',
                  type: 'prototype',
                  content: 'https://figma.com/proto/bom-explorer-v3',
                  meta: { label: 'Figma Prototype — BOM Explorer v3' },
                },
                {
                  id: 'blk-7',
                  type: 'table',
                  content: JSON.stringify({
                    headers: ['Field', 'Type', 'Required'],
                    rows: [
                      ['Item Number', 'string', 'Yes'],
                      ['Quantity', 'decimal', 'Yes'],
                      ['UOM', 'enum', 'Yes'],
                      ['Phantom Flag', 'boolean', 'No'],
                    ],
                  }),
                },
              ],
              feedbackItems: [
                {
                  id: 'fb-1',
                  title: 'Phantom item visual distinction',
                  description:
                    'Phantom assemblies need clearer visual treatment than regular components',
                  status: 'in-progress',
                  priority: 'high',
                  assignee: 'Alex Chen',
                  reviewer: 'Sarah Kim',
                  dueDate: daysAgo(-3),
                  notes: 'Trying dashed border + muted background',
                  order: 0,
                  comments: [],
                },
                {
                  id: 'fb-2',
                  title: 'Bulk quantity edit modal',
                  description: 'Support editing quantities for multiple selected items',
                  status: 'todo',
                  priority: 'medium',
                  assignee: 'James Park',
                  reviewer: 'Maria Lopez',
                  dueDate: daysAgo(-7),
                  notes: '',
                  order: 1,
                  comments: [],
                },
              ],
            },
          ],
        },
        {
          id: 'bom-costing',
          name: 'Cost Roll-up & Analysis',
          status: 'in-progress',
          documentation: {
            description:
              'UI for rolled-up material costs, labor burden, and overhead allocation across BOM levels.',
            owner: 'Maria Lopez',
            status: 'in-progress',
            tags: ['Finance', 'Analytics'],
            lastUpdated: daysAgo(4),
            publishStatus: 'draft',
          },
          meetingNotes: [],
          revisions: [
            {
              id: 'rev-bom-cost-1',
              number: 1,
              title: 'Cost Roll-up Dashboard',
              description: 'Dashboard layout for BOM cost analysis',
              status: 'in-progress',
              date: daysAgo(4),
              publishStatus: 'draft',
              attachments: [],
              audit: {
                createdBy: 'Maria Lopez',
                createdAt: daysAgo(4),
              },
              content: [
                {
                  id: 'blk-c1',
                  type: 'heading',
                  content: 'Cost Roll-up Dashboard',
                },
                {
                  id: 'blk-c2',
                  type: 'paragraph',
                  content:
                    'Split view: BOM tree on left, cost breakdown panel on right with drill-down by cost category.',
                },
              ],
              feedbackItems: [],
            },
          ],
        },
        {
          id: 'bom-compare',
          name: 'BOM Comparison Tool',
          status: 'todo',
          documentation: {
            description:
              'Side-by-side comparison of two BOM revisions with diff highlighting for engineering change orders.',
            owner: 'Alex Chen',
            status: 'todo',
            tags: ['ECO', 'Engineering'],
            lastUpdated: daysAgo(10),
            publishStatus: 'draft',
          },
          meetingNotes: [],
          revisions: [],
        },
      ],
    },
    {
      id: 'routing-master',
      name: 'Routing Master',
      menus: [
        {
          id: 'routing-definition',
          name: 'Operation Sequence Definition',
          status: 'in-progress',
          documentation: {
            description:
              'Design for defining manufacturing operation sequences, work centers, and standard times per routing.',
            owner: 'James Park',
            status: 'in-progress',
            tags: ['Operations', 'MES'],
            lastUpdated: daysAgo(3),
            publishStatus: 'draft',
          },
          meetingNotes: [
            {
              id: 'mn-route-1',
              title: 'Routing Gantt vs List View',
              date: daysAgo(7),
              participants: ['James Park', 'Sarah Kim', 'Dev Team Lead'],
              summary:
                '<p>Evaluated timeline Gantt view vs sequential list for operation definition. List view preferred for shop floor supervisors.</p>',
              decisions:
                '<p>Primary view is sequential list; Gantt available as secondary toggle for planners.</p>',
              actionItems:
                '<p>James to prototype drag-and-drop reorder in list view.</p>',
              relatedRevisionIds: ['rev-route-1'],
              attachments: [],
              comments: [],
            },
          ],
          revisions: [
            {
              id: 'rev-route-1',
              number: 1,
              title: 'Operation Sequence List View',
              description: 'Sequential list with drag-drop reorder',
              status: 'in-progress',
              date: daysAgo(3),
              publishStatus: 'draft',
              attachments: [],
              audit: {
                createdBy: 'James Park',
                createdAt: daysAgo(7),
                editedBy: 'James Park',
                editedAt: daysAgo(3),
              },
              content: [
                {
                  id: 'blk-r1',
                  type: 'heading',
                  content: 'Operation Sequence Editor',
                },
                {
                  id: 'blk-r2',
                  type: 'paragraph',
                  content:
                    'Each operation row shows: Op #, Description, Work Center, Setup Time, Run Time, Queue Time.',
                },
              ],
              feedbackItems: [
                {
                  id: 'fb-r1',
                  title: 'Work center picker autocomplete',
                  description: 'Fast search with recent work centers pinned',
                  status: 'todo',
                  priority: 'high',
                  assignee: 'James Park',
                  reviewer: 'Sarah Kim',
                  dueDate: daysAgo(-5),
                  notes: '',
                  order: 0,
                  comments: [],
                },
              ],
            },
          ],
        },
        {
          id: 'routing-alternate',
          name: 'Alternate Routings',
          status: 'todo',
          documentation: {
            description: 'Manage primary and alternate routing versions per item.',
            owner: 'James Park',
            status: 'todo',
            tags: ['Routing'],
            lastUpdated: daysAgo(14),
            publishStatus: 'draft',
          },
          meetingNotes: [],
          revisions: [],
        },
      ],
    },
    {
      id: 'inventory-transfer',
      name: 'Inventory Transfer',
      menus: [
        {
          id: 'transfer-request',
          name: 'Transfer Request Workflow',
          status: 'in-progress',
          documentation: {
            description:
              'End-to-end UX for creating, approving, and executing inter-warehouse inventory transfers.',
            owner: 'Maria Lopez',
            status: 'in-progress',
            tags: ['Inventory', 'Workflow'],
            lastUpdated: daysAgo(1),
            publishStatus: 'draft',
          },
          meetingNotes: [],
          revisions: [
            {
              id: 'rev-inv-1',
              number: 1,
              title: 'Transfer Request Form',
              description: 'Multi-step form for transfer initiation',
              status: 'in-progress',
              date: daysAgo(1),
              publishStatus: 'draft',
              attachments: [],
              audit: {
                createdBy: 'Maria Lopez',
                createdAt: daysAgo(5),
              },
              content: [
                {
                  id: 'blk-i1',
                  type: 'heading',
                  content: 'Transfer Request — 3 Step Flow',
                },
                {
                  id: 'blk-i2',
                  type: 'paragraph',
                  content: 'Step 1: Source/Destination. Step 2: Line items. Step 3: Review & Submit.',
                },
              ],
              feedbackItems: [],
            },
          ],
        },
      ],
    },
    {
      id: 'warehouse-management',
      name: 'Warehouse Management',
      menus: [
        {
          id: 'wh-layout',
          name: 'Warehouse Layout & Bin Management',
          status: 'done',
          documentation: {
            description:
              'Visual warehouse map with zone, aisle, rack, and bin hierarchy for location management.',
            owner: 'Sarah Kim',
            status: 'done',
            tags: ['WMS', 'Layout'],
            lastUpdated: daysAgo(6),
            publishStatus: 'published',
          },
          meetingNotes: [],
          revisions: [
            {
              id: 'rev-wh-1',
              number: 2,
              title: 'Warehouse Map Canvas',
              description: 'Interactive SVG-based warehouse floor plan',
              status: 'done',
              date: daysAgo(6),
              publishStatus: 'published',
              attachments: [],
              audit: {
                createdBy: 'Sarah Kim',
                createdAt: daysAgo(20),
                publishedBy: 'Sarah Kim',
                publishedAt: daysAgo(6),
              },
              content: [
                {
                  id: 'blk-w1',
                  type: 'heading',
                  content: 'Warehouse Map',
                },
                {
                  id: 'blk-w2',
                  type: 'image',
                  content: '/docs/warehouse-map-placeholder.svg',
                  meta: { alt: 'Warehouse floor plan wireframe' },
                },
              ],
              feedbackItems: [],
            },
          ],
        },
        {
          id: 'wh-picking',
          name: 'Pick List & Fulfillment',
          status: 'in-progress',
          documentation: {
            description: 'Mobile-first pick list UI for warehouse operators.',
            owner: 'Alex Chen',
            status: 'in-progress',
            tags: ['Mobile', 'Fulfillment'],
            lastUpdated: daysAgo(2),
            publishStatus: 'draft',
          },
          meetingNotes: [],
          revisions: [],
        },
      ],
    },
    {
      id: 'production-order',
      name: 'Production Order',
      menus: [
        {
          id: 'po-creation',
          name: 'Order Creation & Scheduling',
          status: 'in-progress',
          documentation: {
            description:
              'Production order creation wizard with material availability check and capacity scheduling.',
            owner: 'James Park',
            status: 'in-progress',
            tags: ['MRP', 'Scheduling'],
            lastUpdated: daysAgo(2),
            publishStatus: 'draft',
          },
          meetingNotes: [
            {
              id: 'mn-po-1',
              title: 'Scheduling Integration Sync',
              date: daysAgo(3),
              participants: ['James Park', 'Maria Lopez', 'QA Lead'],
              summary:
                '<p>Aligned on Gantt integration for production scheduling with drag-to-reschedule.</p>',
              decisions: '<p>Show capacity conflicts as warning badges, not blocking errors.</p>',
              actionItems: '<p>QA to define test cases for conflict scenarios.</p>',
              relatedRevisionIds: [],
              attachments: [],
              comments: [],
            },
          ],
          revisions: [
            {
              id: 'rev-po-1',
              number: 1,
              title: 'Production Order Wizard',
              description: '4-step creation wizard',
              status: 'in-progress',
              date: daysAgo(2),
              publishStatus: 'draft',
              attachments: [],
              audit: {
                createdBy: 'James Park',
                createdAt: daysAgo(8),
              },
              content: [
                {
                  id: 'blk-p1',
                  type: 'heading',
                  content: 'Production Order Wizard',
                },
              ],
              feedbackItems: [],
            },
          ],
        },
        {
          id: 'po-tracking',
          name: 'Shop Floor Tracking',
          status: 'todo',
          documentation: {
            description: 'Real-time production progress tracking and labor reporting.',
            owner: 'Maria Lopez',
            status: 'todo',
            tags: ['Shop Floor', 'MES'],
            lastUpdated: daysAgo(12),
            publishStatus: 'draft',
          },
          meetingNotes: [],
          revisions: [],
        },
      ],
    },
    {
      id: 'equipment-transaction',
      name: 'Equipment Transaction',
      menus: [
        {
          id: 'eq-maintenance',
          name: 'Maintenance Work Orders',
          status: 'todo',
          documentation: {
            description:
              'Preventive and corrective maintenance work order management tied to equipment assets.',
            owner: 'Sarah Kim',
            status: 'todo',
            tags: ['CMMS', 'Maintenance'],
            lastUpdated: daysAgo(15),
            publishStatus: 'draft',
          },
          meetingNotes: [],
          revisions: [],
        },
        {
          id: 'eq-downtime',
          name: 'Downtime Logging',
          status: 'in-progress',
          documentation: {
            description:
              'Quick-entry downtime capture with reason codes and OEE impact calculation.',
            owner: 'Alex Chen',
            status: 'in-progress',
            tags: ['OEE', 'Equipment'],
            lastUpdated: daysAgo(1),
            publishStatus: 'draft',
          },
          meetingNotes: [],
          revisions: [
            {
              id: 'rev-eq-1',
              number: 1,
              title: 'Quick Downtime Entry',
              description: 'Tablet-optimized downtime logging panel',
              status: 'in-progress',
              date: daysAgo(1),
              publishStatus: 'draft',
              attachments: [],
              audit: {
                createdBy: 'Alex Chen',
                createdAt: daysAgo(3),
              },
              content: [
                {
                  id: 'blk-e1',
                  type: 'heading',
                  content: 'Downtime Quick Entry',
                },
                {
                  id: 'blk-e2',
                  type: 'paragraph',
                  content:
                    'Large touch targets for reason code selection. Timer auto-starts on equipment scan.',
                },
              ],
              feedbackItems: [
                {
                  id: 'fb-e1',
                  title: 'Reason code hierarchy',
                  description: 'Two-level reason code picker (category → specific)',
                  status: 'in-progress',
                  priority: 'critical',
                  assignee: 'Alex Chen',
                  reviewer: 'James Park',
                  dueDate: daysAgo(-2),
                  notes: 'Waiting on master data team for code list',
                  order: 0,
                  comments: [],
                },
              ],
            },
          ],
        },
      ],
    },
  ],
}

export function generateId(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
}
