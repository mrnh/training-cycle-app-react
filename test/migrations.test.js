import { describe, expect, it } from 'vitest'
import { DATA_VERSION, migrate } from '../src/migrations'
import { initialState, newCycle } from '../src/newData'
import { PROGRAMS } from '../src/programs'

const v9 = (cycleOptions) => ({
  version: 9,
  catalog: [],
  groups: { 'russian-masters': { A: [], B: [], C: [] } },
  cycles: [{ ...newCycle('2026-11-16', { squat: 100 }, ['squat'], 'wendler-531', cycleOptions) }],
})

describe('migrate', () => {
  it('returns the very same object for current data', () => {
    const data = initialState('2026-11-16', { squat: 100, bench: 80, deadlift: 120 })
    expect(data.version).toBe(DATA_VERSION)
    expect(migrate(data)).toBe(data)
  })
  it('rejects what it cannot read', () => {
    expect(migrate(null)).toBeNull()
    expect(migrate({})).toBeNull()
    expect(migrate({ version: DATA_VERSION, cycles: [] })).toBeNull()
    expect(migrate({ version: 999, cycles: [{}] })).toBeNull()
  })

  describe('v9 → v10: 5/3/1 always takes a 1RM', () => {
    it('keeps the 90% default for cycles that were given a 1RM', () => {
      const out = migrate(v9({ days: 4, tmInput: false }))
      expect(out.version).toBe(10)
      expect(out.cycles[0].options).toEqual({ days: 4, trainingMax: true })
    })
    it('turns an entered training max into the 1RM option, so the weights stay the same', () => {
      const out = migrate(v9({ days: 3, tmInput: true }))
      expect(out.cycles[0].options).toEqual({ days: 3, trainingMax: false })
    })
    it('leaves cycles without that option alone', () => {
      const data = v9({ days: 4, trainingMax: true })
      expect(migrate(data).cycles[0].options).toEqual({ days: 4, trainingMax: true })
      const none = v9(undefined)
      expect(migrate(none).cycles[0].options).toBeUndefined()
    })
  })

  describe('v8 → v9: the one-lift program was renamed', () => {
    it('renames its id in cycles and in the accessory work', () => {
      const out = migrate({
        version: 8,
        catalog: [],
        groups: { 'russian-masters': { A: [] }, 'russian-masters-1': { A: [{ id: 'dips' }] } },
        cycles: [{ ...newCycle('2026-11-16', { squat: 100 }, ['squat'], 'russian-masters-1'), program: 'russian-masters-1' }],
      })
      expect(out.cycles[0].program).toBe('russian-squat-1')
      expect(Object.keys(out.groups).sort()).toEqual(['russian-masters', 'russian-squat-1'])
      expect(out.groups['russian-squat-1'].A).toEqual([{ id: 'dips' }])
    })
  })

  describe('v7 → v8: accessory work is kept per program', () => {
    it('wraps the old groups under the Russian Masters program', () => {
      const groups = { A: [{ id: 'dips' }], B: [], C: [] }
      const out = migrate({ version: 7, catalog: [], groups, cycles: [newCycle('2026-11-16', { squat: 100 })] })
      expect(out.version).toBe(DATA_VERSION)
      expect(out.groups).toEqual({ 'russian-masters': groups })
    })
  })

  it('walks older data all the way up and keeps its cycles, finished sessions and main lifts', () => {
    const old = {
      version: 7,
      catalog: [{ id: 'squat', name: 'Squat' }],
      groups: { A: [], B: [], C: [] },
      cycles: [{ ...newCycle('2026-11-16', { squat: 100, bench: 80, deadlift: 120 }), finished: { w1s1: { finishedAt: '2026-11-17', entries: [] } } }],
    }
    const out = migrate(structuredClone(old))
    expect(out.version).toBe(DATA_VERSION)
    expect(out.cycles[0].finished.w1s1.finishedAt).toBe('2026-11-17')
    expect(out.cycles[0].oneRM).toEqual({ squat: 100, bench: 80, deadlift: 120 })
  })

  it('every program in the app has accessory groups the data can hold', () => {
    for (const p of PROGRAMS) {
      const data = initialState('2026-11-16', {}, p.defaultLifts, p.id)
      expect(Object.keys(data.groups[p.id])).toEqual(p.groups)
    }
  })
})
