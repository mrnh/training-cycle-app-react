import { describe, expect, it } from 'vitest'
import { initialState } from '../src/newData'
import { sessionsOf } from '../src/plan'
import { setsText, weekTable } from '../src/weekTable'

const fresh = () => {
  const state = initialState('2026-12-01', { squat: 100, bench: 80, deadlift: 120 })
  const cycle = state.cycles[0]
  const [s1, s2] = sessionsOf(cycle)
  state.groups[cycle.program][s1.group] = [{ id: 'dips', sets: 3, reps: 10, weight: 0, rest: 90 }]
  state.groups[cycle.program][s2.group] = [{ id: 'pullups', sets: 4, reps: 6, weight: 0, rest: 90 }, { id: 'dips', sets: 2, reps: 12, weight: 0, rest: 90 }]
  return { state, cycle }
}

describe('weekTable', () => {
  it('has a column per session of the week and a row per planned exercise, main lifts first', () => {
    const { state, cycle } = fresh()
    const table = weekTable(state, cycle, 1)
    expect(table.days.map((p) => p.key)).toEqual(['w1s1', 'w1s2', 'w1s3'])
    const names = table.rows.map((r) => r.name)
    expect(names.slice(0, 2)).toEqual(expect.arrayContaining(['Squat', 'Deadlift']))
    expect(names.indexOf('Dips')).toBeGreaterThan(names.indexOf('Squat'))
    const row = (name) => table.rows.find((r) => r.name === name)
    expect(row('Squat').cells[0]).toBe('6×3') // no weights
    expect(row('Deadlift').cells[0]).toBe('6×2')
    expect(row('Dips').cells).toEqual(['3×10', '2×12', ''])
    expect(row('Pullups').cells).toEqual(['', '4×6', ''])
  })

  it('has no row for an exercise nothing plans that week', () => {
    const { state, cycle } = fresh()
    const names = weekTable(state, cycle, 1).rows.map((r) => r.name)
    expect(names).not.toContain('Seal Rows')
  })

  it('writes sets without weights, listing the reps when they differ', () => {
    expect(setsText({ sets: 6, reps: 3 })).toBe('6×3')
    expect(setsText({ sets: 3, perSet: [{ w: 82, r: 5 }, { w: 95, r: 5 }, { w: 107, r: 5, plus: true }] })).toBe('5 / 5 / 5+')
  })
})
