import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import Ambience from './Ambience'
import { motion } from 'framer-motion'
import Backdrop from './Backdrop'

type NavItem = { to: string; label: string; d: string; end?: boolean }

const links: NavItem[] = [
  { to: '/', label: 'Home', end: true, d: 'M3 11l9-8 9 8v10H3z' },
  { to: '/menu', label: 'Tasks', d: 'M5 12l4 4 10-10' },
  { to: '/gwa', label: 'GWA Calculator', d: 'M7 3h10a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2zM9 8h6M9 13h2M13 13h2M9 17h2M13 17h2' },
  { to: '/brew', label: 'Focus', d: 'M5 9h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5zM16 11h2a2 2 0 0 1 0 4h-2M8 3v2M12 3v2' },
  { to: '/notebook', label: 'Notebook', d: 'M6 3h12v18H6zM9 8h6M9 12h6' },
  { to: '/roast', label: 'Check-in', d: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM8 14c2 3 6 3 8 0M9 9.5h.01M15 9.5h.01' },
  { to: '/tab', label: 'Expenses', d: 'M4 7h16v12H4zM4 7l2-3h12l2 3M15 13h2' },
]

const settingsLink: NavItem = {
  to: '/settings',
  label: 'Settings',
  d: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0',
}

function Icon({ d }: { d: string }) {
  return (
    <svg className='size-[18px] shrink-0' viewBox='0 0 24 24' fill='none' stroke='currentColor' strokeWidth='1.8' strokeLinecap='round' strokeLinejoin='round' aria-hidden='true'>
      <path d={d} />
    </svg>
  )
}

const desktopCls = ({ isActive }: { isActive: boolean }) =>
  `flex items-center gap-3 rounded-xl px-3 py-3 text-[15px] font-medium transition ${isActive ? 'bg-gold/15 text-gold' : 'text-muted hover:bg-cream/5 hover:text-cream'}`

const mobileCls = ({ isActive }: { isActive: boolean }) =>
  `grid place-items-center rounded-xl p-3 ${isActive ? 'bg-gold/15 text-gold' : 'text-muted'}`

export default function Layout() {
  const { session } = useAuth()
    const location = useLocation()
  const meta = session?.user.user_metadata as { display_name?: string } | undefined
  const name = meta?.display_name || session?.user.email?.split('@')[0] || 'Student'

  return (
       <div className='flex min-h-screen'>
      <Backdrop />
      <aside className='sticky top-0 hidden h-screen w-64 shrink-0 flex-col gap-1 border-r border-cream/10 bg-cream/5 p-4 md:flex'>
        <div className='px-3 pb-6 font-display text-2xl font-semibold text-gold'>Cozentials</div>

        {links.map((l) => (
          <NavLink key={l.to} to={l.to} end={l.end} className={desktopCls}>
            <Icon d={l.d} />
            {l.label}
          </NavLink>
        ))}

        <div className='mt-auto'>
          <Ambience />
          <NavLink to='/settings' className='mb-1 flex items-center gap-3 rounded-xl bg-cream/5 p-3'>
            <span className='grid size-9 place-items-center rounded-full bg-gold font-semibold text-espresso'>
              {name.charAt(0).toUpperCase()}
            </span>
            <span className='text-sm font-semibold'>
              {name}
              <span className='block text-xs font-normal text-muted'>Settings</span>
            </span>
          </NavLink>
          <button onClick={() => supabase.auth.signOut()} className='w-full rounded-xl px-3 py-2 text-left text-sm text-muted hover:text-cream'>
            Sign out
          </button>
        </div>
      </aside>

      <main className='min-w-0 flex-1 p-6 pb-24 md:p-10'>
                <motion.div
          key={location.pathname}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
        >
          <Outlet />
        </motion.div>
      </main>

      <nav className='fixed inset-x-0 bottom-0 z-10 flex justify-around border-t border-cream/10 bg-espresso/95 p-2 md:hidden'>
        {[...links, settingsLink].map((l) => (
          <NavLink key={l.to} to={l.to} end={l.end} aria-label={l.label} className={mobileCls}>
            <Icon d={l.d} />
          </NavLink>
        ))}
      </nav>
    </div>
  )
}