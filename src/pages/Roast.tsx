import { useEffect, useState } from 'react'
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis } from 'recharts'
import { supabase } from '../lib/supabase'
import PageHeader from '../components/PageHeader'
import { btnCls, cardCls, inputCls, labelCls } from '../components/ui'
import { MOODS } from '../lib/moods'
import { daysAgo, todayStr } from '../lib/dates'

type Entry = { day: string; mood: string; note: string | null }

export default function Roast() {
  const [entries, setEntries] = useState<Entry[]>([])
  const [selected, setSelected] = useState('')
  const [note, setNote] = useState('')
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)

  async function load() {
    const { data, error } = await supabase
      .from('moods')
      .select('day, mood, note')
      .gte('day', daysAgo(6))
      .order('day')
    if (error) {
      setError(error.message)
      return
    }
    const list: Entry[] = data ?? []
    setEntries(list)
    const today = list.find((e) => e.day === todayStr())
    if (today) {
      setSelected(today.mood)
      setNote(today.note ?? '')
    }
  }

  useEffect(() => {
    load()
  }, [])

  async function save() {
    if (!selected) return
    setError('')
    const { error } = await supabase
      .from('moods')
      .upsert({ day: todayStr(), mood: selected, note: note.trim() || null }, { onConflict: 'user_id,day' })
    if (error) setError(error.message)
    else {
      setSaved(true)
      load()
    }
  }

  const week = Array.from({ length: 7 }, (_, i) => {
    const day = daysAgo(6 - i)
    const entry = entries.find((e) => e.day === day)
    const mood = MOODS.find((m) => m.key === entry?.mood)
    return {
      label: new Date(day + 'T00:00:00').toLocaleDateString('en-US', { weekday: 'short' }),
      score: mood?.score ?? 0,
    }
  })

  return (
    <div className='flex max-w-4xl flex-col gap-6'>
            <PageHeader title='Check-in' subtitle='How’s the day actually going?' />

      <div className='grid grid-cols-2 gap-4 md:grid-cols-4'>
        {MOODS.map((m) => (
          <button
            key={m.key}
            onClick={() => {
              setSelected(m.key)
              setSaved(false)
            }}
            className={`rounded-2xl border-2 bg-cream/5 p-6 text-left ${selected === m.key ? 'border-gold' : 'border-cream/10'}`}
          >
            <span className='mb-3 block size-9 rounded-full' style={{ background: m.color }} />
            <span className='block font-display text-xl font-semibold'>{m.name}</span>
            <span className='block text-sm text-muted'>{m.desc}</span>
          </button>
        ))}
      </div>

      <input className={inputCls} aria-label='Note' placeholder='Add a short note (optional)' value={note} onChange={(e) => setNote(e.target.value)} />

      <div className='flex items-center gap-3'>
        <button className={btnCls} onClick={save} disabled={!selected}>Save today’s roast</button>
        {saved && <span className='text-sm text-gold'>Saved.</span>}
      </div>
      {error && <p className='text-sm text-[#E8916E]'>{error}</p>}

      <div className={cardCls}>
        <p className={labelCls}>This week</p>
        <div className='h-40'>
          <ResponsiveContainer width='100%' height='100%'>
            <BarChart data={week}>
              <XAxis dataKey='label' tick={{ fill: '#B8A794', fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis hide domain={[0, 4]} />
              <Bar dataKey='score' fill='#E8B86D' radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  )
}