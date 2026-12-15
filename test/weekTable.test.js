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

  it('moves an exercise within the week: nothing where it was planned, the sets where it goes, with how far the arrow reaches', () => {
    const { state, cycle } = fresh()
    cycle.moves = [{ id: 'dips', from: 'w1s1', to: 'w1s3' }]
    const dips = weekTable(state, cycle, 1).rows.find((r) => r.name === 'Dips')
    expect(dips.cells[0]).toEqual({ text: '', arrow: { kind: 'gone' }, status: null })
    expect(dips.cells[1]).toEqual({ text: '2×12', arrow: null, status: null })
    expect(dips.cells[2]).toEqual({ text: '3×10', arrow: { kind: 'from', from: '1.1', span: 2, status: null }, status: null }) // the prescription of the session it belongs to
    cycle.moves = [{ id: 'dips', from: 'w1s1', to: 'w1s2' }]
    expect(weekTable(state, cycle, 1).rows.find((r) => r.name === 'Dips').cells[1].arrow).toMatchObject({ kind: 'from', span: 1 })
  })

  it('keeps a main lift in a day when an accessory of the same exercise moves out of it', () => {
    const { state, cycle } = fresh()
    state.groups[cycle.program][sessionsOf(cycle)[0].group].push({ id: 'squat', sets: 2, reps: 8, weight: 0, rest: 60 })
    cycle.moves = [{ id: 'squat', from: 'w1s1', to: 'w1s2' }]
    const squat = weekTable(state, cycle, 1).rows.find((r) => r.name === 'Squat')
    expect(squat.cells[0]).toEqual({ text: '6×3', arrow: { kind: 'gone' }, status: null })
  })

  it('shows a move to the next week in both weeks, faded and with an arrow out, and an arrow in', () => {
    const { state, cycle } = fresh()
    cycle.moves = [{ id: 'dips', from: 'w1s1', to: 'w2s1' }]
    const week1 = weekTable(state, cycle, 1).rows.find((r) => r.name === 'Dips')
    expect(week1.cells[0]).toEqual({ text: '3×10', arrow: { kind: 'out', to: '2.1', status: null }, status: null })
    const week2 = weekTable(state, cycle, 2).rows.find((r) => r.name === 'Dips')
    expect(week2.cells[0]).toMatchObject({ text: '3×10', arrow: { kind: 'in', from: '1.1', status: null } })
    cycle.finished.w2s1 = { entries: [{ kind: 'secondary', exerciseId: 'dips', movedFrom: 'w1s1', sets: [{ w: 0, r: 10, done: true }] }] }
    expect(weekTable(state, cycle, 1).rows.find((r) => r.name === 'Dips').cells[0].arrow.status).toBe('done')
  })

  it('marks an entry done when its session is finished with all sets ticked, partial when only some are', () => {
    const { state, cycle } = fresh()
    const sets = (n, done) => Array.from({ length: n }, (_, i) => ({ w: 0, r: 5, done: i < done }))
    cycle.finished.w1s1 = {
      entries: [
        { kind: 'main', exerciseId: 'squat', prescription: { sets: 6, reps: 3, weight: 80 }, sets: sets(6, 6) },
        { kind: 'main', exerciseId: 'deadlift', prescription: { sets: 6, reps: 2, weight: 96 }, sets: sets(6, 3) },
        { kind: 'secondary', exerciseId: 'dips', prescription: { sets: 3, reps: 10, weight: 0 }, sets: sets(3, 3) },
      ],
    }
    const table = weekTable(state, cycle, 1)
    const done = (name) => table.rows.find((r) => r.name === name).cells.map((c) => c.status)
    expect(done('Squat')).toEqual(['done', null, null])
    expect(done('Deadlift')).toEqual(['partial', null, null]) // some sets ticked, not all
    expect(done('Dips')).toEqual(['done', null, null])
    expect(done('Pullups')).toEqual([null, null, null])
  })

  it('marks a moved exercise done where it was done, not where it was planned', () => {
    const { state, cycle } = fresh()
    cycle.moves = [{ id: 'dips', from: 'w1s1', to: 'w1s2' }]
    cycle.finished.w1s2 = { entries: [{ kind: 'secondary', exerciseId: 'dips', movedFrom: 'w1s1', prescription: { sets: 3, reps: 10, weight: 0 }, sets: [{ done: true }, { done: true }, { done: true }] }] }
    const dips = weekTable(state, cycle, 1).rows.find((r) => r.name === 'Dips')
    expect(dips.cells.map((c) => c.status)).toEqual([null, 'done', null])
  })

  it('gives the arrow of a moved exercise the state of the exercise where it went: nothing, partly done, done', () => {
    const { state, cycle } = fresh()
    cycle.moves = [{ id: 'dips', from: 'w1s1', to: 'w1s2' }]
    const entry = (ticked) => ({ kind: 'secondary', exerciseId: 'dips', movedFrom: 'w1s1', prescription: { sets: 3, reps: 10, weight: 0 }, sets: [0, 1, 2].map((i) => ({ done: i < ticked })) })
    const arrow = () => weekTable(state, cycle, 1).rows.find((r) => r.name === 'Dips').cells[1].arrow
    expect(arrow().status).toBe(null) // not started
    cycle.finished.w1s2 = { entries: [entry(0)] }
    expect(arrow().status).toBe(null)
    cycle.finished.w1s2 = { entries: [entry(1)] }
    expect(arrow().status).toBe('partial')
    cycle.finished.w1s2 = { entries: [entry(3)] }
    expect(arrow().status).toBe('done')
  })

  it('tells the main lifts from the accessory work, main lifts first', () => {
    const { state, cycle } = fresh()
    const kinds = weekTable(state, cycle, 1).rows.map((r) => r.kind)
    expect(kinds).toEqual([...kinds].sort((a, b) => (a === 'main' ? -1 : 1) - (b === 'main' ? -1 : 1)))
    expect(kinds).toContain('main')
    expect(kinds).toContain('accessory')
    expect(weekTable(state, cycle, 1).rows.find((r) => r.name === 'Dips').kind).toBe('accessory')
  })

  it('keeps the day an arrow passes over free of a dash', () => {
    const { state, cycle } = fresh()
    const [s1] = sessionsOf(cycle)
    state.groups[cycle.program][s1.group].push({ id: 'v-ups', sets: 3, reps: 10, weight: 0, rest: 60 })
    cycle.moves = [{ id: 'v-ups', from: 'w1s1', to: 'w1s3' }]
    const row = weekTable(state, cycle, 1).rows.find((r) => r.name === 'V-Ups')
    expect(row.cells[1]).toEqual({ text: '', arrow: { kind: 'pass' }, status: null })
    expect(row.cells[2].arrow).toMatchObject({ kind: 'from', span: 2 })
  })
})
