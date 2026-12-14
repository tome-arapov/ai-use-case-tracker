import { useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase.js'

export default function Signup() {
  const [form, setForm] = useState({ fullName: '', email: '', password: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value })

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    const { data, error } = await supabase.auth.signUp({
      email: form.email,
      password: form.password,
      options: { data: { full_name: form.fullName.trim() } },
    })
    if (error) setError(error.message)
    else if (!data.session) setError('Account created. Confirm your email, then log in.')
    setBusy(false)
  }

  return (
    <div className="mx-auto max-w-sm space-y-4">
      <h1 className="text-2xl font-bold">Sign up</h1>
      <form onSubmit={submit} className="card space-y-3">
        <label className="block">Full name
          <input className="input" required autoComplete="name" value={form.fullName} onChange={set('fullName')} />
        </label>
        <label className="block">Email
          <input className="input" type="email" autoComplete="email" required value={form.email} onChange={set('email')} />
        </label>
        <label className="block">Password (at least 6 characters)
          <input className="input" type="password" autoComplete="new-password" required minLength={6} value={form.password} onChange={set('password')} />
        </label>
        {error && <p role="alert" className="text-red-600">{error}</p>}
        <button className="btn w-full" disabled={busy}>{busy ? 'Creating account…' : 'Sign up'}</button>
        <p className="text-sm">Have an account? <Link className="underline" to="/login">Log in</Link></p>
      </form>
    </div>
  )
}
