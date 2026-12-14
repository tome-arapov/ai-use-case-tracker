const colors = {
  Idea: 'bg-slate-200 text-slate-800',
  Testing: 'bg-amber-100 text-amber-800',
  'In use': 'bg-green-100 text-green-800',
  Rejected: 'bg-red-100 text-red-800',
}

export default function StatusBadge({ status }) {
  return <span className={`rounded-full px-2 py-0.5 text-sm ${colors[status]}`}>{status}</span>
}
