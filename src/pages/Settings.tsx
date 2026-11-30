import { useState } from 'react'
import type { FormEvent } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import PageHeader from '../components/PageHeader'
import { btnCls, cardCls, inputCls, labelCls, pillCls } from '../components/ui'

export default function Settings() {
  const { session } = useAuth()
  const meta = session?.user.user_metadata as { display_name?: string } | undefined
  const [name, setName] = useState(meta?.display_name ?? '')
  const [message, setMessage] = useState('')

  async function save(e: FormEvent) {
    e.preventDefault()
    const { error } = await supabase.auth.updateUser({ data: { display_name: name.trim() } })
    setMessage(error ? error.message : 'Saved.')
  }

  return (
    <div className='flex max-w-xl flex-col gap-6'>
      <PageHeader title='Settings' subtitle='Make Cozentials yours.' />

      <form onSubmit={save} className={`${cardCls} flex flex-col gap-3`}>
        <p className={labelCls}>Display name</p>
        <input className={inputCls} aria-label='Display name' placeholder='What should we call you?' value={name} onChange={(e) => setName(e.target.value)} />
        <p className='text-sm text-muted'>Signed in as {session?.user.email}</p>
        <div className='flex items-center gap-3'>
          <button className={btnCls}>Save</button>
          {message && <span className='text-sm text-gold'>{message}</span>}
        </div>
      </form>

      <button className={`${pillCls} w-fit`} onClick={() => supabase.auth.signOut()}>Sign out</button>
    </div>
  )
}