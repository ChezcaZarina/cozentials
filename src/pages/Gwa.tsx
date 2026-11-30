import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import PageHeader from '../components/PageHeader'
import { btnCls, cardCls, inputCls, labelCls, pillCls } from '../components/ui'

type Row = { id: string; name: string; units: string; grade: string }
type Rec = { id: string; program: string | null; year_level: string | null; semester: string | null; gwa: number; total_units: number }
type Result = { gwa: string; units: number; count: number; scale: string }

const newRow = (): Row => ({ id: crypto.randomUUID(), name: '', units: '', grade: '' })

const NOTES = [
  'You worked hard for this, and it shows. Let yourself feel proud.',
  'You’re doing better than you’re giving yourself credit for. Rest a little.',
  'You’re still moving forward, even if it doesn’t feel like enough. It is.',
  'This sem asked a lot of you. It’s okay to be tired. You’re still here, and that counts.',
  'This number doesn’t get to define you. Be gentle with yourself, reach out if you need to, and let the next sem start slow.',
]

function motivation(gwa: number, scale: string) {
  const cuts = scale === 'point' ? [1.5, 2.0, 2.5, 3.0] : [90, 85, 80, 75]
  const i = scale === 'point' ? cuts.findIndex((c) => gwa <= c) : cuts.findIndex((c) => gwa >= c)
  return NOTES[i === -1 ? 4 : i]
}

export default function Gwa() {
  const [program, setProgram] = useState('')
  const [year, setYear] = useState('')
  const [semester, setSemester] = useState('')
  const [scale, setScale] = useState('point')
  const [rows, setRows] = useState<Row[]>([newRow()])
  const [result, setResult] = useState<Result | null>(null)
  const [history, setHistory] = useState<Rec[]>([])
  const [error, setError] = useState('')

  async function loadHistory() {
    const { data } = await supabase
      .from('gwa_records')
           .select('id, program, year_level, semester, gwa, total_units')
      .order('created_at', { ascending: false })
      .limit(20)
    setHistory(data ?? [])
  }

  useEffect(() => {
    loadHistory()
  }, [])

  function updateRow(id: string, field: 'name' | 'units' | 'grade', value: string) {
    setRows(rows.map((r) => (r.id === id ? { ...r, [field]: value } : r)))
  }

  function changeScale(value: string) {
    setScale(value)
    setRows(rows.map((r) => ({ ...r, grade: '' })))
    setResult(null)
  }

  function reset() {
    setRows([newRow()])
    setResult(null)
    setError('')
  }

  async function calculate() {
    setError('')
    const [min, max] = scale === 'point' ? [1, 5] : [0, 100]
    const valid = rows.filter(
      (r) => r.name.trim() && Number(r.units) > 0 && r.grade !== '' && Number(r.grade) >= min && Number(r.grade) <= max
    )
    if (valid.length === 0) {
      setError('Add at least one subject with units and a grade in range.')
      return
    }
    const units = valid.reduce((sum, r) => sum + Number(r.units), 0)
    const weighted = valid.reduce((sum, r) => sum + Number(r.grade) * Number(r.units), 0)
    const gwa = (weighted / units).toFixed(2)
    setResult({ gwa, units, count: valid.length, scale })

    const { error } = await supabase.from('gwa_records').insert({
      program: program.trim() || null,
      year_level: year.trim() || null,
      semester: semester.trim() || null,
      scale,
      gwa: Number(gwa),
      total_units: units,
      subjects: valid.map((r) => ({ name: r.name.trim(), units: Number(r.units), grade: Number(r.grade) })),
    })
    if (error) setError(error.message)
    else loadHistory()
  }

  async function removeRecord(id: string) {
    await supabase.from('gwa_records').delete().eq('id', id)
    loadHistory()
  }

  return (
    <div className='flex max-w-6xl flex-col gap-6'>
      <PageHeader title='GWA Calculator' subtitle='Enter your grades and units. We’ll weigh them for you.' />

      <div className='grid gap-6 lg:grid-cols-[1.4fr_1fr]'>
        <div className={cardCls}>
          <div className='grid grid-cols-3 gap-3'>
            <input className={inputCls} aria-label='Program' placeholder='Program (BSIT)' value={program} onChange={(e) => setProgram(e.target.value)} />
            <input className={inputCls} aria-label='Year level' placeholder='Year level' value={year} onChange={(e) => setYear(e.target.value)} />
            <input className={inputCls} aria-label='Semester' placeholder='Semester' value={semester} onChange={(e) => setSemester(e.target.value)} />
          </div>

          <select className={`${inputCls} mt-3`} aria-label='Grading scale' value={scale} onChange={(e) => changeScale(e.target.value)}>
            <option value='point'>Point system (1.0 to 5.0)</option>
            <option value='percentage'>Numerical grade (0 to 100)</option>
          </select>

          <div className='mt-5 grid grid-cols-[2fr_1fr_1fr_2rem] gap-3 text-[13px] text-muted'>
            <span>Subject</span>
            <span>Units</span>
            <span>Grade</span>
            <span />
          </div>

          {rows.map((r) => (
            <div key={r.id} className='mt-2 grid grid-cols-[2fr_1fr_1fr_2rem] gap-3'>
              <input className={inputCls} aria-label='Subject' value={r.name} onChange={(e) => updateRow(r.id, 'name', e.target.value)} />
              <input className={inputCls} aria-label='Units' type='number' min='0' step='0.5' value={r.units} onChange={(e) => updateRow(r.id, 'units', e.target.value)} />
              <input className={inputCls} aria-label='Grade' type='number' step={scale === 'point' ? '0.25' : '1'} value={r.grade} onChange={(e) => updateRow(r.id, 'grade', e.target.value)} />
              <button aria-label='Remove subject' disabled={rows.length === 1} onClick={() => setRows(rows.filter((x) => x.id !== r.id))} className='text-muted hover:text-cream disabled:opacity-30'>✕</button>
            </div>
          ))}

          {error && <p className='mt-3 text-sm text-[#E8916E]'>{error}</p>}

          <div className='mt-5 flex flex-wrap gap-3'>
            <button className={pillCls} onClick={() => setRows([...rows, newRow()])}>+ Add subject</button>
            <button className={btnCls} onClick={calculate}>Calculate GWA</button>
            <button className={pillCls} onClick={reset}>Reset</button>
          </div>
        </div>

                <div className={`${cardCls} flex flex-col justify-center gap-4 bg-gradient-to-br from-gold/15 to-cream/5 text-center`}>
          {result ? (
            <>
              <p className={`${labelCls} mb-0`}>Semester result</p>
              <p className='font-display text-8xl leading-none text-gold'>{result.gwa}</p>
              <p className='text-sm text-muted'>Your computed GWA</p>
              <div className='grid grid-cols-2 gap-3 border-t border-cream/10 pt-4'>
                <div>
                  <p className='font-display text-3xl'>{result.count}</p>
                  <p className='text-xs uppercase tracking-widest text-muted'>Subjects</p>
                </div>
                <div>
                  <p className='font-display text-3xl'>{result.units}</p>
                  <p className='text-xs uppercase tracking-widest text-muted'>Units</p>
                </div>
              </div>
              <p className='font-display text-xl leading-snug'>{motivation(Number(result.gwa), result.scale)}</p>
            </>
          ) : (
            <p className='text-muted'>Fill in your subjects, then press Calculate. Your result will appear here.</p>
          )}
        </div>
      </div>

      <div className={cardCls}>
        <p className={labelCls}>History</p>
        {history.length === 0 && <p className='text-sm text-muted'>No past calculations yet.</p>}
                {history.map((h) => (
          <div key={h.id} className='flex items-center gap-4 border-b border-cream/10 py-4 last:border-0'>
            <span className='grid size-14 place-items-center rounded-xl bg-gold/15 font-display text-xl text-gold'>
              {Number(h.gwa).toFixed(2)}
            </span>
            <div className='min-w-0 flex-1'>
              <p className='font-semibold'>{h.program ?? '—'}</p>
              <p className='text-sm text-muted'>{h.year_level ?? '—'} · {h.semester ?? '—'} · {Number(h.total_units)} units</p>
            </div>
            <button aria-label='Delete record' onClick={() => removeRecord(h.id)} className='px-2 text-muted hover:text-cream'>✕</button>
          </div>
        ))}
      </div>
    </div>
  )
}