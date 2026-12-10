import { useState } from "react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

import type { CalendarEvent } from "@/lib/cal-events"
import { cn } from "@/lib/utils"

type DeleteConfirmDialogProps = {
  /** The event to confirm deleting; null closes the dialog. */
  event: CalendarEvent | null
  onClose: () => void
  onDeleteThis: () => void
  onDeleteFuture: () => void
  onDeleteAll: () => void
}

export function DeleteConfirmDialog({
  event,
  onClose,
  onDeleteThis,
  onDeleteFuture,
  onDeleteAll,
}: DeleteConfirmDialogProps) {
  // Keep showing the last event while the close animation runs.
  const [shown, setShown] = useState(event)
  if (event && event !== shown) setShown(event)

  const isRecurring = !!(shown?.recurring_event_id || shown?.recurrence)
  const name = shown?.summary ? (
    <span className="font-medium text-foreground">“{shown.summary}”</span>
  ) : null

  return (
    <Dialog open={event !== null} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className={cn(isRecurring && "sm:max-w-xl")}>
        <DialogHeader>
          <DialogTitle>{isRecurring ? "删除重复日程" : "删除日程"}</DialogTitle>
          <DialogDescription>
            {isRecurring ? (
              <>{name ? <>日程 {name}</> : "此日程"} 属于重复日程。请选择要删除的范围。</>
            ) : (
              <>确定要删除 {name ? <>日程 {name}</> : "此日程"}?</>
            )}
          </DialogDescription>
        </DialogHeader>
        <DialogFooter className="flex gap-2">
          {isRecurring ? (
            <>
              <Button variant="secondary" onClick={onDeleteThis}>
                仅此日程
              </Button>
              <Button variant="destructive" onClick={onDeleteFuture}>
                此日程及后续日程
              </Button>
              <Button variant="destructive" onClick={onDeleteAll}>
                所有日程
              </Button>
            </>
          ) : (
            <Button variant="destructive" onClick={onDeleteThis}>
              删除
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
