import { NavLink, Outlet } from 'react-router-dom'
import { supabase } from '../lib/supabase'
const links = [
  { to: '/', label: 'Home', end: true },
  { to: '/menu', label: 'Today’s Menu' },
  { to: '/gwa', label: 'GWA Calculator' },
  { to: '/brew', label: 'Brew' },
  { to: '/notebook', label: 'Notebook' },
  { to: '/roast', label: 'Roast' },
  { to: '/tab', label: 'The Tab' },
]

export default function Layout() {
  return (
    <div className="flex min-h-screen">
      <aside className="w-64 shrink-0 border-r border-cream/10 bg-cream/5 p-4 flex flex-col gap-1">
        <div className="font-display text-2xl font-semibold text-gold px-3 pb-6">
          Cozentials
        </div>
        {links.map((l) => (
          
          <NavLink
            key={l.to}
            to={l.to}
            end={l.end}
            className={({ isActive }) =>
              `rounded-xl px-3 py-3 text-[15px] font-medium transition ${
                isActive
                  ? 'bg-gold/15 text-gold'
                  : 'text-muted hover:bg-cream/5 hover:text-cream'
              }`
            }
          >
            {l.label}
          </NavLink>
        ))}
        <button
  onClick={() => supabase.auth.signOut()}
  className="mt-auto rounded-xl px-3 py-3 text-left text-[15px] font-medium text-muted hover:bg-cream/5 hover:text-cream"
>
  Sign out
</button>
      </aside>
      <main className="flex-1 p-10">
        <Outlet />
      </main>
    </div>
  )
}