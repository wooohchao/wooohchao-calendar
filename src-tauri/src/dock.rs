//! 主窗口关闭或最小化后仅保留状态栏入口。
use block2::RcBlock;
use objc2::{rc::Retained, runtime::ProtocolObject};
use objc2_app_kit::{NSWindow, NSWindowDidMiniaturizeNotification};
use objc2_foundation::{NSNotificationCenter, NSObjectProtocol};
use tauri::{AppHandle, Manager, Runtime};

pub fn set_visible<R: Runtime>(app: &AppHandle<R>, visible: bool) {
    let policy = if visible {
        tauri::ActivationPolicy::Regular
    } else {
        tauri::ActivationPolicy::Accessory
    };
    if let Err(error) = app.set_activation_policy(policy) {
        log::error!("设置 Dock 可见性失败: {error}");
    }
}

pub struct MinimizeObserver(Retained<ProtocolObject<dyn NSObjectProtocol>>);

impl MinimizeObserver {
    pub fn new(app: &AppHandle) -> tauri::Result<Self> {
        let window = app.get_webview_window("main").expect("主窗口应已创建");
        let native = window.ns_window()?;
        let handler = RcBlock::new(move |_| {
            // Tauri 不提供最小化事件；监听主 NSWindow 的完成通知，
            // 同时隐藏窗口和 Dock 身份，避免留下最小化缩略图。
            if let Err(error) = window.hide() {
                log::error!("最小化后收起主窗口失败: {error}");
                return;
            }
            set_visible(window.app_handle(), false);
        });
        // 在主线程注册，仅观察此主窗口；通知中心复制 block，直到 Drop 注销。
        let observer = unsafe {
            NSNotificationCenter::defaultCenter().addObserverForName_object_queue_usingBlock(
                Some(NSWindowDidMiniaturizeNotification),
                Some(&*native.cast::<NSWindow>()),
                None,
                &handler,
            )
        };
        Ok(Self(observer))
    }
}

impl Drop for MinimizeObserver {
    fn drop(&mut self) {
        unsafe { NSNotificationCenter::defaultCenter().removeObserver(self.0.as_ref()) };
    }
}
