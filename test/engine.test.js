import { describe, expect, it } from 'vitest'
import { fmt, roundToStep, setRounding, setRoundingMode, setUnit } from '../src/format'
import { cycleEnd, cycleStarted, goalWeight, mainPrescription, nextCycleNumbers, plannedSets, retestResults, sessionPlan, suggestedIncrease, targetWeight, usesTrainingMax, programOf } from '../src/plan'
import { untickedSets } from '../src/session'
import { WENDLER_531 } from '../src/programs'
import { newCycle } from '../src/newData'

const rm = (over = {}) => newCycle('2026-11-16', { squat: 200, bench: 140, deadlift: 240 }, undefined, undefined, undefined, over)
const w531 = (options, oneRM = { 'overhead-press': 60, deadlift: 180, bench: 100, squat: 140 }) =>
  newCycle('2026-11-16', oneRM, WENDLER_531.defaultLifts, 'wendler-531', options)

describe('rounding of planned weights', () => {
  it('rounds up to whole units by default', () => {
    expect(roundToStep(85.1)).toBe(86)
    expect(roundToStep(85)).toBe(85)
  })
  it('ignores float noise instead of rounding up a whole step', () => {
    expect(roundToStep(0.1 * 3 * 100)).toBe(30)
    expect(roundToStep(80 * 1.05)).toBe(84)
  })
  it('rounds regularly to the nearest step when asked', () => {
    setRoundingMode('regular')
    expect(roundToStep(85.4)).toBe(85)
    expect(roundToStep(85.6)).toBe(86)
    setRounding(2.5)
    expect(roundToStep(86)).toBe(85)
    expect(roundToStep(87)).toBe(87.5)
  })
  it('rounds up to 2.5 steps and to tenths', () => {
    setRounding(2.5)
    expect(roundToStep(85.1)).toBe(87.5)
    setRounding(0.1)
    expect(roundToStep(85.14)).toBe(85.2)
  })
  it('shows a dash for no value and tenths otherwise', () => {
    expect(fmt(null)).toBe('–')
    expect(fmt('')).toBe('–')
    expect(fmt(128.25)).toBe('128.3')
    expect(fmt(54)).toBe('54')
  })
})

describe('planned weights in the Russian Masters Program', () => {
  it('week 1 session 1: squat 6×3 @ 80% of its 1RM, bench 6×2 @ 80%', () => {
    const c = rm()
    const [squat, other] = sessionPlan(c, 1, 1).primaries
    expect(plannedSets(c, squat)).toEqual(Array(6).fill({ w: 160, r: 3 }))
    expect(mainPrescription(c, squat)).toEqual({ sets: 6, reps: 3, weight: 160 })
    expect(targetWeight(c, other)).toBe(240 * 0.8) // slot 2 = deadlift
  })
  it('the re-test single is 105% of the 1RM, and is the goal', () => {
    const c = rm()
    const p = sessionPlan(c, 9, 1).primaries.find((x) => x.retest)
    expect(targetWeight(c, p)).toBe(210)
    expect(goalWeight(c, 'squat')).toBe(210)
    expect(goalWeight(c, 'deadlift')).toBe(252)
  })
  it('rounds the planned weight the way the settings say', () => {
    const c = newCycle('2026-11-16', { squat: 143, bench: 100, deadlift: 100 })
    const p = sessionPlan(c, 1, 1).primaries[0]
    expect(targetWeight(c, p)).toBe(115) // 114.4 up
    setRoundingMode('regular')
    expect(targetWeight(c, p)).toBe(114)
  })
  it('an empty slot has no lift: the cycle just has no id there', () => {
    const c = newCycle('2026-11-16', { squat: 200 }, ['squat', null, null])
    expect(c.primaries).toEqual(['squat', null, null])
  })
})

describe('planned sets in 5/3/1', () => {
  it('week 1 uses 65/75/85% of the training max (90% of the 1RM), rounded up', () => {
    const c = w531({ days: 4, trainingMax: true })
    const p = sessionPlan(c, 1, 1).primaries[0] // overhead press, 60 kg
    // training max 54: 35.1 / 40.5 / 45.9
    expect(plannedSets(c, p)).toEqual([{ w: 36, r: 5 }, { w: 41, r: 5 }, { w: 46, r: 5, plus: true }])
    expect(mainPrescription(c, p)).toMatchObject({ sets: 3, reps: 5, weight: 46, perSet: [{ w: 36 }, { w: 41 }, { w: 46 }] })
  })
  it('the 1RM option uses the full number', () => {
    const c = w531({ days: 4, trainingMax: false })
    const p = sessionPlan(c, 1, 1).primaries[0]
    expect(plannedSets(c, p).map((s) => s.w)).toEqual([39, 45, 51])
  })
  it('has no goal, because there is no re-test', () => {
    expect(goalWeight(w531({}), 'squat')).toBeNull()
  })
  it('knows the program works from a training max', () => {
    expect(usesTrainingMax(programOf(w531({})))).toBe(true)
    expect(usesTrainingMax(programOf(rm()))).toBe(false)
  })
})

describe('what the next cycle suggests', () => {
  it('5/3/1 adds the usual increase, a little more with the 90% option, doubled in lbs', () => {
    const c = w531({ trainingMax: true }, { 'overhead-press': 60, deadlift: 180, bench: 100, squat: 140 })
    expect(suggestedIncrease(c, 'overhead-press')).toBe(2.8) // 2.5 / 0.9
    expect(suggestedIncrease(c, 'squat')).toBe(5.6) // 5 / 0.9
    setUnit('lbs')
    expect(suggestedIncrease(c, 'squat')).toBe(11.1)
    expect(suggestedIncrease(w531({ trainingMax: false }), 'squat')).toBe(10)
  })
  it('5/3/1 numbers for the next cycle are the old ones plus the increase', () => {
    const n = nextCycleNumbers(w531({ trainingMax: false }))
    expect(n.squat).toEqual({ value: 145, increase: 5 })
    expect(n.deadlift).toEqual({ value: 185, increase: 5 })
    expect(n['overhead-press']).toEqual({ value: 62.5, increase: 2.5 })
  })
  it('programs with a re-test keep the number until the single is ticked', () => {
    const n = nextCycleNumbers(rm())
    expect(n.squat).toEqual({ value: 200, result: false })
  })
  it('a ticked re-test becomes the new number', () => {
    const c = rm()
    const rec = (id, w, done = true) => ({ entries: [{ kind: 'main', exerciseId: id, retest: true, sets: [{ w, r: 1, done }] }] })
    c.finished.w9s1 = rec('squat', 210) // slot 0: squat
    c.finished.w9s2 = rec('bench', 147, false)
    expect(retestResults(c)).toEqual({ squat: 210, bench: null, deadlift: null })
    const n = nextCycleNumbers(c)
    expect(n.squat).toEqual({ value: 210, result: true })
    expect(n.bench).toEqual({ value: 140, result: false })
  })
  it('a stored re-test result wins over the sets', () => {
    const c = rm()
    c.finished.w9s1 = { entries: [{ kind: 'main', exerciseId: 'squat', retest: true, result: 207.5, sets: [{ w: 210, r: 1, done: true }] }] }
    expect(retestResults(c).squat).toBe(207.5)
  })
})

describe('cycle dates and state', () => {
  it('ends the day before the week after the last week', () => {
    expect(cycleEnd(rm())).toBe('2027-01-17') // 9 weeks from Mon 16 Nov 2026
    expect(cycleEnd(w531({ days: 4 }))).toBe('2026-12-13')
    expect(cycleEnd(w531({ days: 3 }))).toBe('2026-12-27')
  })
  it('has started once a session is open or finished', () => {
    const c = rm()
    expect(cycleStarted(c)).toBe(false)
    c.active = { key: 'w1s1', startedAt: '2026-11-16T10:00:00Z' }
    expect(cycleStarted(c)).toBe(true)
    c.active = null
    c.finished.w1s1 = { entries: [] }
    expect(cycleStarted(c)).toBe(true)
  })
  it('lists unticked main-lift sets of a session', () => {
    const c = rm()
    const plan = sessionPlan(c, 1, 1)
    expect(untickedSets(c, plan).map((x) => [x.id, x.missing, x.total])).toEqual([['squat', 6, 6], ['deadlift', 6, 6]])
    c.logs['w1s1:squat:0'] = { w: 160, r: 3, done: true }
    expect(untickedSets(c, plan)[0]).toMatchObject({ id: 'squat', missing: 5, total: 6 })
  })
})
