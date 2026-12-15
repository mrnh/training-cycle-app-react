import { describe, expect, it } from 'vitest'
import { sessionEntry } from '../src/exercises'
import { movedIn, movedOut } from '../src/moves'
import { initialState } from '../src/newData'
import { sessionsOf } from '../src/plan'
import { draftSecondaries } from '../src/session'

/** A fresh cycle with "dips" in group A (session 1.1) and "pullups" in group B (1.2). */
function fresh() {
  const state = initialState('2026-12-01', { squat: 100, bench: 80, deadlift: 120 })
  const cycle = state.cycles[0]
  const [s1, s2, s3, s4] = sessionsOf(cycle)
  state.groups[cycle.program][s1.group] = [{ id: 'dips', sets: 3, reps: 10, weight: 40, rest: 90 }]
  state.groups[cycle.program][s2.group] = [{ id: 'pullups', sets: 4, reps: 6, weight: 0, rest: 90 }]
  return { state, cycle, s1, s2, s3, s4 }
}

describe('moves: the exercise list of a session', () => {
  it('leaves a moved-out exercise out and puts it into the target after the group', () => {
    const { state, cycle, s1, s2 } = fresh()
    expect(draftSecondaries(state, cycle, s1)).toEqual(['dips'])
    cycle.moves = [{ id: 'dips', from: s1.key, to: s2.key }]
    expect(draftSecondaries(state, cycle, s1)).toEqual([])
    expect(draftSecondaries(state, cycle, s2)).toEqual(['pullups', 'dips'])
    expect(movedOut(cycle, s1)).toEqual(cycle.moves)
    expect(movedIn(cycle, s2)).toEqual(cycle.moves)
    expect(movedIn(cycle, s1)).toEqual([])
  })

  it('prescribes a moved-in exercise as its original session does', () => {
    const { state, cycle, s1, s2 } = fresh()
    cycle.moves = [{ id: 'dips', from: s1.key, to: s2.key }]
    expect(sessionEntry(state, cycle, s2, 'dips')).toMatchObject({ sets: 3, reps: 10, weight: 40 })
  })

  it('reads a cycle without moves as having none', () => {
    const { state, cycle, s1, s2 } = fresh()
    delete cycle.moves
    expect(draftSecondaries(state, cycle, s1)).toEqual(['dips'])
    expect(draftSecondaries(state, cycle, s2)).toEqual(['pullups'])
    expect(movedOut(cycle, s1)).toEqual([])
    expect(sessionEntry(state, cycle, s2, 'dips')).toBe(null)
  })
})
