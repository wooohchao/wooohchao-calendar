//! Native macOS application menu.

use crate::events::AppEvent;

use tauri::{
    AppHandle, Runtime,
    menu::{Menu, MenuEvent, MenuItemBuilder, SubmenuBuilder},
};
use tauri_plugin_opener::OpenerExt;

const WEBSITE_URL: &str = "https://rencal.org";
const ISSUES_URL: &str = "https://github.com/t4t5/rencal/issues/new";

pub fn build_menu<R: Runtime>(handle: &AppHandle<R>) -> tauri::Result<Menu<R>> {
    let settings = MenuItemBuilder::with_id("settings", "设置…")
        .accelerator("CmdOrCtrl+,")
        .build(handle)?;

    let app_menu = SubmenuBuilder::new(handle, "calendar")
        .about_with_text("关于 calendar", None)
        .separator()
        .item(&settings)
        .separator()
        .services_with_text("服务")
        .separator()
        .hide_with_text("隐藏 calendar")
        .hide_others_with_text("隐藏其他应用")
        .show_all_with_text("显示全部")
        .separator()
        .quit_with_text("退出 calendar")
        .build()?;

    let new_event = MenuItemBuilder::with_id("compose-event", "新建日程")
        .accelerator("CmdOrCtrl+N")
        .build(handle)?;
    let duplicate_event = MenuItemBuilder::with_id("duplicate-event", "复制日程")
        .accelerator("CmdOrCtrl+D")
        .build(handle)?;
    let file_menu = SubmenuBuilder::new(handle, "文件")
        .item(&new_event)
        .item(&duplicate_event)
        .separator()
        .close_window_with_text("关闭窗口")
        .build()?;

    let edit_menu = SubmenuBuilder::new(handle, "编辑")
        .undo_with_text("撤销")
        .redo_with_text("重做")
        .separator()
        .cut_with_text("剪切")
        .copy_with_text("复制")
        .paste_with_text("粘贴")
        .select_all_with_text("全选")
        .build()?;

    // Views use Cmd+1/2/3 to avoid clobbering system Cmd+W (close) / Cmd+M (minimize).
    let week = MenuItemBuilder::with_id("week", "周")
        .accelerator("CmdOrCtrl+1")
        .build(handle)?;
    let month = MenuItemBuilder::with_id("month", "月")
        .accelerator("CmdOrCtrl+2")
        .build(handle)?;
    let board = MenuItemBuilder::with_id("board", "看板")
        .accelerator("CmdOrCtrl+3")
        .build(handle)?;
    let today = MenuItemBuilder::with_id("today", "回到今天")
        .accelerator("CmdOrCtrl+T")
        .build(handle)?;
    let go_to_date = MenuItemBuilder::with_id("go-to-date", "跳转到日期…")
        .accelerator("CmdOrCtrl+G")
        .build(handle)?;
    let view_menu = SubmenuBuilder::new(handle, "视图")
        .item(&week)
        .item(&month)
        .item(&board)
        .separator()
        .item(&today)
        .item(&go_to_date)
        .build()?;

    let window_menu = SubmenuBuilder::new(handle, "窗口")
        .minimize_with_text("最小化")
        .maximize_with_text("缩放")
        .build()?;

    let shortcuts = MenuItemBuilder::with_id("shortcuts", "快捷键")
        .accelerator("CmdOrCtrl+/")
        .build(handle)?;
    let website = MenuItemBuilder::with_id("help-website", "上游项目官网").build(handle)?;
    let issues = MenuItemBuilder::with_id("help-issues", "反馈问题").build(handle)?;
    let help_menu = SubmenuBuilder::new(handle, "帮助")
        .item(&shortcuts)
        .separator()
        .item(&website)
        .item(&issues)
        .build()?;

    Menu::with_items(
        handle,
        &[
            &app_menu,
            &file_menu,
            &edit_menu,
            &view_menu,
            &window_menu,
            &help_menu,
        ],
    )
}

pub fn handle_menu_event<R: Runtime>(app: &AppHandle<R>, event: MenuEvent) {
    match event.id().as_ref() {
        "help-website" => {
            let _ = app.opener().open_url(WEBSITE_URL, None::<&str>);
        }
        "help-issues" => {
            let _ = app.opener().open_url(ISSUES_URL, None::<&str>);
        }
        id => {
            let _ = AppEvent::MenuAction(id.to_string()).emit(app);
        }
    }
}
