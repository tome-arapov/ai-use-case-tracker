import { test } from 'node:test'
import assert from 'node:assert/strict'
import { dashboardStats } from '../src/lib/stats.js'

const row = (status, department, ai_tool, hours) => ({ status, ai_tool, hours_saved_per_week: hours, departments: { name: department } })

test('counts hours only for In use', () => {
  const stats = dashboardStats([
    row('In use', 'IT', 'Claude', '2.5'),
    row('In use', 'Sales', 'Claude', 4),
    row('In use', 'IT', 'Copilot', 0.1),
    row('Idea', 'IT', 'ChatGPT', 100),
  ])
  assert.equal(stats.totalHours, 6.6)
  assert.equal(stats.averageHours, 2.2)
  assert.deepEqual(stats.perStatus, [['Idea', 1], ['Testing', 0], ['In use', 3], ['Rejected', 0]])
  assert.deepEqual(stats.hoursByDepartment, [['Sales', 4], ['IT', 2.6]])
  assert.deepEqual(stats.topTools, [['Claude', 2], ['ChatGPT', 1], ['Copilot', 1]])
})

test('handles an empty list', () => {
  const stats = dashboardStats([])
  assert.equal(stats.totalHours, 0)
  assert.equal(stats.averageHours, 0)
  assert.deepEqual(stats.hoursByDepartment, [])
  assert.deepEqual(stats.topTools, [])
})
