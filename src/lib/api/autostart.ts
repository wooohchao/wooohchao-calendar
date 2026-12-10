import { disable, enable, isEnabled } from "@tauri-apps/plugin-autostart"

export const autostart = { isEnabled, enable, disable } as const
