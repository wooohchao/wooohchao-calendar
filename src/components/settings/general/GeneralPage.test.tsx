// @vitest-environment happy-dom
import { act } from "react"
import { createRoot, type Root } from "react-dom/client"
import { afterEach, beforeEach, expect, it, vi } from "vitest"

import { api } from "@/lib/api"

import { GeneralPage } from "./GeneralPage"

vi.mock("@tauri-apps/api/app", () => ({ getVersion: async () => "0.7.2" }))
vi.mock("@/contexts/SettingsContext", () => ({
  useSettings: () => ({ timeFormat: "24h", firstDayOfWeek: "monday", calendarDir: "/tmp" }),
}))
vi.mock("@/lib/api", () => ({
  api: { autostart: { isEnabled: vi.fn(), enable: vi.fn(), disable: vi.fn() } },
  getErrorMessage: (error: unknown, fallback: string) =>
    error instanceof Error ? error.message : fallback,
}))
let root: Root
beforeEach(() => {
  vi.stubGlobal("IS_REACT_ACT_ENVIRONMENT", true)
  vi.resetAllMocks()
  const container = document.createElement("div")
  document.body.append(container)
  root = createRoot(container)
  vi.mocked(api.autostart.isEnabled).mockResolvedValue(false)
  vi.mocked(api.autostart.enable).mockResolvedValue(undefined)
  vi.mocked(api.autostart.disable).mockResolvedValue(undefined)
})
afterEach(async () => {
  await act(async () => root.unmount())
  document.body.replaceChildren()
  vi.unstubAllGlobals()
})
function startupCheckbox() {
  const label = [...document.querySelectorAll("label")].find(
    (el) => el.textContent === "开机自启动",
  )!
  return document.getElementById(label.htmlFor) as HTMLButtonElement
}
it("读取系统状态，允许开启与关闭自启动", async () => {
  await act(async () => root.render(<GeneralPage />))
  expect(startupCheckbox().getAttribute("aria-checked")).toBe("false")
  await act(async () => startupCheckbox().click())
  expect(api.autostart.enable).toHaveBeenCalledOnce()
  expect(startupCheckbox().getAttribute("aria-checked")).toBe("true")
  await act(async () => startupCheckbox().click())
  expect(api.autostart.disable).toHaveBeenCalledOnce()
  expect(startupCheckbox().getAttribute("aria-checked")).toBe("false")
})
it("系统拒绝修改时保留原状态并显示错误", async () => {
  vi.mocked(api.autostart.isEnabled).mockResolvedValue(true)
  vi.mocked(api.autostart.disable).mockRejectedValue(new Error("无法关闭自启动"))
  await act(async () => root.render(<GeneralPage />))
  await act(async () => startupCheckbox().click())
  expect(startupCheckbox().getAttribute("aria-checked")).toBe("true")
  expect(document.querySelector('[role="alert"]')?.textContent).toBe("无法关闭自启动")
  expect(startupCheckbox().disabled).toBe(false)
})
it("读取失败时禁止操作并显示错误", async () => {
  vi.mocked(api.autostart.isEnabled).mockRejectedValue(new Error("读取失败"))
  await act(async () => root.render(<GeneralPage />))
  expect(startupCheckbox().disabled).toBe(true)
  expect(document.querySelector('[role="alert"]')?.textContent).toBe("读取失败")
})
