import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import PageHeader from '../components/PageHeader'
import { btnCls, cardCls, inputCls, labelCls, pillCls } from '../components/ui'
import { todayStr } from '../lib/dates'

type Entry = { id: string; entry_date: string; body: string }

export default function Notebook() {
  const [entries, setEntries] = useState<Entry[]>([])
  const [body, setBody] = useState('')
  const [editingId, setEditingId] = useState<string | null>(null)
  const [error, setError] = useState('')

  async function load() {
    const { data, error } = await supabase
      .from('journal_entries')
      .select('id, entry_date, body')
      .order('entry_date', { ascending: false })
      .order('created_at', { ascending: false })
    if (error) setError(error.message)
    else setEntries(data ?? [])
  }

  useEffect(() => {
    load()
  }, [])

  async function save() {
    if (!body.trim()) return
    setError('')
    const result = editingId
      ? await supabase.from('journal_entries').update({ body: body.trim() }).eq('id', editingId)
      : await supabase.from('journal_entries').insert({ body: body.trim(), entry_date: todayStr() })
    if (result.error) {
      setError(result.error.message)
      return
    }
    setBody('')
    setEditingId(null)
    load()
  }

  function startEdit(entry: Entry) {
    setBody(entry.body)
    setEditingId(entry.id)
  }

  async function remove(id: string) {
    await supabase.from('journal_entries').delete().eq('id', id)
    if (editingId === id) {
      setBody('')
      setEditingId(null)
    }
    load()
  }

  const niceDate = (d: string) =>
    new Date(d + 'T00:00:00').toLocaleDateString('en-PH', { month: 'short', day: 'numeric', year: 'numeric' })

  return (
    <div className='flex max-w-5xl flex-col gap-6'>
      <PageHeader title='Notebook' subtitle='Write down the day before it slips away.' />

      <div className='grid gap-6 md:grid-cols-[1.5fr_1fr]'>
        <div className={cardCls}>
          <p className={labelCls}>{editingId ? 'Editing a page' : niceDate(todayStr())}</p>
          <textarea
            className={`${inputCls} h-64 resize-none font-display text-lg leading-relaxed`}
            aria-label='Journal entry'
            placeholder='How did today go?'
            value={body}
            onChange={(e) => setBody(e.target.value)}
          />
          {error && <p className='mt-3 text-sm text-[#E8916E]'>{error}</p>}
          <div className='mt-4 flex gap-3'>
            <button className={btnCls} onClick={save}>{editingId ? 'Update page' : 'Save entry'}</button>
            {editingId && (
              <button
                className={pillCls}
                onClick={() => {
                  setBody('')
                  setEditingId(null)
                }}
              >
                Cancel
              </button>
            )}
          </div>
        </div>

        <div className='flex flex-col gap-3'>
          <p className={`${labelCls} mb-0`}>Past pages</p>
          {entries.length === 0 && <p className='text-sm text-muted'>No pages yet.</p>}
          {entries.map((entry) => (
            <div key={entry.id} className={`${cardCls} p-4`}>
              <p className='mb-1 text-xs font-semibold text-gold'>{niceDate(entry.entry_date)}</p>
              <p className='line-clamp-3 whitespace-pre-wrap text-[15px]'>{entry.body}</p>
              <div className='mt-3 flex gap-4 text-sm text-muted'>
                <button className='hover:text-cream' onClick={() => startEdit(entry)}>Edit</button>
                <button className='hover:text-cream' onClick={() => remove(entry.id)}>Delete</button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}