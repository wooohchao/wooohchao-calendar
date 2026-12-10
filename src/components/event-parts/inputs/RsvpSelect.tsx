import { InputGroup } from "@/components/ui/input-group"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { StatusDot } from "@/components/ui/status-dot"

import type { ResponseStatus } from "@/lib/cal-events"

const statusOptions: { value: ResponseStatus; label: string }[] = [
  { value: "accepted", label: "已接受" },
  { value: "declined", label: "已拒绝" },
  { value: "tentative", label: "待定" },
]

export function RsvpSelect({
  status,
  onRsvp,
}: {
  status?: ResponseStatus | null
  onRsvp: (response: ResponseStatus) => void
}) {
  return (
    <InputGroup>
      <Select value={status ?? undefined} onValueChange={(v) => onRsvp(v as ResponseStatus)}>
        <SelectTrigger className="w-full border-0 shadow-none">
          <SelectValue placeholder="我的状态" />
        </SelectTrigger>
        <SelectContent>
          {statusOptions.map((opt) => (
            <SelectItem key={opt.value} value={opt.value}>
              <StatusDot status={opt.value} />
              {opt.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </InputGroup>
  )
}
