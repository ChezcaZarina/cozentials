import { useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { btnCls, inputCls } from '../components/ui'

function Cup() {
  return (
    <svg width='220' height='220' viewBox='0 0 132 132' fill='none' strokeLinecap='round' aria-hidden='true'>
          <path className='steam' d='M48 44c-6-8 6-12 0-20M60 44c-6-8 6-12 0-20M72 44c-6-8 6-12 0-20' stroke='#E8B86D' strokeWidth='3' opacity='.6' />
      <path d='M30 70h60v14a24 24 0 0 1-24 24H54a24 24 0 0 1-24-24z' fill='#E8B86D' opacity='.85' />
      <path d='M30 56h60v28a24 24 0 0 1-24 24H54a24 24 0 0 1-24-24zM90 62h6a10 10 0 0 1 0 20h-8M22 116h76' stroke='#F3E7D8' strokeWidth='3' />
    </svg>
  )
}

export default function Login() {
  const navigate = useNavigate()
  const [mode, setMode] = useState<'signin' | 'signup'>('signin')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSubmit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError('')
    setMessage('')

    if (mode === 'signin') {
      const { error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) setError(error.message)
      else navigate('/')
    } else {
      const { data, error } = await supabase.auth.signUp({ email, password })
      if (error) setError(error.message)
      else if (data.session) navigate('/')
      else setMessage('Check your email to confirm your account, then sign in.')
    }
    setBusy(false)
  }

  return (
    <div className='flex min-h-screen'>
      <div className='hidden flex-1 flex-col items-center justify-center gap-6 bg-gold/5 p-12 md:flex'>
        <Cup />
        <div className='font-display text-6xl font-semibold text-gold'>Cozentials</div>
        <p className='max-w-sm text-center text-lg text-muted'>Like coffee, best kept close and entirely yours.</p>
      </div>

      <div className='grid flex-1 place-items-center p-6'>
        <form onSubmit={handleSubmit} className='flex w-full max-w-sm flex-col gap-3'>
          <div className='font-display text-2xl font-semibold text-gold md:hidden'>Cozentials</div>
          <h1 className='font-display text-4xl font-semibold'>{mode === 'signin' ? 'Welcome in' : 'Pull up a chair'}</h1>
          <p className='mb-2 text-muted'>{mode === 'signin' ? 'Your corner table is ready.' : 'Create your account.'}</p>

          <input className={inputCls} type='email' aria-label='Email' placeholder='Email' value={email} onChange={(e) => setEmail(e.target.value)} required />
          <input className={inputCls} type='password' aria-label='Password' placeholder='Password' value={password} onChange={(e) => setPassword(e.target.value)} minLength={6} required />

          {error && <p className='text-sm text-[#E8916E]'>{error}</p>}
          {message && <p className='text-sm text-gold'>{message}</p>}

          <button disabled={busy} className={`${btnCls} mt-2`}>
            {busy ? 'One moment…' : mode === 'signin' ? 'Sign in' : 'Create account'}
          </button>

          <button type='button' className='mt-2 text-sm text-cream/80' onClick={() => setMode(mode === 'signin' ? 'signup' : 'signin')}>
            {mode === 'signin' ? 'New here? Pull up a chair' : 'Already have an account? Sign in'}
          </button>
        </form>
      </div>
    </div>
  )
}