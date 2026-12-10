import type { Temporal } from "@js-temporal/polyfill"

/** 沿月初所在周的日期格边界绘制连续阶梯线，不占布局空间。 */
export function MonthBoundary({ weekStart }: { weekStart: Temporal.PlainDate }) {
  const column = weekStart.day === 1 ? 0 : weekStart.daysInMonth - weekStart.day + 1
  if (column > 6) return null

  return (
    <svg
      aria-hidden="true"
      data-month-boundary={weekStart.add({ days: column }).toString()}
      className="pointer-events-none absolute inset-0 z-20 h-full w-full overflow-visible"
      viewBox="0 0 7 1"
      preserveAspectRatio="none"
      style={{ color: "color-mix(in srgb, var(--primary) 65%, var(--foreground))" }}
    >
      <path
        d={column === 0 ? "M 0 0 H 7" : `M 0 1 H ${column} V 0 H 7`}
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  )
}
