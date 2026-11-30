import { todayStr } from './dates'

export type Priority = 'low' | 'medium' | 'high'

export type OpenTask = {
  id: string
  title: string
  category: string | null
  due_date: string | null
  priority: Priority
}

const RANK: Record<Priority, number> = { high: 0, medium: 1, low: 2 }

export function countdown(due: string | null) {
  if (!due) return ''
  const diff = Math.round(
    (new Date(due + 'T00:00:00').getTime() - new Date(todayStr() + 'T00:00:00').getTime()) / 86400000
  )
  if (diff === 0) return 'Due today'
  if (diff === 1) return 'Due tomorrow'
  if (diff > 1) return `Due in ${diff} days`
  if (diff === -1) return '1 day overdue'
  return `${-diff} days overdue`
}

export function compareTasks(a: OpenTask, b: OpenTask) {
  return (a.due_date ?? '9999').localeCompare(b.due_date ?? '9999') || RANK[a.priority] - RANK[b.priority]
}