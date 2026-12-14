import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../lib/auth.jsx'
import { supabase } from '../lib/supabase.js'
import Footer from './Footer.jsx'

const link = ({ isActive }) => (isActive ? 'font-semibold text-indigo-700' : 'text-slate-600 hover:text-slate-900')

export default function Layout() {
  const { user, profile } = useAuth()
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center gap-4 p-4">
          <span className="font-bold">AI Use-Case Tracker</span>
          {user && (
            <>
              <nav className="flex gap-4">
                <NavLink to="/" end className={link}>My use cases</NavLink>
                {profile?.role === 'manager' && <NavLink to="/review" className={link}>Review</NavLink>}
                {profile?.role === 'manager' && <NavLink to="/dashboard" className={link}>Dashboard</NavLink>}
              </nav>
              <span className="ml-auto text-sm text-slate-500">
                {profile?.full_name || user.email}{profile?.role === 'manager' && ' (manager)'}
              </span>
              <button className="btn-plain text-sm" onClick={() => supabase.auth.signOut({ scope: 'local' })}>Log out</button>
            </>
          )}
        </div>
      </header>
      <main className="mx-auto w-full max-w-4xl flex-1 p-4">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}
