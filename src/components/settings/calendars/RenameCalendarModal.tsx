import { FormEvent, useState } from "react"

import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"

import { getErrorMessage, type Calendar } from "@/lib/api"

export function RenameCalendarModal({
  calendar,
  onClose,
  onSubmit,
}: {
  calendar: Calendar
  onClose: () => void
  onSubmit: (name: string) => Promise<void>
}) {
  const [name, setName] = useState(calendar.name ?? calendar.slug)
  const [error, setError] = useState<string | null>(null)
  const [isSaving, setIsSaving] = useState(false)
  const trimmedName = name.trim()

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!trimmedName || isSaving) return

    setError(null)
    setIsSaving(true)
    try {
      await onSubmit(trimmedName)
      onClose()
    } catch (err) {
      setError(getErrorMessage(err, "重命名日历失败"))
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <Dialog open onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="sm:max-w-[425px]">
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <DialogHeader>
            <DialogTitle>重命名日历</DialogTitle>
            <DialogDescription>为此日历选择新的显示名称。</DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-2">
            <Input
              autoFocus
              value={name}
              disabled={isSaving}
              onChange={(event) => setName(event.target.value)}
              placeholder="日历名称"
              aria-invalid={!trimmedName || !!error}
            />
            {!trimmedName && <p className="text-sm text-destructive">请输入日历名称。</p>}
            {error && <p className="text-sm text-destructive">{error}</p>}
          </div>

          <DialogFooter>
            <Button type="button" variant="ghost" onClick={onClose} disabled={isSaving}>
              取消
            </Button>
            <Button type="submit" disabled={!trimmedName || isSaving}>
              {isSaving ? "保存中…" : "保存"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
