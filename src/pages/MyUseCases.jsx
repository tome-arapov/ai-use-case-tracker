import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '../lib/auth.jsx'
import { supabase } from '../lib/supabase.js'
import { useDepartments } from '../lib/useDepartments.js'
import StatusBadge from '../components/StatusBadge.jsx'
import UseCaseForm from '../components/UseCaseForm.jsx'

export default function MyUseCases() {
  const { user } = useAuth()
  const departments = useDepartments()
  const [items, setItems] = useState(null)
  const [editing, setEditing] = useState(null) // null = closed, 'new', or a use case
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    // Filter by user: managers can read every row, but this page is only their own.
    const { data, error } = await supabase.from('use_cases').select('*')
      .eq('user_id', user.id).order('created_at', { ascending: false })
    if (error) setError(error.message)
    else setItems(data)
  }, [user.id])

  useEffect(() => { load() }, [load])

  async function save(values) {
    const query = editing === 'new'
      ? supabase.from('use_cases').insert({ ...values, user_id: user.id })
      : supabase.from('use_cases').update(values).eq('id', editing.id)
    const { error } = await query.select().single()
    if (error) return error.message
    setEditing(null)
    await load()
  }

  async function remove(item) {
    if (!window.confirm(`Delete "${item.title}"?`)) return
    const { error } = await supabase.from('use_cases').delete().eq('id', item.id).select().single()
    setError(error?.message ?? '')
    if (editing?.id === item.id) setEditing(null)
    await load()
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">My use cases</h1>
        {!editing && <button className="btn" onClick={() => setEditing('new')}>New use case</button>}
      </div>
      {editing && (
        <UseCaseForm key={editing.id ?? 'new'} initial={editing === 'new' ? null : editing}
          departments={departments} onSave={save} onCancel={() => setEditing(null)} />
      )}
      {error && <p role="alert" className="text-red-600">{error}</p>}
      {items === null ? <p>Loading…</p> : items.length === 0 ? <p className="text-slate-500">No use cases yet.</p> : (
        <ul className="space-y-3">
          {items.map((item) => (
            <li key={item.id} className="card">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-semibold">{item.title}</h2>
                <StatusBadge status={item.status} />
              </div>
              <p className="text-sm text-slate-600">{item.ai_tool} · {item.hours_saved_per_week} h saved per week</p>
              <p className="mt-2 whitespace-pre-wrap">{item.problem}</p>
              {item.manager_comment && <p className="mt-2 rounded bg-indigo-50 p-2 text-sm">Manager comment: {item.manager_comment}</p>}
              <div className="mt-3 flex gap-2">
                <button className="btn-plain text-sm" onClick={() => { setEditing(item); window.scrollTo(0, 0) }}>Edit</button>
                <button className="btn-plain text-sm text-red-700" onClick={() => remove(item)}>Delete</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
