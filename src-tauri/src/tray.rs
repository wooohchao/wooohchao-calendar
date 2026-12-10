//! macOS 菜单栏入口：左键切换迷你日历，右键显示应用菜单，失焦收起。

use objc2::MainThreadMarker;
use objc2_app_kit::{NSEvent, NSScreen, NSWindow, NSWindowCollectionBehavior};
use tauri::{
    App, AppHandle, LogicalPosition, LogicalSize, Manager, WebviewUrl, WebviewWindowBuilder,
    image::Image,
    menu::{Menu, MenuItemBuilder},
    tray::{MouseButton, MouseButtonState, TrayIconBuilder, TrayIconEvent},
};

const WIDTH: f64 = 360.0;
const HEIGHT: f64 = 480.0;

pub fn setup(app: &App) -> tauri::Result<()> {
    let popup = WebviewWindowBuilder::new(
        app,
        "tray",
        WebviewUrl::App("index.html?appWindow=tray".into()),
    )
    .title("迷你日历")
    .inner_size(WIDTH, HEIGHT)
    .decorations(false)
    .resizable(true)
    .min_inner_size(300.0, 400.0)
    .always_on_top(true)
    .skip_taskbar(true)
    .visible(false)
    .focused(false)
    .build()?;
    // 只给迷你日历加入其他应用的全屏空间，主日历仍是普通窗口。
    let native = popup.ns_window()?;
    let native = unsafe { &*native.cast::<NSWindow>() };
    native.setCollectionBehavior(popup_collection_behavior(native.collectionBehavior()));

    let open = MenuItemBuilder::with_id("tray-open-main", "打开主日历").build(app)?;
    let quit = MenuItemBuilder::with_id("tray-quit", "退出 calendar").build(app)?;
    let menu = Menu::with_items(app, &[&open, &quit])?;

    let tray = TrayIconBuilder::with_id("calendar")
        .icon(calendar_icon())
        .icon_as_template(true)
        .tooltip("calendar · 迷你日历")
        .menu(&menu)
        .show_menu_on_left_click(false)
        .on_menu_event(|app, event| match event.id().as_ref() {
            "tray-open-main" => {
                if let Err(error) = open_main(app) {
                    log::error!("无法打开主日历: {error}");
                }
            }
            "tray-quit" => app.exit(0),
            _ => {}
        })
        .on_tray_icon_event(move |tray, event| {
            if matches!(
                event,
                TrayIconEvent::Click {
                    button: MouseButton::Right,
                    button_state: MouseButtonState::Down,
                    ..
                }
            ) {
                // Attach only while presenting: macOS 27 otherwise consumes left clicks.
                let result = tray.set_menu(Some(menu.clone())).and_then(|()| {
                    tray.with_inner_tray_icon(|inner| {
                        let mtm = MainThreadMarker::new().expect("托盘菜单应在主线程处理");
                        if let Some(status) = inner.ns_status_item() {
                            if let Some(button) = status.button(mtm) {
                                unsafe { button.performClick(None) };
                            }
                            status.setMenu(None);
                        }
                    })
                });
                if let Err(error) = result {
                    log::error!("无法打开托盘菜单: {error}");
                }
            }

            if should_toggle(&event)
                && let Err(error) = toggle(tray.app_handle())
            {
                log::error!("无法打开迷你日历: {error}");
            }
        })
        .build(app)?;
    // tray-icon 0.23 binds NSMenu permanently, which bypasses mouse events on macOS 27.
    // Remove this compatibility code after adopting the upstream tray-icon #365 fix.
    tray.with_inner_tray_icon(|inner| {
        inner.set_show_menu_on_right_click(false);
        if let Some(status) = inner.ns_status_item() {
            status.setMenu(None);
        }
    })?;
    Ok(())
}

fn should_toggle(event: &TrayIconEvent) -> bool {
    matches!(
        event,
        TrayIconEvent::Click {
            button: MouseButton::Left,
            button_state: MouseButtonState::Up,
            ..
        }
    )
}

fn open_main(app: &AppHandle) -> tauri::Result<()> {
    if let Some(window) = app.get_webview_window("main") {
        crate::dock::set_visible(app, true);
        window.unminimize()?;
        window.show()?;
        window.set_focus()?;
    }
    if let Some(window) = app.get_webview_window("tray") {
        window.hide()?;
    }
    Ok(())
}

fn toggle(app: &AppHandle) -> tauri::Result<()> {
    let Some(window) = app.get_webview_window("tray") else {
        return Ok(());
    };
    if window.is_visible()? {
        return window.hide();
    }

    // AppKit 全局坐标均为逻辑点，原点在主屏左下角。避免 tray-icon 的
    // 物理坐标与 Tao 查屏接口混用，并避免跨屏时按旧屏幕的缩放比定位。
    let mtm = MainThreadMarker::new().expect("托盘事件应在主线程处理");
    let screens = NSScreen::screens(mtm);
    let cursor = NSEvent::mouseLocation();
    if let Some(primary) = screens.firstObject()
        && let Some(screen) = screens.iter().find(|screen| {
            let frame = screen.frame();
            cursor.x >= frame.origin.x
                && cursor.x < frame.origin.x + frame.size.width
                && cursor.y >= frame.origin.y
                && cursor.y < frame.origin.y + frame.size.height
        })
    {
        let primary_frame = primary.frame();
        let work = screen.visibleFrame();
        let size: LogicalSize<f64> = window.outer_size()?.to_logical(window.scale_factor()?);
        window.set_position(popup_position(
            cursor.x,
            primary_frame.origin.y + primary_frame.size.height,
            (
                work.origin.x,
                work.origin.y,
                work.size.width,
                work.size.height,
            ),
            size,
        ))?;
    }
    // Tauri set_focus 会激活整个应用并切回主窗口所在桌面。
    // 原生 show 已将迷你窗口置前并设为 key window，无需再次激活应用。
    window.show()
}

fn popup_position(
    cursor_x: f64,
    primary_top: f64,
    work: (f64, f64, f64, f64),
    size: LogicalSize<f64>,
) -> LogicalPosition<f64> {
    let (work_x, work_bottom, work_width, work_height) = work;
    let top = primary_top - work_bottom - work_height;
    LogicalPosition::new(
        clamp_origin(cursor_x - size.width / 2.0, size.width, work_x, work_width),
        clamp_origin(top + 4.0, size.height, top, work_height),
    )
}

fn clamp_origin(origin: f64, length: f64, start: f64, available: f64) -> f64 {
    origin.clamp(start, (start + available - length).max(start))
}

// 高分辨率透明模板，由 macOS 自动适配浅色与深色菜单栏。
fn calendar_icon() -> Image<'static> {
    Image::from_bytes(include_bytes!("../icons/tray-calendar.png"))
        .expect("内置状态栏图标应是有效的 PNG")
}

#[cfg(test)]
mod tests {
    use super::{clamp_origin, popup_position, should_toggle};
    use tauri::tray::{MouseButton, MouseButtonState, TrayIconEvent};
    use tauri::{LogicalSize, PhysicalPosition, Rect};

    #[test]
    fn only_left_release_toggles_calendar_right_click_is_reserved_for_menu() {
        for button in [MouseButton::Left, MouseButton::Right] {
            for state in [MouseButtonState::Down, MouseButtonState::Up] {
                let event = TrayIconEvent::Click {
                    id: "calendar".into(),
                    position: PhysicalPosition::new(100.0, 10.0),
                    rect: Rect::default(),
                    button,
                    button_state: state,
                };
                assert_eq!(
                    should_toggle(&event),
                    button == MouseButton::Left && state == MouseButtonState::Up
                );
            }
        }
    }

    #[test]
    fn retina_and_mixed_scale_screens_use_logical_points() {
        // Retina 主屏 1440×900，右侧菜单栏；输出不受物理像素倍数影响。
        let main = popup_position(
            1380.0,
            900.0,
            (0.0, 0.0, 1440.0, 876.0),
            LogicalSize::new(360.0, 480.0),
        );
        assert_eq!((main.x, main.y), (1080.0, 28.0));
        // 左侧外接 1×屏：负坐标保持逻辑点，窗口不依赖之前所在屏幕。
        let left = popup_position(
            -100.0,
            900.0,
            (-1920.0, 0.0, 1920.0, 876.0),
            LogicalSize::new(360.0, 480.0),
        );
        assert_eq!((left.x, left.y), (-360.0, 28.0));
        // 下方显示器的 Cocoa 负 y 转为 Tauri 正 y。
        let below = popup_position(
            900.0,
            900.0,
            (0.0, -1080.0, 1920.0, 1056.0),
            LogicalSize::new(360.0, 480.0),
        );
        assert_eq!((below.x, below.y), (720.0, 928.0));
    }

    #[test]
    fn resized_popup_uses_its_current_dimensions() {
        let position = popup_position(
            1380.0,
            900.0,
            (0.0, 0.0, 1440.0, 876.0),
            LogicalSize::new(640.0, 860.0),
        );
        assert_eq!((position.x, position.y), (800.0, 28.0));
    }

    #[test]
    fn popup_stays_on_the_clicked_monitor() {
        assert_eq!(clamp_origin(1800.0, 360.0, 0.0, 1920.0), 1560.0);
        assert_eq!(clamp_origin(-2100.0, 720.0, -1920.0, 1920.0), -1920.0);
        assert_eq!(clamp_origin(-400.0, 720.0, -1920.0, 1920.0), -720.0);
        assert_eq!(clamp_origin(50.0, 480.0, 25.0, 300.0), 25.0);
    }
}

fn popup_collection_behavior(current: NSWindowCollectionBehavior) -> NSWindowCollectionBehavior {
    (current
        & !(NSWindowCollectionBehavior::MoveToActiveSpace
            | NSWindowCollectionBehavior::FullScreenPrimary
            | NSWindowCollectionBehavior::FullScreenNone
            | NSWindowCollectionBehavior::Primary
            | NSWindowCollectionBehavior::Auxiliary))
        | NSWindowCollectionBehavior::CanJoinAllSpaces
        | NSWindowCollectionBehavior::FullScreenAuxiliary
        | NSWindowCollectionBehavior::CanJoinAllApplications
}

#[cfg(test)]
mod fullscreen_tests {
    use super::popup_collection_behavior;
    use objc2_app_kit::NSWindowCollectionBehavior as Behavior;

    #[test]
    fn popup_can_join_other_apps_fullscreen_without_conflicting_space_flags() {
        let current = Behavior::MoveToActiveSpace
            | Behavior::FullScreenPrimary
            | Behavior::Primary
            | Behavior::Stationary;
        let actual = popup_collection_behavior(current);
        assert!(actual.contains(Behavior::CanJoinAllSpaces));
        assert!(actual.contains(Behavior::FullScreenAuxiliary));
        assert!(actual.contains(Behavior::CanJoinAllApplications));
        assert!(actual.contains(Behavior::Stationary));
        assert!(!actual.intersects(
            Behavior::MoveToActiveSpace
                | Behavior::FullScreenPrimary
                | Behavior::FullScreenNone
                | Behavior::Primary
                | Behavior::Auxiliary
        ));
    }
}
