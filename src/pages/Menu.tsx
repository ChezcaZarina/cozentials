import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { supabase } from '../lib/supabase'

type Task = {
  id: string
  title: string
  note: string | null
  category: string | null
  due_date: string | null
  done: boolean
}

const CATEGORIES = ['School', 'Personal', 'Chores', 'Work', 'Fitness']

const input =
  'rounded-xl border border-cream/15 bg-cream/5 px-4 py-3 text-cream placeholder:text-muted'

export default function Menu() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [title, setTitle] = useState('')
  const [due, setDue] = useState('')
  const [category, setCategory] = useState('')
  const [error, setError] = useState('')

  async function load() {
    const { data, error } = await supabase
      .from('tasks')
      .select('*')
      .order('due_date', { ascending: true, nullsFirst: false })
         if (error) setError(error.message)
    else {
      setError('')
      setTasks(data ?? [])
    }
  }

  useEffect(() => {
    load()
  }, [])

  async function addTask(e: FormEvent) {
    e.preventDefault()
    if (!title.trim()) return
        setError('')
    const { error } = await supabase.from('tasks').insert({
      title: title.trim(),
      category: category || null,
      due_date: due || null,
    })
    if (error) {
      setError(error.message)
      return
    }
    setTitle('')
    setDue('')
    setCategory('')
    load()
  }

  async function toggle(t: Task) {
    await supabase.from('tasks').update({ done: !t.done }).eq('id', t.id)
    load()
  }

  async function remove(id: string) {
    await supabase.from('tasks').delete().eq('id', id)
    load()
  }

  const today = new Date().toLocaleDateString('en-CA') // YYYY-MM-DD in your local time

  const missing = tasks.filter((t) => !t.done && t.due_date && t.due_date < today)
  const upcoming = tasks.filter((t) => !t.done && !(t.due_date && t.due_date < today))
  const done = tasks.filter((t) => t.done)

  function section(label: string, color: string, items: Task[], empty: string) {
    return (
      <div className="rounded-2xl border border-cream/10 bg-cream/5 p-6">
        <h2 className={`text-[13px] font-semibold uppercase tracking-widest mb-3 ${color}`}>
          {label}
        </h2>
        {items.length === 0 && <p className="text-muted text-sm">{empty}</p>}
        {items.map((t) => (
          <div key={t.id} className="flex items-center gap-3 py-3 border-b border-cream/10 last:border-0">
            <input
              type="checkbox"
              checked={t.done}
              onChange={() => toggle(t)}
              aria-label={`Mark ${t.title} as done`}
              className="size-[18px] accent-gold"
            />
            <span className={t.done ? 'line-through text-muted' : ''}>{t.title}</span>
            <span className="ml-auto text-xs text-gold">
              {[t.category, t.due_date].filter(Boolean).join(' · ')}
            </span>
            <button
              onClick={() => remove(t.id)}
              aria-label={`Delete ${t.title}`}
              className="text-muted hover:text-cream px-2"
            >
              ✕
            </button>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-6 max-w-4xl">
      <div>
        <h1 className="font-display text-4xl font-semibold">Today’s Menu</h1>
        <p className="text-muted mt-1">Add a task and its due date. We’ll sort the rest.</p>
      </div>

      <form onSubmit={addTask} className="flex flex-wrap gap-3">
        <input className={`${input} flex-[2] min-w-48`} aria-label="Task name"
          placeholder="Task name" value={title} onChange={(e) => setTitle(e.target.value)} />
        <input className={input} type="date" aria-label="Due date"
          value={due} onChange={(e) => setDue(e.target.value)} />
        <select className={input} aria-label="Category"
          value={category} onChange={(e) => setCategory(e.target.value)}>
          <option value="">No category</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <button className="rounded-full bg-gold text-espresso font-semibold px-6">Add task</button>
      </form>

      {error && <p className="text-[#E8916E] text-sm">{error}</p>}

      {section('Missing', 'text-[#E8916E]', missing, 'Nothing missing.')}
      {section('Upcoming', 'text-muted', upcoming, 'Nothing upcoming.')}
      {section('Done', 'text-[#A8CBA8]', done, 'Nothing done yet.')}
    </div>
  )
}