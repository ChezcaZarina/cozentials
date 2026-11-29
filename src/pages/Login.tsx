import { useState } from 'react'
import type { FormEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'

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

  const input =
    'w-full rounded-xl border border-cream/15 bg-cream/5 px-4 py-3 text-cream placeholder:text-muted'

  return (
    <div className="min-h-screen grid place-items-center p-6">
      <form onSubmit={handleSubmit} className="w-full max-w-sm flex flex-col gap-3">
        <div className="font-display text-3xl font-semibold text-gold">Cozentials</div>
        <h1 className="font-display text-4xl font-semibold">
          {mode === 'signin' ? 'Welcome in' : 'Pull up a chair'}
        </h1>
        <p className="text-muted mb-2">
          {mode === 'signin' ? 'Your corner table is ready.' : 'Create your account.'}
        </p>

        <input className={input} type="email" aria-label="Email" placeholder="Email"
          value={email} onChange={(e) => setEmail(e.target.value)} required />
        <input className={input} type="password" aria-label="Password" placeholder="Password"
          value={password} onChange={(e) => setPassword(e.target.value)} minLength={6} required />

        {error && <p className="text-[#E8916E] text-sm">{error}</p>}
        {message && <p className="text-gold text-sm">{message}</p>}

        <button disabled={busy}
          className="rounded-full bg-gold text-espresso font-semibold py-3 mt-2 disabled:opacity-60">
          {busy ? 'One moment…' : mode === 'signin' ? 'Sign in' : 'Create account'}
        </button>

        <button type="button" className="text-sm text-cream/80 mt-2"
          onClick={() => setMode(mode === 'signin' ? 'signup' : 'signin')}>
          {mode === 'signin' ? 'New here? Pull up a chair' : 'Already have an account? Sign in'}
        </button>
      </form>
    </div>
  )
}