import { WebviewWindow } from "@tauri-apps/api/webviewWindow"
import { getCurrentWindow } from "@tauri-apps/api/window"

/** 恢复并聚焦主日历，成功后收起当前迷你窗口。 */
async function openMain(): Promise<void> {
  const main = await WebviewWindow.getByLabel("main")
  if (!main) throw new Error("主日历窗口不存在")
  await main.unminimize()
  await main.show()
  await main.setFocus()
  await getCurrentWindow().hide()
}

export const windows = { openMain } as const
