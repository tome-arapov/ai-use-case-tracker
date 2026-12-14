import { Navigate, Outlet } from 'react-router-dom'
import { useAuth } from '../lib/auth.jsx'

export function RequireAuth() {
  const { user, loading, error } = useAuth()
  if (loading) return <p>Loading…</p>
  if (!user) return <Navigate to="/login" replace />
  if (error) return <p className="text-red-600">Could not load your profile: {error}</p>
  return <Outlet />
}

export function RequireManager() {
  const { profile } = useAuth()
  return profile?.role === 'manager' ? <Outlet /> : <Navigate to="/" replace />
}

export function GuestOnly() {
  const { user, loading } = useAuth()
  if (loading) return <p>Loading…</p>
  return user ? <Navigate to="/" replace /> : <Outlet />
}
