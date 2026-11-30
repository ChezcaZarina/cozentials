import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { cardCls, labelCls } from '../components/ui'
import { MOODS } from '../lib/moods'
import { todayStr } from '../lib/dates'
import { compareTasks, countdown } from '../lib/taskUtils'
import type { OpenTask } from '../lib/taskUtils'

const NOTES = [
  'You worked hard for this, and it shows. Let yourself feel proud.',
  'You’re doing better than you’re giving yourself credit for. Rest a little.',
  'You’re still moving forward, even if it doesn’t feel like enough. It is.',
  'It’s okay to be tired. You’re still here, and that counts.',
  'Be gentle with yourself today. Start slow.',
]

type Stats = {
  open: OpenTask[]
  doneCount: number
  totalCount: number
  gwa: { gwa: number; program: string | null; semester: string | null } | null
  mood: string | null
  cupsToday: number
  totalCups: number
  note: { body: string; entry_date: string } | null
}

export default function Home() {
  const { session } = useAuth()
  const [now, setNow] = useState(new Date())
  const [noteIndex, setNoteIndex] = useState(0)
  const [stats, setStats] = useState<Stats | null>(null)

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    const id = setInterval(() => setNoteIndex((i) => (i + 1) % NOTES.length), 8000)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    async function loadStats() {
      const startOfDay = new Date(new Date().setHours(0, 0, 0, 0)).toISOString()
      const [open, done, all, gwa, mood, today, total, note] = await Promise.all([
        supabase.from('tasks').select('id, title, category, due_date, priority').eq('done', false),
        supabase.from('tasks').select('id', { count: 'exact', head: true }).eq('done', true),
        supabase.from('tasks').select('id', { count: 'exact', head: true }),
        supabase.from('gwa_records').select('gwa, program, semester').order('created_at', { ascending: false }).limit(1),
        supabase.from('moods').select('mood').eq('day', todayStr()).maybeSingle(),
        supabase.from('focus_sessions').select('id', { count: 'exact', head: true }).gte('created_at', startOfDay),
        supabase.from('focus_sessions').select('id', { count: 'exact', head: true }),
        supabase.from('journal_entries').select('body, entry_date').order('created_at', { ascending: false }).limit(1),
      ])
      setStats({
        open: ((open.data ?? []) as OpenTask[]).sort(compareTasks),
        doneCount: done.count ?? 0,
        totalCount: all.count ?? 0,
        gwa: gwa.data?.[0] ?? null,
        mood: mood.data?.mood ?? null,
        cupsToday: today.count ?? 0,
        totalCups: total.count ?? 0,
        note: note.data?.[0] ?? null,
      })
    }
    loadStats()
  }, [])

  const meta = session?.user.user_metadata as { display_name?: string } | undefined
  const name = meta?.display_name || session?.user.email?.split('@')[0] || 'there'

  const hour = now.getHours()
  const greeting =
    hour >= 22 || hour < 4 ? 'Still up' : hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'

  const next = stats?.open[0]
  const dueToday = stats?.open.filter((t) => t.due_date === todayStr()) ?? []
  const stamps = (stats?.totalCups ?? 0) % 8
  const moodInfo = MOODS.find((m) => m.key === stats?.mood)

  return (
    <div className='flex max-w-6xl flex-col gap-6'>
      <div className='flex flex-wrap items-end justify-between gap-4'>
        <div>
          <p className='text-muted'>
            {now.toLocaleDateString('en-PH', { weekday: 'long', month: 'long', day: 'numeric' })}
          </p>
          <h1 className='mt-1 font-display text-4xl font-semibold'>{greeting}, {name}</h1>
        </div>
        <p className='font-display text-6xl text-gold'>
          {now.toLocaleTimeString('en-PH', { hour: 'numeric', minute: '2-digit' })}
        </p>
      </div>

      <div className={`${cardCls} min-h-32 bg-gradient-to-br from-gold/15 to-cream/5 p-8`}>
        <p className={labelCls}>Note for today</p>
        <AnimatePresence mode='wait'>
          <motion.p
            key={noteIndex}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.6 }}
            className='max-w-2xl font-display text-2xl leading-snug'
          >
            {NOTES[noteIndex]}
          </motion.p>
        </AnimatePresence>
      </div>

      <div className='grid gap-6 lg:grid-cols-3'>
        <div className={`${cardCls} lg:col-span-2`}>
          <p className={labelCls}>Your next move</p>
          {!stats && <p className='text-sm text-muted'>Loading…</p>}
          {stats && next && (
            <>
              <p className='font-display text-3xl'>{next.title}</p>
              <p className='mt-1 text-sm text-muted'>
                {[next.category, countdown(next.due_date), `${next.priority} priority`].filter(Boolean).join(' · ')}
              </p>
              <Link
                to={`/brew?task=${next.id}`}
                className='mt-5 inline-block rounded-full bg-gold px-6 py-3 font-semibold text-espresso'
              >
                Start focus →
              </Link>
            </>
          )}
          {stats && !next && (
            <>
              <p className='font-display text-2xl'>You’re all caught up.</p>
              <Link to='/menu' className='mt-3 inline-block text-sm text-gold'>Add a task →</Link>
            </>
          )}
        </div>

        <div className={`${cardCls} grid grid-cols-2 gap-4`}>
          <div>
            <p className={labelCls}>Tasks done</p>
            <p className='font-display text-4xl text-gold'>{stats?.doneCount ?? 0} / {stats?.totalCount ?? 0}</p>
          </div>
          <div>
            <p className={labelCls}>Cups today</p>
            <p className='font-display text-4xl text-gold'>{stats?.cupsToday ?? 0}</p>
          </div>
        </div>
      </div>

      <div className='grid gap-6 md:grid-cols-2 lg:grid-cols-3'>
        <div className={cardCls}>
          <p className={labelCls}>Due today</p>
          {stats && dueToday.length === 0 && <p className='text-sm text-muted'>Nothing due today.</p>}
          {dueToday.map((t) => (
            <div key={t.id} className='flex justify-between border-b border-cream/10 py-2 last:border-0'>
              <span>{t.title}</span>
              <span className='text-xs text-gold'>{t.category}</span>
            </div>
          ))}
          <Link to='/menu' className='mt-3 inline-block text-sm text-gold'>Open Tasks →</Link>
        </div>

        <div className={cardCls}>
          <p className={labelCls}>Latest GWA</p>
          {stats?.gwa ? (
            <>
              <p className='font-display text-5xl text-gold'>{Number(stats.gwa.gwa).toFixed(2)}</p>
              <p className='mt-2 text-sm text-muted'>{stats.gwa.program ?? '—'} · {stats.gwa.semester ?? '—'}</p>
            </>
          ) : (
            <Link to='/gwa' className='text-sm text-gold'>Calculate your GWA →</Link>
          )}
        </div>

        <div className={cardCls}>
          <p className={labelCls}>Today’s check-in</p>
          {moodInfo ? (
            <div className='flex items-center gap-3'>
              <span className='size-9 rounded-full' style={{ background: moodInfo.color }} />
              <span className='font-display text-xl'>{moodInfo.name}</span>
            </div>
          ) : (
            <Link to='/roast' className='text-sm text-gold'>Log how today feels →</Link>
          )}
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
          <p className='mt-3 text-sm text-muted'>{stamps} of 8 stamps. {8 - stamps} more for a free coffee.</p>
        </div>

        <div className={`${cardCls} lg:col-span-2`}>
          <p className={labelCls}>Pick up where you left off</p>
          {stats?.note ? (
            <>
              <p className='line-clamp-3 whitespace-pre-wrap text-[15px]'>{stats.note.body}</p>
              <Link to='/notebook' className='mt-3 inline-block text-sm text-gold'>Open Notebook →</Link>
            </>
          ) : (
            <Link to='/notebook' className='text-sm text-gold'>Write your first page →</Link>
          )}
        </div>
      </div>
    </div>
  )
}