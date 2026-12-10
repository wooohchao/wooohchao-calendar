import { RRule } from "rrule"

const words: Record<string, string> = {
  every: "每",
  until: "直到",
  for: "共",
  times: "次",
  time: "次",
  hours: "小时",
  hour: "小时",
  minutes: "分钟",
  minute: "分钟",
  weekdays: "工作日",
  weekday: "工作日",
  days: "天",
  day: "天",
  weeks: "周",
  week: "周",
  months: "月",
  month: "月",
  years: "年",
  year: "年",
  in: "在",
  on: "于",
  "on the": "于第",
  the: "第",
  and: "和",
  or: "或",
  at: "于",
  last: "倒数",
  st: "",
  nd: "",
  rd: "",
  th: "",
  "(~ approximate)": "（近似规则）",
  "RRule error: Unable to fully convert this rrule to text": "无法完整显示此重复规则",
}
const language = {
  dayNames: ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"],
  monthNames: Array.from({ length: 12 }, (_, i) => `${i + 1}月`),
  tokens: {},
}

/** 复用 rrule 的完整规则说明，只替换展示语言，保留次数及截止日期。 */
export function formatRecurrence(rule: RRule): string {
  return rule.toText(
    (word) => words[String(word)] ?? String(word),
    language,
    (year, month, day) => `${year}年${month}${day}日`,
  )
}
