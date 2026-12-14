import { useState } from 'react'
import { AI_TOOLS } from '../lib/constants.js'

const empty = { title: '', problem: '', ai_tool: AI_TOOLS[0], department_id: '', hours_saved_per_week: '' }

export default function UseCaseForm({ initial, departments, onSave, onCancel }) {
  const [form, setForm] = useState(() =>
    initial ? Object.fromEntries(Object.keys(empty).map((k) => [k, initial[k]])) : empty)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value })

  async function submit(e) {
    e.preventDefault()
    const values = { ...form, title: form.title.trim(), problem: form.problem.trim(), hours_saved_per_week: Number(form.hours_saved_per_week) }
    if (!values.title || !values.problem) return setError('Title and problem are required.')
    setBusy(true)
    setError('')
    const message = await onSave(values)
    // On success the parent closes the form.
    if (message) { setError(message); setBusy(false) }
  }

  return (
    <form onSubmit={submit} className="card space-y-3">
      <h2 className="text-lg font-semibold">{initial ? 'Edit use case' : 'New use case'}</h2>
      <label className="block">Title
        <input className="input" required value={form.title} onChange={set('title')} />
      </label>
      <label className="block">Problem it solves
        <textarea className="input" rows={3} required value={form.problem} onChange={set('problem')} />
      </label>
      <div className="grid gap-3 sm:grid-cols-3">
        <label className="block">AI tool used
          <select className="input" value={form.ai_tool} onChange={set('ai_tool')}>
            {AI_TOOLS.map((t) => <option key={t}>{t}</option>)}
          </select>
        </label>
        <label className="block">Department
          <select className="input" required value={form.department_id} onChange={set('department_id')}>
            <option value="">Choose…</option>
            {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
        </label>
        <label className="block">Hours saved per week
          <input className="input" type="number" min="0" max="1000" step="any" required value={form.hours_saved_per_week} onChange={set('hours_saved_per_week')} />
        </label>
      </div>
      {error && <p role="alert" className="text-red-600">{error}</p>}
      <div className="flex gap-2">
        <button className="btn" disabled={busy}>{busy ? 'Saving…' : 'Save'}</button>
        <button type="button" className="btn-plain" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  )
}
