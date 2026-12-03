import { describe, expect, it } from 'vitest'
import { setUnit } from '../src/format'
import { goalWeight, nextCycleNumbers, plannedSets, programFacts, programOf, sessionsPerWeekText, suggestedIncrease } from '../src/plan'
import { SMOLOV_JR, allVariants } from '../src/programs'
import { newCycle } from '../src/newData'

const cycle = (options) => newCycle('2026-11-16', { bench: 100 }, SMOLOV_JR.defaultLifts, 'smolov-jr', options)
const sets = (c, week, session) => plannedSets(c, programOf(c).weeks[week - 1][session - 1].primaries[0])

describe('Smolov Jr', () => {
  it('is 3 weeks of 4 sessions for one lift, plus a one-session test week', () => {
    expect(SMOLOV_JR.defaultLifts).toEqual(['bench'])
    expect(SMOLOV_JR.variant({ test: false }).weekCount).toBe(3)
    expect(SMOLOV_JR.variant({ test: false }).sessions).toHaveLength(12)
    const withTest = SMOLOV_JR.variant({ test: true })
    expect(withTest.weekCount).toBe(4)
    expect(withTest.weeks[3]).toHaveLength(1)
    expect(withTest.groups).toEqual(['A'])
    expect(allVariants(SMOLOV_JR)).toHaveLength(4)
  })

  it('repeats 6×6 @ 70, 7×5 @ 75, 8×4 @ 80, 10×3 @ 85 each week', () => {
    for (const week of [1, 2, 3]) {
      const w = SMOLOV_JR.weeks[week - 1]
      expect(w.map((s) => [s.primaries[0].sets, s.primaries[0].reps, s.primaries[0].pct])).toEqual([[6, 6, 70], [7, 5, 75], [8, 4, 80], [10, 3, 85]])
    }
  })

  it('adds a fixed weight in weeks 2 and 3 on top of the percentage', () => {
    const small = cycle({ increase: 'small', test: true })
    expect(sets(small, 1, 1)[0]).toEqual({ w: 70, r: 6 })
    expect(sets(small, 2, 1)[0].w).toBe(73) // 72.5, rounded up to whole units
    expect(sets(small, 3, 4)[0].w).toBe(90)
    const standard = cycle({ increase: 'standard', test: true })
    expect(sets(standard, 2, 1)[0].w).toBe(75)
    expect(sets(standard, 3, 4)[0].w).toBe(95)
    expect(sets(standard, 3, 4)).toHaveLength(10)
  })

  it('doubles the added weight in lbs', () => {
    setUnit('lbs')
    expect(sets(cycle({ increase: 'standard', test: true }), 2, 1)[0].w).toBe(80)
  })

  it('re-tests with a single at 100% only with the test week', () => {
    const c = cycle({ test: true })
    expect(goalWeight(c, 'bench')).toBe(100)
    expect(suggestedIncrease(c, 'bench')).toBeNull()
    expect(nextCycleNumbers(c).bench).toMatchObject({ value: 100, result: false })
    const without = cycle({ test: false })
    expect(goalWeight(without, 'bench')).toBeNull()
    expect(suggestedIncrease(without, 'bench')).toBe(5)
    expect(nextCycleNumbers(without).bench).toEqual({ value: 105, increase: 5 })
  })

  it('shows its size over the test option and ignores the short last week', () => {
    expect(programFacts(SMOLOV_JR)).toEqual(['12 to 13 sessions (3 to 4 weeks)', '1 main lift'])
    expect(sessionsPerWeekText(SMOLOV_JR.variant({ test: true }))).toEqual({ text: '4', count: 4 })
  })
})
