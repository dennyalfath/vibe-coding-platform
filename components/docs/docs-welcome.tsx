import { FileText, Layers } from 'lucide-react'

export function DocsWelcome() {
  return (
    <div className="flex flex-1 flex-col items-center justify-center px-8 py-16 text-center">
      <div className="mb-6 flex size-16 items-center justify-center rounded-2xl bg-muted">
        <Layers className="size-8 text-muted-foreground" />
      </div>
      <h2 className="text-xl font-semibold tracking-tight">
        Design Team Documentation
      </h2>
      <p className="mt-2 max-w-md text-sm text-muted-foreground leading-relaxed">
        Select a module and menu from the explorer to view documentation,
        meeting notes, revision history, and feedback checklists for your
        manufacturing software features.
      </p>
      <div className="mt-8 grid gap-3 text-left sm:grid-cols-2 max-w-lg w-full">
        {[
          'BOM Management',
          'Routing Master',
          'Inventory Transfer',
          'Warehouse Management',
          'Production Order',
          'Equipment Transaction',
        ].map((name) => (
          <div
            key={name}
            className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-sm"
          >
            <FileText className="size-4 text-muted-foreground shrink-0" />
            {name}
          </div>
        ))}
      </div>
    </div>
  )
}
