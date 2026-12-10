import { FormEvent, useState } from "react"

import { Button } from "@/components/ui/button"
import { DialogDescription, DialogHeader, DialogTitle, Modal } from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"

import { useConnectProvider } from "@/hooks/useConnectProvider"
import { getErrorMessage } from "@/lib/api"

const WEBCAL_PROVIDER = "webcal"

function isSupportedCalendarUrl(value: string) {
  try {
    const url = new URL(value)
    return ["webcal:", "http:", "https:"].includes(url.protocol)
  } catch {
    return false
  }
}

export function AddSubscriptionModal({ onClose }: { onClose: () => void }) {
  const { connectWithCredentials, isConnecting } = useConnectProvider()
  const [url, setUrl] = useState("")
  const [error, setError] = useState<string | null>(null)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setError(null)

    const trimmedUrl = url.trim()
    if (!trimmedUrl) {
      setError("请输入日历链接")
      return
    }

    if (!isSupportedCalendarUrl(trimmedUrl)) {
      setError("请输入 webcal、http 或 https 链接")
      return
    }

    try {
      await connectWithCredentials(WEBCAL_PROVIDER, [{ id: "url", value: trimmedUrl }])
      onClose()
    } catch (err) {
      setError(getErrorMessage(err, "添加订阅失败"))
    }
  }

  return (
    <Modal onClose={onClose}>
      <div className="flex flex-col gap-6">
        <DialogHeader className="flex flex-col gap-4 mt-2">
          <DialogTitle className="text-center">添加订阅</DialogTitle>
          <DialogDescription className="text-center">
            粘贴公开的 .ics 日历订阅链接（webcal 或 http）
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3 w-full">
          <Input
            ghost={false}
            type="url"
            placeholder="https://example.com/calendar.ics"
            autoFocus
            value={url}
            disabled={isConnecting}
            onChange={(e) => setUrl(e.target.value)}
          />

          {error && <p className="text-sm text-destructive">{error}</p>}

          <div className="flex justify-end">
            <Button type="submit" disabled={isConnecting || !url.trim()} className="mt-3">
              {isConnecting ? "添加中…" : "添加订阅"}
            </Button>
          </div>
        </form>
      </div>
    </Modal>
  )
}
