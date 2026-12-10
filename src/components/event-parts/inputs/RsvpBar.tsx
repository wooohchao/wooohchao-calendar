import { Button } from "@/components/ui/button"

import type { ResponseStatus } from "@/lib/cal-events"

export function RsvpBar({ onRsvp }: { onRsvp: (response: ResponseStatus) => void }) {
  return (
    <div className="flex gap-1.5 p-3 justify-between">
      <Button size="sm" variant="secondary" onClick={() => onRsvp("tentative")}>
        待定
      </Button>

      <div className="flex gap-1.5">
        <Button size="sm" variant="secondary" onClick={() => onRsvp("declined")}>
          拒绝
        </Button>
        <Button size="sm" variant="default" onClick={() => onRsvp("accepted")}>
          接受
        </Button>
      </div>
    </div>
  )
}
