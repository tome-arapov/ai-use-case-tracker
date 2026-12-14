import { STATUSES } from './constants.js'

const round = (n) => Math.round(n * 100) / 100

export function dashboardStats(useCases) {
  const inUse = useCases.filter((u) => u.status === 'In use')

  const byDepartment = {}
  for (const u of inUse) {
    const name = u.departments?.name ?? 'Unknown'
    byDepartment[name] = (byDepartment[name] ?? 0) + Number(u.hours_saved_per_week)
  }

  const tools = {}
  for (const u of useCases) tools[u.ai_tool] = (tools[u.ai_tool] ?? 0) + 1

  const descending = (a, b) => b[1] - a[1] || a[0].localeCompare(b[0])

  const inUseHours = inUse.reduce((sum, u) => sum + Number(u.hours_saved_per_week), 0)

  return {
    totalHours: round(inUseHours),
    averageHours: inUse.length ? round(inUseHours / inUse.length) : 0,
    perStatus: STATUSES.map((s) => [s, useCases.filter((u) => u.status === s).length]),
    hoursByDepartment: Object.entries(byDepartment).map(([name, hours]) => [name, round(hours)]).sort(descending),
    topTools: Object.entries(tools).sort(descending),
  }
}
