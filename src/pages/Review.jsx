import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase.js'
import { STATUSES } from '../lib/constants.js'
import { useDepartments } from '../lib/useDepartments.js'
import StatusBadge from '../components/StatusBadge.jsx'

function ReviewCard({ item, onSaved }) {
  const [status, setStatus] = useState(item.status)
  const [comment, setComment] = useState(item.manager_comment ?? '')
  const [message, setMessage] = useState('')

  async function save(e) {
    e.preventDefault()
    setMessage('Saving…')
    const { data, error } = await supabase.from('use_cases')
      .update({ status, manager_comment: comment.trim() || null })
      .eq('id', item.id).select('status, manager_comment').single()
    if (error) return setMessage(error.message)
    setMessage('Saved')
    onSaved(item.id, data)
  }

  return (
    <li className="card">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="font-semibold">{item.title}</h2>
        <StatusBadge status={item.status} />
      </div>
      <p className="text-sm text-slate-600">
        {item.profiles?.full_name || 'Unknown'} · {item.departments?.name} · {item.ai_tool} · {item.hours_saved_per_week} h per week
      </p>
      <p className="mt-2 whitespace-pre-wrap">{item.problem}</p>
      <form onSubmit={save} className="mt-3 flex flex-wrap items-end gap-2">
        <label className="text-sm">Status
          <select className="input" value={status} onChange={(e) => { setStatus(e.target.value); setMessage('') }}>
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
        <label className="min-w-48 flex-1 text-sm">Manager comment
          <input className="input" maxLength={500} value={comment} onChange={(e) => { setComment(e.target.value); setMessage('') }} />
        </label>
        <button className="btn">Save</button>
        <span role="status" className="text-sm text-slate-600">{message}</span>
      </form>
    </li>
  )
}

export default function Review() {
  const departments = useDepartments()
  const [items, setItems] = useState(null)
  const [error, setError] = useState('')
  const [status, setStatus] = useState('')
  const [department, setDepartment] = useState('')

  const load = useCallback(async () => {
    const { data, error } = await supabase.from('use_cases')
      .select('*, profiles(full_name), departments(name)').order('created_at', { ascending: false })
    if (error) setError(error.message)
    else setItems(data)
  }, [])

  useEffect(() => { load() }, [load])

  const onSaved = (id, changes) => setItems((all) => all.map((i) => (i.id === id ? { ...i, ...changes } : i)))
  const shown = (items ?? []).filter((i) =>
    (!status || i.status === status) && (!department || i.department_id === department))

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Review</h1>
      <div className="flex flex-wrap gap-3">
        <label className="text-sm">Filter by status
          <select className="input" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All statuses</option>
            {STATUSES.map((s) => <option key={s}>{s}</option>)}
          </select>
        </label>
        <label className="text-sm">Filter by department
          <select className="input" value={department} onChange={(e) => setDepartment(e.target.value)}>
            <option value="">All departments</option>
            {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
        </label>
      </div>
      {error && <p role="alert" className="text-red-600">{error}</p>}
      {items === null ? <p>Loading…</p> : (
        <>
          <p className="text-sm text-slate-500">{shown.length} of {items.length} use cases</p>
          <ul className="space-y-3">
            {shown.map((item) => <ReviewCard key={item.id} item={item} onSaved={onSaved} />)}
          </ul>
        </>
      )}
    </div>
  )
}
