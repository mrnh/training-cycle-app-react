import { describe, expect, it } from 'vitest'
import { initialState } from '../src/newData'
import { exerciseHistory, finishedWorkouts, heaviestWeight } from '../src/history'
import { cycleStarted, isUnplannedKey, nextUnplannedKey, sessionName, unplannedPlan } from '../src/plan'
import { activeSession, finishSession, startSession } from '../src/session'

const fresh = () => {
  const state = initialState('2026-12-01', { squat: 100, bench: 80, deadlift: 120 })
  return { state, cycle: state.cycles[0] }
}
/** An extra session with one added exercise and two ticked sets, finished. */
function doExtra(state, cycle, id, w) {
  const plan = unplannedPlan(nextUnplannedKey(cycle))
  startSession(state, cycle, plan, new Date('2026-12-05T10:00:00Z'))
  cycle.extras = { ...cycle.extras, [plan.key]: [{ id, sets: 2, reps: 5, weight: w, rest: 120 }] }
  cycle.logs[`${plan.key}:+${id}:0`] = { w, r: 5, done: true }
  cycle.logs[`${plan.key}:+${id}:1`] = { w, r: 5, done: true }
  finishSession(state, cycle, plan, '2026-12-05')
  return plan
}

describe('extra sessions', () => {
  it('have their own keys, counted up', () => {
    const { state, cycle } = fresh()
    expect(isUnplannedKey('u1')).toBe(true)
    expect(isUnplannedKey('w1s1')).toBe(false)
    expect(nextUnplannedKey(cycle)).toBe('u1')
    doExtra(state, cycle, 'squat', 100)
    expect(nextUnplannedKey(cycle)).toBe('u2')
  })

  it('open and finish like any session, without touching the plan', () => {
    const { state, cycle } = fresh()
    const plan = unplannedPlan('u1')
    startSession(state, cycle, plan)
    expect(activeSession(cycle).key).toBe('u1')
    expect(cycleStarted(cycle)).toBe(false) // the cycle has not started: its start date stays open
    finishSession(state, cycle, plan, '2026-12-05')
    expect(cycle.active).toBe(null)
    expect(cycle.finished.u1.entries).toEqual([])
    expect(cycleStarted(cycle)).toBe(false)
    expect(sessionName(plan)).toBe('Extra session')
  })

  it('count for the history, the chart rows and personal bests of an exercise', () => {
    const { state, cycle } = fresh()
    doExtra(state, cycle, 'squat', 140)
    const rows = exerciseHistory(state, 'squat')
    expect(rows).toHaveLength(1)
    expect(rows[0]).toMatchObject({ planKey: 'u1', unplanned: true })
    expect(heaviestWeight(state, 'squat')).toBe(140)
  })

  it('are listed as workouts, newest first', () => {
    const { state, cycle } = fresh()
    doExtra(state, cycle, 'squat', 100)
    doExtra(state, cycle, 'bench', 60)
    expect(finishedWorkouts(state).map((w) => w.plan.key)).toEqual(['u2', 'u1'])
  })
})
