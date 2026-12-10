import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

export function RecurrenceConfirmDialog({
  isOpen,
  canApplyToFuture = true,
  title = "编辑重复日程",
  description = "此日程属于重复日程。",
  onClose,
  onApplyToAll,
  onApplyToFuture,
  onApplyToThis,
}: {
  isOpen: boolean
  canApplyToFuture?: boolean
  title?: string
  description?: string
  onClose: () => void
  onApplyToAll: () => void
  onApplyToFuture: () => void
  onApplyToThis: () => void
}) {
  return (
    <Dialog open={isOpen} onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="sm:max-w-xl">
        <DialogHeader>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription>{description}</DialogDescription>
        </DialogHeader>
        <DialogFooter className="flex gap-2">
          <Button variant="secondary" onClick={onApplyToThis}>
            仅此日程
          </Button>
          {canApplyToFuture && (
            <Button variant="secondary" onClick={onApplyToFuture}>
              此日程及后续日程
            </Button>
          )}
          <Button onClick={onApplyToAll}>所有日程</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
