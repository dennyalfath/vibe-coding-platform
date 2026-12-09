'use client'

import { useState } from 'react'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Input } from '@/components/ui/input'
import { Button } from '@/components/ui/button'
import { useDocsStore } from '@/lib/docs/store'
import { track } from '@/lib/docs/analytics'

export function CreateNewDialog({
  open,
  onOpenChange,
  onCreated,
}: {
  open: boolean
  onOpenChange: (open: boolean) => void
  onCreated: (moduleId: string, menuId: string) => void
}) {
  const modules = useDocsStore((s) => s.modules)
  const addMenu = useDocsStore((s) => s.addMenu)
  const [moduleId, setModuleId] = useState(modules[0]?.id ?? '')
  const [menuName, setMenuName] = useState('')

  // Dipanggil saat dialog ditutup tanpa membuat menu (Cancel, Esc, klik luar).
  const dismiss = () => {
    track('dialog_dismissed', { step: 'menu_create' })
    onOpenChange(false)
  }

  const handleCreate = () => {
    if (!moduleId || !menuName.trim()) {
      track('menu_create_failed', {
        reason: !moduleId ? 'no_module' : 'empty_name',
      })
      return
    }
    addMenu(moduleId, menuName.trim())
    const mod = useDocsStore.getState().modules.find((m) => m.id === moduleId)
    const newMenu = mod?.menus[mod.menus.length - 1]
    if (newMenu) {
      track('menu_created', { module_id: moduleId, menu_id: newMenu.id })
      onCreated(moduleId, newMenu.id)
    }
    setMenuName('')
    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={(o) => (o ? onOpenChange(o) : dismiss())}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create New Documentation</DialogTitle>
        </DialogHeader>
        <div className="space-y-4">
          <div>
            <p className="mb-1 text-xs font-medium text-muted-foreground">
              Module
            </p>
            <Select value={moduleId} onValueChange={setModuleId}>
              <SelectTrigger>
                <SelectValue placeholder="Select module" />
              </SelectTrigger>
              <SelectContent>
                {modules.map((m) => (
                  <SelectItem key={m.id} value={m.id}>
                    {m.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <p className="mb-1 text-xs font-medium text-muted-foreground">
              Menu name
            </p>
            <Input
              placeholder="e.g. Transfer Approval Flow"
              value={menuName}
              onChange={(e) => setMenuName(e.target.value)}
            />
          </div>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={dismiss}>
            Cancel
          </Button>
          <Button onClick={handleCreate}>Create</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
