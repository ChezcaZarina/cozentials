import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import PageHeader from '../components/PageHeader'
import { btnCls, cardCls, inputCls, labelCls, pillCls } from '../components/ui'
import { todayStr } from '../lib/dates'

type Priority = 'low' | 'medium' | 'high'

type Task = {
  id: string
  title: string
  category: string | null
  due_date: string | null
  done: boolean
  priority: Priority
}

const CATEGORIES = ['School', 'Personal', 'Chores', 'Work', 'Fitness']
const RANK: Record<Priority, number> = { high: 0, medium: 1, low: 2 }
const BADGE: Record<Priority, string> = {
  high: 'bg-[#E8916E]/20 text-[#E8916E]',
  medium: 'bg-gold/20 text-gold',
  low: 'bg-cream/10 text-muted',
}
const field = `${inputCls} h-12`

function countdown(due: string | null) {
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

function byDateThenPriority(a: Task, b: Task) {
  return (a.due_date ?? '9999').localeCompare(b.due_date ?? '9999') || RANK[a.priority] - RANK[b.priority]
}

export default function Menu() {
  const titleRef = useRef<HTMLInputElement>(null)
  const [tasks, setTasks] = useState<Task[]>([])
  const [title, setTitle] = useState('')
  const [due, setDue] = useState('')
  const [category, setCategory] = useState('')
  const [priority, setPriority] = useState<Priority>('medium')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [error, setError] = useState('')

  async function load() {
    const { data, error } = await supabase.from('tasks').select('*')
    if (error) setError(error.message)
    else {
      setError('')
      setTasks(data ?? [])
    }
  }

  useEffect(() => {
    load()
  }, [])

  function resetForm() {
    setTitle('')
    setDue('')
    setCategory('')
    setPriority('medium')
    setEditingId(null)
  }

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (!title.trim()) return
    setError('')
    const payload = {
      title: title.trim(),
      due_date: due || null,
      category: category || null,
      priority,
    }
    const result = editingId
      ? await supabase.from('tasks').update(payload).eq('id', editingId)
      : await supabase.from('tasks').insert(payload)
    if (result.error) {
      setError(result.error.message)
      return
    }
    resetForm()
    load()
  }

  function startEdit(t: Task) {
    setTitle(t.title)
    setDue(t.due_date ?? '')
    setCategory(t.category ?? '')
    setPriority(t.priority)
    setEditingId(t.id)
    titleRef.current?.focus()
  }

  async function toggle(t: Task) {
    await supabase.from('tasks').update({ done: !t.done }).eq('id', t.id)
    load()
  }

  async function remove(t: Task) {
    if (!window.confirm(`Delete “${t.title}”?`)) return
    await supabase.from('tasks').delete().eq('id', t.id)
    if (editingId === t.id) resetForm()
    load()
  }

  const today = todayStr()
  const missing = tasks.filter((t) => !t.done && t.due_date && t.due_date < today).sort(byDateThenPriority)
  const upcoming = tasks.filter((t) => !t.done && !(t.due_date && t.due_date < today)).sort(byDateThenPriority)
  const done = tasks.filter((t) => t.done)
  const percent = tasks.length === 0 ? 0 : Math.round((done.length / tasks.length) * 100)

  function section(label: string, color: string, items: Task[], empty: string) {
    if (items.length === 0) {
      return (
        <div className='flex flex-wrap items-center gap-3 rounded-2xl border border-dashed border-cream/10 px-6 py-4 text-sm'>
          <span className={`text-[13px] font-semibold uppercase tracking-widest ${color}`}>{label}</span>
          <span className='text-muted'>{empty}</span>
        </div>
      )
    }
    return (
      <div className={cardCls}>
        <h2 className={`mb-2 text-[13px] font-semibold uppercase tracking-widest ${color}`}>{label}</h2>
        {items.map((t) => (
          <div key={t.id} className='flex flex-wrap items-center gap-4 border-b border-cream/10 py-4 last:border-0'>
            <input
              type='checkbox'
              checked={t.done}
              onChange={() => toggle(t)}
              aria-label={`Mark ${t.title} as done`}
              className='size-5 accent-gold'
            />
            <div className='min-w-0 flex-1'>
              <p className={`text-[15px] ${t.done ? 'text-muted line-through' : ''}`}>{t.title}</p>
              <p className={`mt-0.5 text-xs ${label === 'Missing' ? 'text-[#E8916E]' : 'text-muted'}`}>
                {[t.category, countdown(t.due_date)].filter(Boolean).join(' · ')}
              </p>
            </div>
            <span className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${BADGE[t.priority]}`}>
              {t.priority}
            </span>
            <div className='flex items-center gap-4 text-sm'>
              {!t.done && <Link to={`/brew?task=${t.id}`} className='text-gold'>Focus</Link>}
              <button onClick={() => startEdit(t)} className='text-muted hover:text-cream'>Edit</button>
              <button onClick={() => remove(t)} aria-label={`Delete ${t.title}`} className='text-muted hover:text-cream'>✕</button>
            </div>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className='flex max-w-6xl flex-col gap-6'>
      <PageHeader title='Tasks' subtitle='Your deadlines, plans, and everything in between.' />

      <div className='grid items-start gap-6 lg:grid-cols-[1fr_340px]'>
        <div className='flex flex-col gap-4'>
          {tasks.length === 0 ? (
            <div className={`${cardCls} py-14 text-center`}>
              <p className='font-display text-2xl'>Nothing on the menu yet.</p>
              <p className='mt-1 text-muted'>Add your first task and we’ll sort the rest.</p>
              <button className={`${btnCls} mt-6`} onClick={() => titleRef.current?.focus()}>
                Add your first task
              </button>
            </div>
          ) : (
            <>
              {section('Missing', 'text-[#E8916E]', missing, 'Nothing missing. You’re on top of it.')}
              {section('Upcoming', 'text-muted', upcoming, 'Nothing upcoming.')}
              {section('Done', 'text-[#A8CBA8]', done, 'Finished tasks will show up here.')}
            </>
          )}
        </div>

        <div className='order-first flex flex-col gap-6 lg:sticky lg:top-10 lg:order-none'>
          <div className={cardCls}>
            <p className={labelCls}>Progress</p>
            {tasks.length === 0 ? (
              <p className='text-sm text-muted'>No progress to track yet.</p>
            ) : (
              <>
                <div className='mb-3 flex items-end justify-between'>
                  <p className='font-display text-5xl text-gold'>{percent}%</p>
                  <p className='text-sm text-muted'>{done.length} of {tasks.length} done</p>
                </div>
                <div className='h-2 rounded bg-cream/10'>
                  <div className='h-2 rounded bg-gold transition-all' style={{ width: `${percent}%` }} />
                </div>
              </>
            )}
          </div>

          <form onSubmit={submit} className={`${cardCls} flex flex-col gap-3`}>
            <p className={labelCls}>{editingId ? 'Edit task' : 'New task'}</p>
            <input ref={titleRef} className={field} aria-label='Task name' placeholder='Task name' value={title} onChange={(e) => setTitle(e.target.value)} />
            <input className={field} type='date' aria-label='Due date' value={due} onChange={(e) => setDue(e.target.value)} />
            <select className={field} aria-label='Category' value={category} onChange={(e) => setCategory(e.target.value)}>
              <option value=''>No category</option>
              {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
            </select>
            <select className={field} aria-label='Priority' value={priority} onChange={(e) => setPriority(e.target.value as Priority)}>
              <option value='low'>Low priority</option>
              <option value='medium'>Medium priority</option>
              <option value='high'>High priority</option>
            </select>
            <div className='mt-1 flex gap-3'>
              <button className={`${btnCls} h-12`}>{editingId ? 'Update task' : 'Add task'}</button>
              {editingId && <button type='button' className={`${pillCls} h-12`} onClick={resetForm}>Cancel</button>}
            </div>
            {error && <p className='text-sm text-[#E8916E]'>{error}</p>}
          </form>
        </div>
      </div>
    </div>
  )
}