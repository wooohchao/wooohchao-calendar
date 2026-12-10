// @vitest-environment happy-dom
import { Temporal } from "@js-temporal/polyfill"
import { afterEach, expect, it, vi } from "vitest"

import { useDragToCreateSession } from "@/hooks/useDragToCreateSession"
import type { DraftAnchor } from "@/lib/draft-anchor"
import type { DaySelection } from "@/lib/drag-to-create"

import { useDragToCreateDays } from "./useDragToCreateDays"

const openDayDraft = vi.hoisted(() => vi.fn())
vi.mock("@/hooks/useOpenDayDraft", () => ({ useOpenDayDraft: () => openDayDraft }))
vi.mock("@/hooks/useDragToCreateSession", () => ({ useDragToCreateSession: vi.fn() }))
vi.mock("@/contexts/EventDragContext", () => ({ findDropDayElement: vi.fn() }))

afterEach(() => {
  document.body.replaceChildren()
  vi.clearAllMocks()
})

it.each(["partial", "full"])("%s 跨日选择在释放点打开弹窗，避免宽锚点使弹窗越出窗口", (kind) => {
  const segment = document.createElement("div")
  segment.dataset.createSelection = kind
  segment.getBoundingClientRect = () => new DOMRect(300, 500, 850, 20)
  document.body.append(segment)
  useDragToCreateDays({ current: null })
  const config = vi.mocked(useDragToCreateSession<Temporal.PlainDate, DaySelection>).mock
    .calls[0][0]
  const start = Temporal.PlainDate.from("2026-10-22")
  const end = Temporal.PlainDate.from("2026-11-07")
  config.onCommit({ start, end }, start, segment, { x: 1100, y: 510 })
  const anchor = openDayDraft.mock.calls[0][1] as DraftAnchor
  const rect = anchor.getBoundingClientRect()
  // 原来的宽锚点两侧都放不下 350px 弹窗；释放点左边有充足空间。
  expect(rect.left - 350 - 8).toBeGreaterThanOrEqual(16)
  expect(rect.width).toBe(0)
  expect(rect.left).toBe(1100)
  expect(rect.top).toBe(500)
  expect(openDayDraft.mock.calls[0][2].start.value.toString()).toBe("2026-10-22")
  expect(openDayDraft.mock.calls[0][2].end.value.toString()).toBe("2026-11-08")
})
