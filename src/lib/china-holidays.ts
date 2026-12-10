interface ChinaHoliday {
  name: string
  date: string
  isOffDay: boolean
}

// 与 MacCalendar 使用相同的 holiday-cn 数据，随应用打包以支持离线查看。
const years = Object.values(
  import.meta.glob<{ year: number; days: ChinaHoliday[] }>("@/data/china-holidays/*.json", {
    eager: true,
    import: "default",
  }),
)
const availableYears = new Set(years.map((data) => data.year))
const holidays = new Map(years.flatMap((data) => data.days.map((day) => [day.date, day] as const)))

/** 按公历日期查询放假或补班安排；普通日期及未收录年份返回 undefined。 */
export function getChinaHoliday(date: string): ChinaHoliday | undefined {
  return holidays.get(date)
}

export function hasChinaHolidayYear(year: number): boolean {
  return availableYears.has(year)
}
