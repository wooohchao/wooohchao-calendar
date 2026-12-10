// @vitest-environment happy-dom
import { Temporal } from "@js-temporal/polyfill"
import { getCurrentWindow } from "@tauri-apps/api/window"
import { act } from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, beforeEach, expect, it, vi } from "vitest"

import { api } from "@/lib/api"
import { setViewerTzid } from "@/lib/event-time"

import { TrayWindow } from "@/windows/TrayWindow"

vi.mock("@/lib/api", () => ({
  api: { windows: { openMain: vi.fn() } },
  getErrorMessage: (_error: unknown, fallback: string) => fallback,
}))
const nativeWindow = vi.hoisted(() => ({
  onFocusChanged: vi.fn(async () => () => {}),
  hide: vi.fn(),
  setSize: vi.fn(async () => {}),
}))
vi.mock("@tauri-apps/api/window", () => ({ getCurrentWindow: () => nativeWindow }))
vi.mock("@/hooks/useTheme", () => ({ useTheme: () => {} }))
vi.mock("@/hooks/useToday", () => ({ useToday: () => Temporal.PlainDate.from("2026-09-21") }))
vi.mock("@/contexts/SettingsContext", () => ({
  useSettings: () => ({ firstDayOfWeek: "monday", showWeekNumbers: false }),
}))

let root: Root
beforeEach(async () => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true)
  setViewerTzid("Asia/Shanghai")
  vi.clearAllMocks()
  localStorage.clear()
  vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(300)
  vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(328)
  vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(300)
  vi.spyOn(HTMLElement.prototype, "scrollHeight", "get").mockImplementation(function (
    this: HTMLElement,
  ) {
    return (
      Number.parseFloat((this.firstElementChild as HTMLElement | null)?.style.height ?? "0") || 300
    )
  })
  vi.spyOn(HTMLElement.prototype, "scrollTo").mockImplementation(function (
    this: HTMLElement,
    options: number | ScrollToOptions,
  ) {
    if (typeof options === "object") this.scrollTop = options.top ?? 0
    queueMicrotask(() => {
      if (this.isConnected) this.dispatchEvent(new Event("scroll"))
    })
  })
  vi.mocked(api.windows.openMain).mockResolvedValue(undefined)
  const host = document.createElement("div")
  document.body.append(host)
  root = createRoot(host)
  await act(async () => root.render(<TrayWindow />))
})
afterEach(async () => {
  await act(async () => root.unmount())
  document.body.replaceChildren()
  vi.unstubAllGlobals()
  vi.restoreAllMocks()
})

function button(label: string): HTMLButtonElement {
  const match = [...document.querySelectorAll("button")].find(
    (item) => item.textContent === label || item.getAttribute("aria-label") === label,
  )
  if (!match) throw new Error(`找不到按钮：${label}`)
  return match
}

it("迷你月历显示节假日，选中中秋后显示日期及假期名称", async () => {
  expect(document.querySelector('[aria-label="中秋节 · 放假"]')).not.toBeNull()
  const day = document.querySelector<HTMLButtonElement>('[data-date-key="2026-09-25"]')!
  await act(async () => day.click())
  const details = document.querySelector('[aria-label="所选日期"]')!
  expect(details.textContent).toContain("9月25日 星期五")
  expect(details.textContent).toContain("中秋节 · 放假")
  expect(details.textContent).toContain("农历丙午年八月十五")
  expect(day.textContent).toContain("十五")
})

function offset(date: string) {
  const start = Temporal.PlainDate.from("2026-02-23")
  const count = Math.floor(start.until(date).days / 7)
  let height = 0
  for (let i = 0; i < count; i++) {
    const week = start.add({ days: i * 7 })
    height += 44 + (week.day === 1 || week.day + 6 > week.daysInMonth ? 28 : 0)
  }
  return height
}

async function scrollTo(top: number) {
  const scroller = document.querySelector<HTMLElement>('[aria-label="滚动浏览日期"]')!
  await act(async () => scroller.scrollTo({ top }))
  return scroller
}

it("按周连续滚动到下一年，今天按钮回到当前月，年月和星期固定在滚动区外", async () => {
  expect(document.querySelector('[aria-label="下个月"]')).toBeNull()
  await scrollTo(offset("2027-01-01"))
  expect(document.body.textContent).toContain("2027 年节假日数据尚未收录")
  await act(async () => button("今天").click())
  expect(document.querySelector<HTMLElement>('[aria-label="滚动浏览日期"]')?.scrollTop).toBe(
    offset("2026-09-15") + 22 - 150,
  )
  const scroller = document.querySelector('[aria-label="滚动浏览日期"]')!
  expect(document.querySelector('[data-scroll-week="2026-08-31"]')).not.toBeNull()
  expect(scroller.querySelector("header")).toBeNull()
  expect(scroller.querySelector('[aria-label="星期"]')).toBeNull()
  expect(button("选择年月与显示配置").textContent).toContain("2026年9月")
})

it("连续周在跨月时不重复日期，前插月份保持视口，渲染数量有限", async () => {
  const scroller = document.querySelector<HTMLElement>('[aria-label="滚动浏览日期"]')!
  const originalHeight = scroller.scrollHeight
  await scrollTo(originalHeight - 300)
  expect(scroller.scrollHeight).toBeGreaterThan(originalHeight)
  expect(document.querySelectorAll("[data-scroll-week]").length).toBeLessThanOrEqual(12)
  await scrollTo(0)
  expect(scroller.scrollTop).toBe(25 * 44 + 6 * 28)
  expect(
    document.querySelector<HTMLElement>('[data-scroll-week="2026-02-23"]')?.style.transform,
  ).toBe(`translateY(${scroller.scrollTop}px)`)
  const dates = [...document.querySelectorAll<HTMLButtonElement>("[data-date-key]")].map(
    (day) => day.dataset.dateKey!,
  )
  expect(new Set(dates).size).toBe(dates.length)
  for (let i = 1; i < dates.length; i++)
    expect(Temporal.PlainDate.from(dates[i - 1]).until(dates[i]).days).toBe(1)
})

it("拖动缩放手柄调整实际尺寸，并限制最小宽高", async () => {
  const handle = button("调整迷你日历大小")
  handle.setPointerCapture = vi.fn()
  handle.releasePointerCapture = vi.fn()
  vi.stubGlobal("innerWidth", 360)
  vi.stubGlobal("innerHeight", 480)
  await act(async () =>
    handle.dispatchEvent(
      new PointerEvent("pointerdown", { bubbles: true, button: 0, screenX: 100, screenY: 100 }),
    ),
  )
  await act(async () =>
    handle.dispatchEvent(
      new PointerEvent("pointermove", { bubbles: true, screenX: 180, screenY: 220 }),
    ),
  )
  expect(getCurrentWindow().setSize).toHaveBeenLastCalledWith(
    expect.objectContaining({ width: 440, height: 600 }),
  )
  await act(async () =>
    handle.dispatchEvent(
      new PointerEvent("pointermove", { bubbles: true, screenX: -200, screenY: -200 }),
    ),
  )
  expect(getCurrentWindow().setSize).toHaveBeenLastCalledWith(
    expect.objectContaining({ width: 300, height: 400 }),
  )
  await act(async () => handle.dispatchEvent(new PointerEvent("pointerup", { bubbles: true })))
  vi.mocked(getCurrentWindow().setSize).mockClear()
  await act(async () =>
    handle.dispatchEvent(new PointerEvent("pointermove", { bubbles: true, screenX: 200 })),
  )
  expect(getCurrentWindow().setSize).not.toHaveBeenCalled()
})

it("缩放手柄支持键盘方向键", async () => {
  vi.stubGlobal("innerWidth", 360)
  vi.stubGlobal("innerHeight", 480)
  await act(async () =>
    button("调整迷你日历大小").dispatchEvent(
      new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true }),
    ),
  )
  expect(getCurrentWindow().setSize).toHaveBeenLastCalledWith(
    expect.objectContaining({ width: 380, height: 480 }),
  )
})

it("打开主日历失败时显示错误并允许重试", async () => {
  vi.mocked(api.windows.openMain).mockRejectedValueOnce(new Error("test"))
  await act(async () => button("打开主日历").click())
  expect(document.querySelector('[role="alert"]')?.textContent).toBe("无法打开主日历")
  await act(async () => button("打开主日历").click())
  expect(document.querySelector('[role="alert"]')).toBeNull()
})

it("滚动后选择新年日期显示对应农历与缺失假期提示", async () => {
  await scrollTo(offset("2027-01-01"))
  const day = document.querySelector<HTMLButtonElement>('[data-date-key="2027-01-01"]')!
  await act(async () => day.click())
  expect(document.querySelector('[aria-label="所选日期"]')?.textContent).toContain(
    "2027 年节假日数据尚未收录",
  )
})

it("方向键跨月后聚焦下一月日期而不更改选中日", async () => {
  const last = document.querySelector<HTMLButtonElement>('[data-date-key="2026-09-30"]')!
  await act(async () => last.focus())
  await act(async () =>
    last.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", bubbles: true })),
  )
  expect(document.activeElement?.getAttribute("data-date-key")).toBe("2026-10-01")
  expect(document.querySelector('[aria-label="所选日期"]')?.textContent).toContain("9月21日")
})

it("年月配置可跳转远期月份，显示开关保存在本机", async () => {
  await act(async () => button("选择年月与显示配置").click())
  const year = document.querySelector<HTMLInputElement>('[name="year"]')!
  const month = document.querySelector<HTMLSelectElement>('[name="month"]')!
  year.value = "2028"
  month.value = "2"
  await act(async () =>
    document
      .querySelector<HTMLFormElement>("form")!
      .dispatchEvent(new Event("submit", { bubbles: true, cancelable: true })),
  )
  expect(button("选择年月与显示配置").textContent).toContain("2028年2月")
  expect(document.querySelector('[data-date-key="2028-02-01"]')).not.toBeNull()
  await act(async () => button("选择年月与显示配置").click())
  const checks = document.querySelectorAll<HTMLInputElement>('input[type="checkbox"]')
  await act(async () => checks[0].click())
  await act(async () => checks[1].click())
  expect(document.querySelector('[title^="农历"]')).toBeNull()
  expect(document.querySelector('[aria-label="所选日期"]')?.textContent).not.toContain("农历")
  expect(JSON.parse(localStorage.getItem("tray-calendar-display")!)).toEqual({
    lunar: false,
    holidays: false,
  })
})

it("顶部月份跟随视口中央日期，而不是顶部残留的上月日期", async () => {
  await scrollTo(offset("2026-09-21"))
  expect(button("选择年月与显示配置").textContent).toContain("2026年10月")
  expect(document.querySelector('[aria-label="所选日期"]')?.textContent).toContain("9月21日")
  await scrollTo(offset("2026-12-21"))
  expect(button("选择年月与显示配置").textContent).toContain("2027年1月")
})

it("跨月周增加留白与明确月份标签，日期仍然只出现一次", async () => {
  await scrollTo(offset("2026-09-21"))
  const label = document.querySelector<HTMLElement>('[data-month-label="2026-10-01"]')!
  expect(label).not.toBeNull()
  expect(label.textContent).toContain("10月")
  expect(document.querySelectorAll('[data-date-key="2026-10-01"]')).toHaveLength(1)
})

it("中央经过跨年标签和跨月周时，标题不来回跳月", async () => {
  const week = offset("2027-01-01")
  await scrollTo(week - 150 + 4)
  expect(button("选择年月与显示配置").textContent).toContain("2026年12月")
  expect(document.querySelector('[data-month-label="2027-01-01"]')?.textContent).toBe("2027年1月")
  await scrollTo(week - 150 + 40)
  expect(button("选择年月与显示配置").textContent).toContain("2026年12月")
  await scrollTo(week - 150 + 80)
  expect(button("选择年月与显示配置").textContent).toContain("2027年1月")
})

it("窗口拉高后，上下月按钮仍按相邻月份居中定位", async () => {
  await act(async () => root.unmount())
  vi.mocked(
    Object.getOwnPropertyDescriptor(HTMLElement.prototype, "offsetHeight")!.get!,
  ).mockReturnValue(600)
  vi.mocked(
    Object.getOwnPropertyDescriptor(HTMLElement.prototype, "clientHeight")!.get!,
  ).mockReturnValue(600)
  const host = document.createElement("div")
  document.body.replaceChildren(host)
  root = createRoot(host)
  await act(async () => root.render(<TrayWindow />))
  expect(button("选择年月与显示配置").textContent).toContain("2026年9月")
  await act(async () => button("滚动到上个月").click())
  expect(button("选择年月与显示配置").textContent).toContain("2026年8月")
  await act(async () => button("滚动到下个月").click())
  expect(button("选择年月与显示配置").textContent).toContain("2026年9月")
})
