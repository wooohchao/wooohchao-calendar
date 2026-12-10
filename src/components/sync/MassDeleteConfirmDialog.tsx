import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

import { useCalendars } from "@/contexts/CalendarStateContext"
import { useSync } from "@/contexts/SyncContext"

export function MassDeleteConfirmDialog() {
  const { pendingMassDelete, confirmMassDelete, discardMassDelete, cancelMassDelete } = useSync()
  const { calendars } = useCalendars()

  const open = pendingMassDelete !== null
  const items = pendingMassDelete ?? []
  const totalDeletes = items.reduce((acc, p) => acc + p.to_push_delete_count, 0)

  const calendarLabel = (slug: string) => calendars.find((c) => c.slug === slug)?.name ?? slug

  return (
    <Dialog open={open} onOpenChange={(isOpen) => !isOpen && cancelMassDelete()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>确认批量删除</DialogTitle>
          <DialogDescription>
            同步将从 {items.length} 个日历中删除 {totalDeletes} 个日程。是否继续？
          </DialogDescription>
        </DialogHeader>
        <ul className="flex flex-col gap-1 text-sm">
          {items.map((p) => (
            <li
              key={p.calendar_slug}
              className="flex justify-between gap-4 border border-divider p-2 rounded"
            >
              <span className="truncate">{calendarLabel(p.calendar_slug)}</span>
              <span className="text-muted-foreground tabular-nums">{p.to_push_delete_count}</span>
            </li>
          ))}
        </ul>
        <DialogFooter className="flex gap-2">
          <Button variant="secondary" onClick={cancelMassDelete} autoFocus>
            取消
          </Button>
          <Button variant="secondary" onClick={() => void discardMassDelete()}>
            恢复日程
          </Button>
          <Button variant="destructive" onClick={() => void confirmMassDelete()}>
            删除 {totalDeletes} 个日程
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
