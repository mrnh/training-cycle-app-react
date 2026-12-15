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

const text = (row) => row.cells.map((c) => c.text)

describe('weekTable', () => {
  it('has a column per session of the week and a row per planned exercise, main lifts first', () => {
    const { state, cycle } = fresh()
    const table = weekTable(state, cycle, 1)
    expect(table.days.map((p) => p.key)).toEqual(['w1s1', 'w1s2', 'w1s3'])
    const names = table.rows.map((r) => r.name)
    expect(names.slice(0, 2)).toEqual(expect.arrayContaining(['Squat', 'Deadlift']))
    expect(names.indexOf('Dips')).toBeGreaterThan(names.indexOf('Squat'))
    const row = (name) => table.rows.find((r) => r.name === name)
    expect(text(row('Squat'))[0]).toBe('6×3') // no weights
    expect(text(row('Deadlift'))[0]).toBe('6×2')
    expect(text(row('Dips'))).toEqual(['3×10', '2×12', ''])
    expect(text(row('Pullups'))).toEqual(['', '4×6', ''])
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

  it('shows a move out of a day with where it went, and into a day with where it came from', () => {
    const { state, cycle } = fresh()
    cycle.moves = [{ id: 'dips', from: 'w1s1', to: 'w1s3' }]
    const dips = weekTable(state, cycle, 1).rows.find((r) => r.name === 'Dips')
    expect(dips.cells[0]).toMatchObject({ text: '3×10', out: { to: '1.3', done: false } })
    expect(dips.cells[1]).toMatchObject({ text: '2×12' })
    expect(dips.cells[2]).toMatchObject({ text: '3×10', in: { from: '1.1' } }) // the prescription of the session it belongs to
  })

  it('shows a move across weeks in both weeks, and a done move as done', () => {
    const { state, cycle } = fresh()
    cycle.moves = [{ id: 'dips', from: 'w1s1', to: 'w2s1' }]
    const week1 = weekTable(state, cycle, 1).rows.find((r) => r.name === 'Dips')
    expect(week1.cells[0].out).toEqual({ to: '2.1', done: false })
    const week2 = weekTable(state, cycle, 2).rows.find((r) => r.name === 'Dips')
    expect(week2.cells[0]).toMatchObject({ text: '3×10', in: { from: '1.1' } })
    cycle.finished.w2s1 = { entries: [{ kind: 'secondary', exerciseId: 'dips', movedFrom: 'w1s1', sets: [{ w: 0, r: 10, done: true }] }] }
    expect(weekTable(state, cycle, 1).rows.find((r) => r.name === 'Dips').cells[0].out.done).toBe(true)
  })
})
