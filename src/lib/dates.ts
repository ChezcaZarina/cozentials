// Dates as YYYY-MM-DD in YOUR local time (not UTC)
export const todayStr = () => new Date().toLocaleDateString('en-CA')

export function daysAgo(n: number) {
  const d = new Date()
  d.setDate(d.getDate() - n)
  return d.toLocaleDateString('en-CA')
}