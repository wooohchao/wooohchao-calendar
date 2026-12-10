import { useEffect } from "react"
import { toast } from "sonner"

import { useJumpToEvent } from "@/hooks/useJumpToEvent"
import { getErrorMessage, api } from "@/lib/api"
import { takePendingEventLinks } from "@/lib/api/internal"
import type { CalendarEvent } from "@/lib/cal-events"

export function useEventDeepLinks(): void {
  const jumpToEvent = useJumpToEvent()

  useEffect(() => {
    const showError = (error: unknown) => {
      console.error("Failed to open event deep link:", error)
      toast.error("无法打开日程", {
        description: getErrorMessage(error, "加载链接中的日程失败"),
      })
    }

    const drain = async () => {
      let eventToOpen: CalendarEvent | undefined

      try {
        const links = await takePendingEventLinks()
        for (const link of links) {
          try {
            const event = await api.events.findByUid(link.uid, link.recurrence_id)
            if (event) {
              eventToOpen = event
            } else {
              toast.error("未找到日程", { description: "没有匹配的本地日程。" })
            }
          } catch (error) {
            showError(error)
          }
        }

        if (eventToOpen) await jumpToEvent(eventToOpen)
      } catch (error) {
        showError(error)
      }
    }

    let disposed = false
    const subscription = api.notifications.listen("event-deep-link-available", drain)
    void subscription.ready.then(() => {
      if (!disposed) void drain()
    })

    return () => {
      disposed = true
      subscription.unlisten()
    }
  }, [jumpToEvent])
}
