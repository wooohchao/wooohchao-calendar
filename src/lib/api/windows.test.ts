import { WebviewWindow } from "@tauri-apps/api/webviewWindow"
import { getCurrentWindow } from "@tauri-apps/api/window"
import { beforeEach, expect, it, vi } from "vitest"

import { windows } from "./windows"

vi.mock("@tauri-apps/api/webviewWindow", () => ({ WebviewWindow: { getByLabel: vi.fn() } }))
vi.mock("@tauri-apps/api/window", () => ({ getCurrentWindow: vi.fn() }))

beforeEach(() => vi.clearAllMocks())

it("恢复最小化和隐藏的主窗口后才收起迷你日历", async () => {
  const steps: string[] = []
  const main = {
    unminimize: async () => {
      steps.push("restore")
    },
    show: async () => {
      steps.push("show")
    },
    setFocus: async () => {
      steps.push("focus")
    },
  }
  vi.mocked(WebviewWindow.getByLabel).mockResolvedValue(main as unknown as WebviewWindow)
  vi.mocked(getCurrentWindow).mockReturnValue({
    hide: async () => {
      steps.push("hide-tray")
    },
  } as unknown as ReturnType<typeof getCurrentWindow>)
  await windows.openMain()
  expect(steps).toEqual(["restore", "show", "focus", "hide-tray"])
})

it("主窗口不存在时保留迷你日历并报告错误", async () => {
  vi.mocked(WebviewWindow.getByLabel).mockResolvedValue(null)
  await expect(windows.openMain()).rejects.toThrow("主日历窗口不存在")
  expect(getCurrentWindow).not.toHaveBeenCalled()
})
