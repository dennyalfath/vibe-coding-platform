import posthog from 'posthog-js'
import { useDocsStore } from '@/lib/docs/store'

type Props = Record<string, string | number | boolean | null | undefined>

// Wrapper tipis supaya semua event lewat satu pintu.
// JANGAN kirim teks isian user (judul, deskripsi, isi note) sebagai properti.
export function track(event: string, props?: Props) {
  posthog.capture(event, props)
}

// Dikirim sekali, tepat saat syarat selesai TERPENUHI untuk pertama kali:
// menu punya >= 1 meeting note DAN revisi punya >= 1 feedback item.
// Panggil setelah add note / add feedback item berhasil disimpan.
export function checkTaskCompleted(
  moduleId: string,
  menuId: string,
  revisionId: string,
  justAdded: 'note' | 'feedback'
) {
  const menu = useDocsStore
    .getState()
    .modules.find((m) => m.id === moduleId)
    ?.menus.find((m) => m.id === menuId)
  const revision = menu?.revisions.find((r) => r.id === revisionId)
  if (!menu || !revision) return

  const notes = menu.meetingNotes.length
  const items = revision.feedbackItems.length

  const justCompleted =
    justAdded === 'note'
      ? notes === 1 && items >= 1
      : items === 1 && notes >= 1

  if (justCompleted) {
    track('task_completed', {
      module_id: moduleId,
      menu_id: menuId,
      revision_id: revisionId,
    })
  }
}
