import { describe, expect, it } from 'vitest'
import { PROGRAMS, RUSSIAN_MASTERS, RUSSIAN_SQUAT_1, WENDLER_531, allVariants, groupSession } from '../src/programs'
import { programFacts, sessionsPerWeekText } from '../src/program'

const retests = (program) => program.sessions.flatMap((s) => s.primaries.filter((p) => p.retest).map((p) => [s.key, p.slot]))

describe('every program variant', () => {
  for (const program of PROGRAMS) {
    for (const variant of allVariants(program)) {
      const name = `${program.id} ${JSON.stringify(variant.chosen)}`
      it(`${name}: sessions are numbered and keyed consistently`, () => {
        expect(variant.sessions.length).toBeGreaterThan(0)
        expect(new Set(variant.sessions.map((s) => s.key)).size).toBe(variant.sessions.length)
        variant.weeks.forEach((week, w) =>
          week.forEach((s, i) => {
            expect(s).toMatchObject({ week: w + 1, session: i + 1, key: `w${w + 1}s${i + 1}` })
          }),
        )
        expect(variant.weekCount).toBe(variant.weeks.length)
      })
      it(`${name}: only uses main-lift slots the program has`, () => {
        for (const s of variant.sessions) for (const p of s.primaries) expect(p.slot).toBeLessThan(variant.defaultLifts.length)
      })
      it(`${name}: percentages are sane`, () => {
        for (const s of variant.sessions) {
          for (const p of s.primaries) {
            for (const set of p.setPlan ?? [p]) {
              expect(set.pct).toBeGreaterThan(0)
              expect(set.pct).toBeLessThanOrEqual(105)
            }
          }
        }
      })
    }
  }
})

describe('Russian Masters Program', () => {
  it('is 9 weeks of 3 sessions with 3 lifts', () => {
    expect(RUSSIAN_MASTERS.weekCount).toBe(9)
    expect(RUSSIAN_MASTERS.sessions).toHaveLength(27)
    expect(RUSSIAN_MASTERS.defaultLifts).toEqual(['squat', 'bench', 'deadlift'])
    expect(RUSSIAN_MASTERS.groups).toEqual(['A', 'B', 'C'])
  })
  it('re-tests every lift once, in week 9, with a single at 105%', () => {
    expect(retests(RUSSIAN_MASTERS).map(([key]) => key)).toEqual(['w9s1', 'w9s2', 'w9s3'])
    expect(retests(RUSSIAN_MASTERS).map(([, slot]) => slot).sort()).toEqual([0, 1, 2])
    const last = RUSSIAN_MASTERS.weeks.at(-1)[0].primaries.find((p) => p.retest)
    expect(last).toMatchObject({ sets: 1, reps: 1, pct: 105 })
  })
  it('trains each lift as the steady 6×2 @ 80% besides its progression', () => {
    const w1 = RUSSIAN_MASTERS.weeks[0]
    expect(w1[0].primaries).toHaveLength(2)
    expect(w1[0].primaries[1]).toMatchObject({ sets: 6, reps: 2, pct: 80 })
  })
})

describe('Russian Squat Program', () => {
  it('has 18 sessions, in 9 weeks on 2 days or 6 on 3', () => {
    expect(RUSSIAN_SQUAT_1.variant({ days: 2 }).weekCount).toBe(9)
    expect(RUSSIAN_SQUAT_1.variant({ days: 3 }).weekCount).toBe(6)
    expect(RUSSIAN_SQUAT_1.variant({ days: 2 }).sessions).toHaveLength(18)
    expect(RUSSIAN_SQUAT_1.variant({ days: 3 }).sessions).toHaveLength(18)
  })
  it('re-tests only in the very last session', () => {
    for (const days of [2, 3]) {
      const v = RUSSIAN_SQUAT_1.variant({ days })
      expect(retests(v)).toEqual([[v.sessions.at(-1).key, 0]])
    }
  })
  it('defaults to 2 days and alternates the groups A and B', () => {
    expect(RUSSIAN_SQUAT_1.chosen).toEqual({ days: 2 })
    expect(RUSSIAN_SQUAT_1.sessions.map((s) => s.group).slice(0, 4)).toEqual(['A', 'B', 'A', 'B'])
  })
})

describe('5/3/1', () => {
  it('has 16 sessions, over 4 weeks on 4 days or 6 weeks on 3', () => {
    expect(WENDLER_531.variant({ days: 4 }).weekCount).toBe(4)
    const three = WENDLER_531.variant({ days: 3 })
    expect(three.sessions).toHaveLength(16)
    expect(three.weeks.map((w) => w.length)).toEqual([3, 3, 3, 3, 3, 1])
  })
  it('has the four weekly schemes, with a plus set in the working weeks only', () => {
    const v = WENDLER_531.variant({ days: 4, trainingMax: false })
    const sets = (week) => v.weeks[week][0].primaries[0].setPlan
    expect(sets(0).map((s) => [s.reps, s.pct])).toEqual([[5, 65], [5, 75], [5, 85]])
    expect(sets(1).map((s) => [s.reps, s.pct])).toEqual([[3, 70], [3, 80], [3, 90]])
    expect(sets(2).map((s) => [s.reps, s.pct])).toEqual([[5, 75], [3, 85], [1, 95]])
    expect(sets(3).map((s) => [s.reps, s.pct])).toEqual([[5, 40], [5, 50], [5, 60]])
    expect([0, 1, 2, 3].map((w) => sets(w).at(-1).plus ?? false)).toEqual([true, true, true, false])
  })
  it('bakes 90% into the percentages by default (the training max), 100% for the 1RM option', () => {
    const top = (v) => v.weeks[0][0].primaries[0].setPlan.at(-1).pct
    expect(top(WENDLER_531.variant({ trainingMax: true }))).toBe(76.5)
    expect(top(WENDLER_531.variant({ trainingMax: false }))).toBe(85)
    expect(WENDLER_531.chosen).toEqual({ days: 4, trainingMax: true })
    expect(WENDLER_531.maxFactor).toBe(0.9)
    expect(WENDLER_531.variant({ trainingMax: false }).maxFactor).toBe(1)
  })
  it('trains each lift in its own session with its own group, and has no re-test', () => {
    const w1 = WENDLER_531.weeks[0]
    expect(w1.map((s) => s.group)).toEqual(['A', 'B', 'C', 'D'])
    expect(w1.map((s) => s.primaries[0].slot)).toEqual([0, 1, 2, 3])
    expect(retests(WENDLER_531)).toEqual([])
  })
})

describe('program helpers', () => {
  it('allVariants gives every combination of options, and the program itself without options', () => {
    expect(allVariants(RUSSIAN_MASTERS)).toHaveLength(1)
    expect(allVariants(RUSSIAN_SQUAT_1)).toHaveLength(2)
    expect(allVariants(WENDLER_531)).toHaveLength(4)
  })
  it('variants are cached', () => {
    expect(WENDLER_531.variant({ days: 3 })).toBe(WENDLER_531.variant({ days: 3 }))
    expect(WENDLER_531.variant({})).toBe(WENDLER_531)
  })
  it('groupSession is the first-week session that introduces a group', () => {
    expect(groupSession(RUSSIAN_MASTERS, 'B')).toBe(2)
    expect(groupSession(WENDLER_531.variant({ days: 3 }), 'D')).toBeNull() // first week has only 3 sessions
  })
  it('describes the sessions per week, ignoring a shorter last week', () => {
    expect(sessionsPerWeekText(RUSSIAN_MASTERS)).toEqual({ text: '3', count: 3 })
    expect(sessionsPerWeekText(WENDLER_531.variant({ days: 3 }))).toEqual({ text: '3', count: 3 })
  })
  it('summarises a program over all its options', () => {
    expect(programFacts(RUSSIAN_MASTERS)).toEqual(['27 sessions (9 weeks)', '3 main lifts'])
    expect(programFacts(RUSSIAN_SQUAT_1)).toEqual(['18 sessions (6 to 9 weeks)', '1 main lift'])
    expect(programFacts(WENDLER_531)).toEqual(['16 sessions (4 to 6 weeks)', '4 main lifts'])
  })
})
