import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import { cardCls, labelCls } from '../components/ui'
import { MOODS } from '../lib/moods'
import { todayStr } from '../lib/dates'

const NOTES = [
  'You worked hard for this, and it shows. Let yourself feel proud.',
  'You’re doing better than you’re giving yourself credit for. Rest a little.',
  'You’re still moving forward, even if it doesn’t feel like enough. It is.',
  'It’s okay to be tired. You’re still here, and that counts.',
  'Be gentle with yourself today. Start slow.',
]

type Stats = {
  due: { id: string; title: string; category: string | null }[]
  gwa: { gwa: number; program: string | null; semester: string | null } | null
  mood: string | null
  cupsToday: number
  totalCups: number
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
      const [tasks, gwa, mood, today, total] = await Promise.all([
        supabase.from('tasks').select('id, title, category').eq('done', false).eq('due_date', todayStr()),
        supabase.from('gwa_records').select('gwa, program, semester').order('created_at', { ascending: false }).limit(1),
        supabase.from('moods').select('mood').eq('day', todayStr()).maybeSingle(),
        supabase.from('focus_sessions').select('id', { count: 'exact', head: true }).gte('created_at', startOfDay),
        supabase.from('focus_sessions').select('id', { count: 'exact', head: true }),
      ])
      setStats({
        due: tasks.data ?? [],
        gwa: gwa.data?.[0] ?? null,
        mood: mood.data?.mood ?? null,
        cupsToday: today.count ?? 0,
        totalCups: total.count ?? 0,
      })
    }
    loadStats()
  }, [])

  const meta = session?.user.user_metadata as { display_name?: string } | undefined
  const name = meta?.display_name || session?.user.email?.split('@')[0] || 'there'

  const hour = now.getHours()
  const greeting =
    hour >= 22 || hour < 4 ? 'Still up' : hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'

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

      <div className={`${cardCls} min-h-36 bg-gradient-to-br from-gold/15 to-cream/5 p-8`}>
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

      <div className='grid gap-6 md:grid-cols-2 lg:grid-cols-3'>
        <div className={`${cardCls} lg:col-span-2`}>
          <p className={labelCls}>Due today</p>
          {stats && stats.due.length === 0 && <p className='text-sm text-muted'>Nothing due today.</p>}
          {stats?.due.map((t) => (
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
          <p className={labelCls}>Today’s roast</p>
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
          <p className={labelCls}>Cups today</p>
          <p className='font-display text-5xl text-gold'>{stats?.cupsToday ?? 0}</p>
          <Link to='/brew' className='mt-2 inline-block text-sm text-gold'>Pour a cup →</Link>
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
      </div>
    </div>
  )
}