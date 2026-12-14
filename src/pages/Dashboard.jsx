import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase.js'
import { dashboardStats } from '../lib/stats.js'

function Stat({ title, value }) {
  return (
    <div className="card">
      <p className="text-sm text-slate-500">{title}</p>
      <p className="text-3xl font-bold">{value}</p>
    </div>
  )
}

function Table({ title, head, rows }) {
  return (
    <div className="card">
      <h2 className="font-semibold">{title}</h2>
      {rows.length === 0 ? <p className="text-sm text-slate-500">No data yet.</p> : (
        <table className="mt-2 w-full text-left">
          <thead><tr className="text-sm text-slate-500"><th>{head[0]}</th><th className="text-right">{head[1]}</th></tr></thead>
          <tbody>
            {rows.map(([name, value]) => (
              <tr key={name} className="border-t border-slate-100"><td className="py-1">{name}</td><td className="text-right">{value}</td></tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  )
}

export default function Dashboard() {
  const [items, setItems] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    supabase.from('use_cases').select('status, ai_tool, hours_saved_per_week, departments(name)')
      .then(({ data, error }) => (error ? setError(error.message) : setItems(data)))
  }, [])

  if (error) return <p role="alert" className="text-red-600">{error}</p>
  if (!items) return <p>Loading…</p>
  const stats = dashboardStats(items)

  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-bold">Dashboard</h1>
      <div className="grid gap-3 sm:grid-cols-3">
        <Stat title="Total hours saved per week (In use only)" value={stats.totalHours} />
        <Stat title="Average hours saved per use case (In use only)" value={stats.averageHours} />
        <Stat title="Use cases (all statuses)" value={items.length} />
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        <Table title="Use cases per status" head={['Status', 'Count']} rows={stats.perStatus} />
        <Table title="Hours per week by department (In use only)" head={['Department', 'Hours']} rows={stats.hoursByDepartment} />
        <Table title="Most used AI tools (all use cases)" head={['Tool', 'Use cases']} rows={stats.topTools} />
      </div>
    </div>
  )
}
