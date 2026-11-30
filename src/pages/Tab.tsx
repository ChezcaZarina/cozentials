import { useEffect, useState } from 'react'
import type { FormEvent } from 'react'
import { supabase } from '../lib/supabase'
import PageHeader from '../components/PageHeader'
import { btnCls, cardCls, inputCls, labelCls } from '../components/ui'
import { todayStr } from '../lib/dates'

type Expense = { id: string; amount: number; category: string; note: string | null; spent_on: string }

const CATS = ['Food', 'School', 'Load', 'Transport', 'Other']
const peso = (n: number) => `₱${n.toFixed(2)}`

const monthStart = (() => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`
})()

export default function Tab() {
  const [items, setItems] = useState<Expense[]>([])
  const [amount, setAmount] = useState('')
  const [category, setCategory] = useState('Food')
  const [note, setNote] = useState('')
  const [error, setError] = useState('')

  async function load() {
    const { data, error } = await supabase
      .from('expenses')
      .select('id, amount, category, note, spent_on')
      .gte('spent_on', monthStart)
      .order('spent_on', { ascending: false })
      .order('created_at', { ascending: false })
    if (error) setError(error.message)
    else setItems(data ?? [])
  }

  useEffect(() => {
    load()
  }, [])

  async function add(e: FormEvent) {
    e.preventDefault()
    if (!(Number(amount) > 0)) return
    setError('')
    const { error } = await supabase.from('expenses').insert({
      amount: Number(amount),
      category,
      note: note.trim() || null,
      spent_on: todayStr(),
    })
    if (error) {
      setError(error.message)
      return
    }
    setAmount('')
    setNote('')
    load()
  }

  async function remove(id: string) {
    await supabase.from('expenses').delete().eq('id', id)
    load()
  }

  const total = items.reduce((sum, i) => sum + Number(i.amount), 0)
  const sums = items.reduce<Record<string, number>>((acc, i) => {
    acc[i.category] = (acc[i.category] ?? 0) + Number(i.amount)
    return acc
  }, {})
  const byCategory = Object.entries(sums).sort((a, b) => b[1] - a[1])
  const monthName = new Date().toLocaleDateString('en-PH', { month: 'long', year: 'numeric' })

  return (
    <div className='flex max-w-5xl flex-col gap-6'>
            <PageHeader title='Expenses' subtitle='The Tab · log what you spend, see it add up.' />

      <form onSubmit={add} className='flex flex-wrap gap-3'>
        <input className={`${inputCls} w-40`} type='number' min='0' step='0.01' aria-label='Amount' placeholder='Amount (₱)' value={amount} onChange={(e) => setAmount(e.target.value)} />
        <select className={`${inputCls} w-40`} aria-label='Category' value={category} onChange={(e) => setCategory(e.target.value)}>
          {CATS.map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <input className={`${inputCls} min-w-48 flex-1`} aria-label='Note' placeholder='Note (optional)' value={note} onChange={(e) => setNote(e.target.value)} />
        <button className={btnCls}>Add to tab</button>
      </form>
      {error && <p className='text-sm text-[#E8916E]'>{error}</p>}

      <div className='grid items-start gap-6 md:grid-cols-2'>
        <div className='rounded-xl bg-[#F5E6D3] p-7 font-mono text-[15px] text-[#3A2B22] shadow-xl'>
          <p className='text-center font-bold tracking-widest'>COZENTIALS CAFÉ</p>
          <p className='mb-4 text-center text-[13px]'>Your tab · {monthName}</p>
          {items.length === 0 && <p className='py-2 text-center text-sm'>Nothing on the tab yet.</p>}
          {items.map((i) => (
            <div key={i.id} className='flex items-center justify-between gap-2 border-b border-dashed border-[#3A2B22]/35 py-2'>
              <span>{i.note || i.category}</span>
              <span className='flex items-center gap-2'>
                {peso(Number(i.amount))}
                <button aria-label='Delete expense' onClick={() => remove(i.id)} className='text-[#3A2B22]/60 hover:text-[#3A2B22]'>✕</button>
              </span>
            </div>
          ))}
          <div className='flex justify-between pt-4 text-lg font-bold'>
            <span>TOTAL</span>
            <span>{peso(total)}</span>
          </div>
        </div>

        <div className={cardCls}>
          <p className={labelCls}>By category</p>
          {byCategory.length === 0 && <p className='text-sm text-muted'>No spending yet.</p>}
          {byCategory.map(([name, value]) => (
            <div key={name} className='mb-4'>
              <div className='mb-1 flex justify-between text-sm'>
                <span>{name}</span>
                <span className='text-muted'>{peso(value)}</span>
              </div>
              <div className='h-2 rounded bg-cream/10'>
                <div className='h-2 rounded bg-gold' style={{ width: `${(value / total) * 100}%` }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}