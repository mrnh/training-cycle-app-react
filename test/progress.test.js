import { describe, expect, it } from 'vitest'
import { hms } from '../src/format'
import { bestByReps, groupSets, progressSeries, setText, setsSummary } from '../src/history'

const row = (cycle, order, date, sets, kind = 'main') => ({ cycle, order, date, kind, sets: sets.map(([w, r]) => ({ w, r, done: true })) })
const rows = [
  row(0, 0, '2026-09-14', [[35, 5], [41, 5], [46, 8]]),
  row(0, 4, '2026-10-05', [[80, 2], [80, 2]]),
  row(0, 8, '2026-10-26', [[42, 5], [48, 3], [54, 3]]),
]

describe('progressSeries', () => {
  it('takes the heaviest weight of each session', () => {
    expect(progressSeries(rows, 'weight').map((p) => p.value)).toEqual([46, 80, 54])
  })
  it('takes the most reps in one set', () => {
    expect(progressSeries(rows, 'reps').map((p) => p.value)).toEqual([8, 2, 5])
  })
  it('takes the most volume (weight × reps) of one set', () => {
    expect(progressSeries(rows, 'volume').map((p) => p.value)).toEqual([368, 160, 210])
  })
  it('carries the date and the sets of the session', () => {
    const [first] = progressSeries(rows, 'weight')
    expect(first.date).toBe('2026-09-14')
    expect(setsSummary(first.sets)).toBe('5 @ 35 kg, 5 @ 41 kg, 8 @ 46 kg')
  })
  it('counts main-lift and accessory entries of the same session once, with the better value', () => {
    const both = [row(0, 3, '2026-10-01', [[100, 3]], 'main'), row(0, 3, '2026-10-01', [[120, 1]], 'secondary')]
    const series = progressSeries(both, 'weight')
    expect(series).toHaveLength(1)
    expect(series[0].value).toBe(120)
  })
  it('keeps the order of the sessions, across cycles', () => {
    const out = progressSeries([row(0, 5, '2026-01-05', [[50, 5]]), row(1, 0, '2026-03-02', [[55, 5]])], 'weight')
    expect(out.map((p) => p.value)).toEqual([50, 55])
  })
  it('treats bodyweight (no weight) as 0', () => {
    expect(progressSeries([row(0, 0, '2026-01-01', [[null, 12]])], 'weight')[0].value).toBe(0)
    expect(progressSeries([row(0, 0, '2026-01-01', [[null, 12]])], 'reps')[0].value).toBe(12)
  })
  it('has no points without sessions', () => {
    expect(progressSeries([], 'weight')).toEqual([])
  })
})

describe('personal bests and set summaries', () => {
  it('finds the heaviest set for exactly that many reps, with its first date', () => {
    const best = bestByReps([
      row(0, 0, '2026-01-01', [[100, 3]]),
      row(0, 1, '2026-02-01', [[100, 3], [105, 3]]),
      row(0, 2, '2026-03-01', [[105, 3]]),
    ])
    expect(best[2]).toEqual({ w: 105, date: '2026-02-01' })
    expect(best[0]).toBeNull()
  })
  it('groups equal sets', () => {
    expect(setsSummary([{ w: 80, r: 2 }, { w: 80, r: 2 }, { w: 80, r: 2 }])).toBe('3×2 @ 80 kg')
    expect(setsSummary([{ w: 80, r: 5 }, { w: 80, r: 4 }])).toBe('5-4 @ 80 kg')
    expect(setsSummary([])).toBe('')
  })
})

describe('how a set is written', () => {
  it('always as reps @ weight unit, with spaces, like the plans and summaries', () => {
    expect(setText({ w: 20, r: 8 })).toBe('8 @ 20 kg')
    expect(setText({ w: 142.5, r: 10 })).toBe('10 @ 142.5 kg')
    expect(setText({ w: 0, r: 1 })).toBe('1 rep')
    expect(setText({ w: 0, r: 10 })).toBe('10 reps')
    expect(setText({ w: 0 })).toBe('– reps')
    expect(setText({ w: 46, r: '5+' })).toBe('5+ @ 46 kg')
    expect(setsSummary([{ w: 80, r: 2 }, { w: 80, r: 2 }])).toBe('2×2 @ 80 kg')
  })
  it('can leave out the unit where space is tight', () => {
    expect(setText({ w: 15, r: 8 }, false)).toBe('8 @ 15')
  })
  it('without a weight (bodyweight) it is just the reps', () => {
    expect(setText({ w: 0, r: 12 })).toBe('12 reps')
    expect(setText({ w: null, r: 1 })).toBe('1 rep')
  })
})

describe('groupSets', () => {
  it('joins neighbouring sets that are alike, and splits on reps, weight or done', () => {
    const d = (r, w, done = true) => ({ r, w, done })
    const g = groupSets([d(5, 14), d(5, 14), d(5, 14), d(2, 14), d(2, 14, false), d(5, 14)])
    expect(g.map((x) => [x.set.r, x.count, x.set.done])).toEqual([[5, 3, true], [2, 1, true], [2, 1, false], [5, 1, true]])
    expect(groupSets([])).toEqual([])
  })
})

describe('hms', () => {
  it('reads h:mm:ss', () => {
    expect([0, 5.9, 67, 3599, 3600, 3725, -3].map(hms)).toEqual(['0:00:00', '0:00:05', '0:01:07', '0:59:59', '1:00:00', '1:02:05', '0:00:00'])
  })
})
