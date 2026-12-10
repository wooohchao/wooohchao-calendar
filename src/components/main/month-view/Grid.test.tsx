import { Temporal } from "@js-temporal/polyfill"
import { renderToStaticMarkup } from "react-dom/server"
import { expect, it, vi } from "vitest"

import { MonthGrid } from "./Grid"

vi.mock("@/lib/utils", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/utils")>()),
  isMacOS: true,
}))
vi.mock("@/contexts/CalendarStateContext", () => ({
  useCalendarNavigation: () => ({ navigationVersion: 0 }),
}))
vi.mock("@/contexts/EventDragContext", () => ({ useEventDrag: () => ({ drag: null }) }))
vi.mock("@/hooks/useCreateSelectionColor", () => ({ useCreateSelectionColor: () => "red" }))
vi.mock("./useDragToCreateDays", () => ({
  useDragToCreateDays: () => ({ selection: null, startCreateDrag: vi.fn() }),
}))
vi.mock("./Row", () => ({ MonthWeekRow: () => null }))

it("macOS 月历使用自然滚动，不添加强制吸附或月初硬停止点", () => {
  const html = renderToStaticMarkup(
    <MonthGrid
      weeks={[]}
      weekLayouts={[]}
      activeEventKey={null}
      selectedEventKey={null}
      activeDate={Temporal.PlainDate.from("2026-09-21")}
      anchorWeekIndex={-1}
      scrollRef={{ current: null }}
      isNavigating={() => false}
      onDayClick={() => {}}
      onEventClick={() => {}}
      draftEvent={null}
      dimmed={false}
    />,
  )
  expect(html).toContain("overflow-y-auto")
  expect(html).not.toMatch(/snap-(mandatory|proximity|start|always|y)/)
})
