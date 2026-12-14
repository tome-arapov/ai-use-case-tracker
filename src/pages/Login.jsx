import { useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase.js'
import { DEMO_MANAGER } from '../lib/constants.js'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) setError(error.message)
    setBusy(false)
  }

  return (
    <div className="mx-auto max-w-sm space-y-4">
      <h1 className="text-2xl font-bold">Log in</h1>
      <form onSubmit={submit} className="card space-y-3">
        <label className="block">Email
          <input className="input" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className="block">Password
          <input className="input" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
        </label>
        {error && <p role="alert" className="text-red-600">{error}</p>}
        <button className="btn w-full" disabled={busy}>{busy ? 'Logging in…' : 'Log in'}</button>
        <p className="text-sm">No account? <Link className="underline" to="/signup">Sign up</Link></p>
      </form>
      <div className="card text-sm">
        <p className="font-semibold">Demo manager account</p>
        <p>Email: <code>{DEMO_MANAGER.email}</code></p>
        <p>Password: <code>{DEMO_MANAGER.password}</code></p>
      </div>
    </div>
  )
}
