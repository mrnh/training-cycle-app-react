import { describe, expect, it } from 'vitest'
import { initialState } from '../src/newData'
import { currentWeek, programOf } from '../src/plan'
import { finishSession, startSession } from '../src/session'

describe('currentWeek', () => {
  it('is the week of the next unstarted session, the last week once all is done', () => {
    const state = initialState('2026-12-01', { squat: 100, bench: 80, deadlift: 120 })
    const cycle = state.cycles[0]
    const weeks = programOf(cycle).weeks
    expect(currentWeek(cycle)).toBe(1)
    for (const plan of weeks[0]) {
      startSession(state, cycle, plan, new Date('2026-12-02T10:00:00Z'))
      finishSession(state, cycle, plan, '2026-12-02')
    }
    expect(currentWeek(cycle)).toBe(2)
    for (const plan of weeks.flat()) {
      if (cycle.finished[plan.key]) continue
      startSession(state, cycle, plan, new Date('2026-12-03T10:00:00Z'))
      finishSession(state, cycle, plan, '2026-12-03')
    }
    expect(currentWeek(cycle)).toBe(weeks.length)
  })
})
