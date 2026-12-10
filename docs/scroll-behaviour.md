## Month view

The month view is a vertically-stacked, endlessly-scrollable grid of week rows.
Two things move independently and must never be confused:

- **Scroll position** — where the viewport is. Moved by the user, and by deliberate
  navigation, with native momentum on macOS and week-row alignment on Linux.
- **Active date** — the highlighted day that drives the header's month label, the
  minical, and keyboard navigation. Stays selected while the user scrolls.

### Infinite scrolling

- The grid scrolls endlessly in both directions. Months load lazily: as the user
  approaches the top or bottom edge, earlier/later months are added to the grid.
- When earlier months are prepended at the top, the viewport stays visually fixed —
  the content the user was looking at must not jump.
- Event loading follows the visible range but is best-effort: it must never block
  scrolling. The grid stays fully scrollable while events are still loading, when no
  calendars are visible, and when the calendar is empty.

### Scrolling and week-row alignment

**macOS: native continuous scrolling.** Trackpad and mouse scrolling, including
momentum, remain under WebKit's control. There are no CSS snap points or month-start
hard stops. The previous mandatory snapping added a second animation after wheel
input ended (an isolated WebKit replay added 145 px over about half a second), making
page movement feel uneven. Proximity snapping reproduced the extra animation too.
Removing snap points eliminates that forced movement; intentional date navigation
still brings the selected week into view, and prepend/resize anchoring is unchanged.

**Linux (WebKitGTK): JS fling takeover.** WebKitGTK disables kinetic scrolling
entirely once snap points exist ([WebKit bug 229037](https://bugs.webkit.org/show_bug.cgi?id=229037)),
so CSS snapping would kill every trackpad fling at finger lift.

- Direct scrolling stays native. Eligible trackpad flings transition to a JS
  animation that lands on a week boundary ahead in the direction of motion.
  Other scrolls settle to the nearest week after 250 ms idle.
- New input cancels the animation immediately. Snapping is additionally disabled
  during date navigation. Programmatic scrolls never start a snap session.
- Prepending months preserves the ongoing gesture or animation. Resizing cancels
  the animation and lets an active session settle using the new row height.

Implementation: `src/components/main/month-view/weekSnapSession.ts` manages input
and sessions; `weekSnapFling.ts` owns animation and tuning. Device detection and
native fling takeover still need physical trackpad/mouse verification.

### Active date while scrolling

- On open, the grid is positioned so the first week of the current date's month is at
  the top of the viewport (the 1st of that month is visible).
- Scrolling leaves the active date unchanged, including when crossing month
  boundaries. The snap session handles week-row alignment independently.

### Jump navigation

- Deliberately jumping to a date — the "t" (today) shortcut, "hjkl", a minical click,
  or clicking a day — sets the active date and, if that date's week is not already
  fully visible, scrolls it to the top of the viewport. If it is already fully
  visible, the viewport does not move.
- This visibility check also runs when the target date is already active, so "t"
  brings today back into view after scrolling away without changing the selection.
- A jump changes the active date directly; scrolling into view does not select a day.

## Week view

The week view is a horizontally-scrollable strip of day columns, over a fixed 24-hour
time grid. The same separation as the month view applies: the **scroll position**
follows the user (and deliberate jumps); the **active date** stays selected while the
user scrolls.

### Infinite scrolling

- The strip scrolls endlessly left and right; only the horizontal axis is infinite (the
  vertical time axis is a fixed 24 hours). Days load lazily: as the user approaches the
  left or right edge, earlier/later days are added.
- When earlier days are prepended at the left, the viewport stays visually fixed — the
  content the user was looking at must not jump.
- Event loading follows the visible day range but is best-effort: it must never block
  scrolling. The strip stays fully scrollable while events load, when no calendars are
  visible, and when the calendar is empty.

### Active date while scrolling

- On open, the strip is positioned so the first day of the active date's week (per the
  first-day-of-week setting) is at the far left, with the active day highlighted within
  that week.
- Scrolling leaves the active date unchanged, both during the gesture and after it
  settles.

### Jump navigation

- Deliberately jumping to a date sets the active date and, if that day's column is not
  already fully visible, smooth-scrolls it into view. If it is already visible, the
  viewport does not move.
- This visibility check also runs when the target date is already active, so "t"
  brings today back into view after scrolling away without changing the selection.
- A jump changes the active date directly; scrolling into view does not select a day.

## 菜单栏迷你日历

菜单栏窗口按连续周虚拟滚动，固定年月与星期标题，不使用独立月份块或重复日期。接近边界时追加前后月份，稳定周起始日期 key 保持前插视口；“今天”、年月选择与上下箭头仅负责滚动定位，不改变连续日期结构。键盘按日、周、月移动焦点，Enter／空格选择。主月视图和迷你日历共用 `src/components/ui/month-boundary.tsx`，沿月初所在周绘制不占空间的阶梯边界线。

迷你日历的跨月周前加入 28pt 留白与月份标签（跨年显示年份），虚拟列表按实际周高度计算定位与前插锚定。年月跳转将目标月的月中周居中显示，避免高窗口下导航基准与标题不一致。固定标题跟随视口中央周的中间日期，中央位于标签时采用同一周，避免标题提前切月又切回。
