import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import PageHeader from '../components/PageHeader'
import { btnCls, cardCls, inputCls, labelCls, pillCls } from '../components/ui'

const MODES = {
  focus: { label: 'Focus', minutes: 25 },
  short: { label: 'Short break', minutes: 5 },
  long: { label: 'Long break', minutes: 15 },
} as const
type Mode = keyof typeof MODES

type OpenTask = { id: string; title: string }

export default function Brew() {
  const [params] = useSearchParams()
  const [mode, setMode] = useState<Mode>('focus')
  const [secondsLeft, setSecondsLeft] = useState(MODES.focus.minutes * 60)
  const [running, setRunning] = useState(false)
  const [cups, setCups] = useState(0)
  const [totalCups, setTotalCups] = useState(0)
  const [openTasks, setOpenTasks] = useState<OpenTask[]>([])
  const [taskId, setTaskId] = useState(params.get('task') ?? '')
  const [message, setMessage] = useState('')

  async function loadCups() {
    const start = new Date(new Date().setHours(0, 0, 0, 0)).toISOString()
    const [today, total] = await Promise.all([
      supabase.from('focus_sessions').select('id', { count: 'exact', head: true }).gte('created_at', start),
      supabase.from('focus_sessions').select('id', { count: 'exact', head: true }),
    ])
    setCups(today.count ?? 0)
    setTotalCups(total.count ?? 0)
  }

  async function loadTasks() {
    const { data } = await supabase
      .from('tasks')
      .select('id, title')
      .eq('done', false)
      .order('due_date', { ascending: true, nullsFirst: false })
    const list: OpenTask[] = data ?? []
    setOpenTasks(list)
    setTaskId((current) => (list.some((t) => t.id === current) ? current : ''))
  }

  useEffect(() => {
    loadCups()
    loadTasks()
  }, [])

  useEffect(() => {
    if (!running) return
    const end = Date.now() + secondsLeft * 1000
    const id = setInterval(async () => {
      const left = Math.max(0, Math.round((end - Date.now()) / 1000))
      setSecondsLeft(left)
      if (left === 0) {
        clearInterval(id)
        setRunning(false)
        if (mode === 'focus') {
          await supabase.from('focus_sessions').insert({
            minutes: MODES.focus.minutes,
            task_id: taskId || null,
          })
          setMessage('Cup poured! You earned a stamp.')
          loadCups()
        }
      }
    }, 250)
    return () => clearInterval(id)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running])

  async function markDone() {
    if (!taskId) return
    await supabase.from('tasks').update({ done: true }).eq('id', taskId)
    setMessage('Task marked done. Nice work.')
    loadTasks()
  }

  function choose(m: Mode) {
    setMode(m)
    setSecondsLeft(MODES[m].minutes * 60)
    setMessage('')
  }

  function reset() {
    setRunning(false)
    setSecondsLeft(MODES[mode].minutes * 60)
  }

  const total = MODES[mode].minutes * 60
  const progress = 1 - secondsLeft / total
  const fillH = 52 * progress
  const time = `${String(Math.floor(secondsLeft / 60)).padStart(2, '0')}:${String(secondsLeft % 60).padStart(2, '0')}`
  const stamps = totalCups % 8
  const freeCoffees = Math.floor(totalCups / 8)

  return (
    <div className='flex max-w-3xl flex-col gap-6'>
      <PageHeader title='Focus' subtitle='Brew something productive.' />

      <div className={`${cardCls} flex flex-col items-center gap-5 py-10`}>
        <div className='flex w-full max-w-md items-center gap-3'>
          <select
            className={inputCls}
            aria-label='Focusing on'
            value={taskId}
            disabled={running}
            onChange={(e) => setTaskId(e.target.value)}
          >
            <option value=''>No task selected</option>
            {openTasks.map((t) => (
              <option key={t.id} value={t.id}>{t.title}</option>
            ))}
          </select>
          {taskId && <button className={pillCls} onClick={markDone}>Mark done</button>}
        </div>

        <div className='flex flex-wrap justify-center gap-2'>
          {(Object.keys(MODES) as Mode[]).map((m) => (
            <button
              key={m}
              disabled={running}
              onClick={() => choose(m)}
              className={`rounded-full border px-5 py-2.5 text-sm font-semibold disabled:opacity-60 ${mode === m ? 'border-gold bg-gold/15 text-gold' : 'border-cream/15 text-muted'}`}
            >
              {MODES[m].label}
            </button>
          ))}
        </div>

        <svg width='200' height='200' viewBox='0 0 132 132' fill='none' strokeLinecap='round' role='img' aria-label='Coffee cup filling as the timer runs'>
          <defs>
            <clipPath id='cup'>
              <path d='M30 56h60v28a24 24 0 0 1-24 24H54a24 24 0 0 1-24-24z' />
            </clipPath>
          </defs>
         className={running ? 'steam' : ''}
          <rect x='30' y={108 - fillH} width='60' height={fillH} fill='#E8B86D' opacity='.85' clipPath='url(#cup)' />
          <path d='M30 56h60v28a24 24 0 0 1-24 24H54a24 24 0 0 1-24-24zM90 62h6a10 10 0 0 1 0 20h-8M22 116h76' stroke='#F3E7D8' strokeWidth='3' />
        </svg>

        <div className='font-display text-7xl'>{time}</div>

        <div className='flex gap-3'>
          <button className={btnCls} onClick={() => setRunning(!running)}>{running ? 'Pause' : 'Pour a cup'}</button>
          <button className={pillCls} onClick={reset}>Reset</button>
        </div>

        {message && <p className='text-sm text-gold'>{message}</p>}
      </div>

      <div className='grid gap-6 md:grid-cols-2'>
        <div className={`${cardCls} flex items-center justify-between`}>
          <div>
            <p className={labelCls}>Cups today</p>
            <p className='text-sm text-muted'>Every finished focus session is one cup.</p>
          </div>
          <p className='font-display text-5xl text-gold'>{cups}</p>
        </div>

        <div className={cardCls}>
          <p className={labelCls}>Loyalty card</p>
          <div className='grid grid-cols-4 gap-3'>
            {Array.from({ length: 8 }, (_, i) => (
              <span
                key={i}
                className={`grid size-9 place-items-center rounded-full ${i < stamps ? 'bg-gold text-espresso' : 'border-2 border-dashed border-cream/30'}`}
              >
                {i < stamps ? '✓' : ''}
              </span>
            ))}
          </div>
          <p className='mt-3 text-sm text-muted'>
            {stamps} of 8 stamps. {freeCoffees > 0 ? `${freeCoffees} free coffee${freeCoffees > 1 ? 's' : ''} earned so far.` : 'Fill the card for a free coffee.'}
          </p>
        </div>
      </div>
    </div>
  )
}