import { describe, expect, it } from 'vitest'
import { csvField, workoutsCsv } from '../src/csv'
import { setUnit } from '../src/format'
import { initialState } from '../src/newData'

const withWorkouts = () => {
  const state = initialState('2026-12-01', { squat: 100, bench: 80, deadlift: 120 })
  const cycle = state.cycles[0]
  cycle.finished.w1s1 = {
    finishedAt: '2026-12-02',
    group: 'A',
    entries: [
      { kind: 'main', exerciseId: 'squat', name: 'Squat', prescription: { sets: 2, reps: 3, weight: 80 }, sets: [{ w: 80, r: 3, done: true }, { w: 80, r: 3, done: false }] },
      {
        kind: 'secondary', exerciseId: 'dips', name: 'Dips', movedFrom: 'w1s1', note: 'felt "heavy", slow',
        prescription: { sets: 2, reps: 10, weight: 0 }, sets: [{ w: null, r: null, done: true }, { w: 5, r: 8, done: false }],
      },
    ],
  }
  cycle.finished.u1 = { finishedAt: '2026-12-05', entries: [{ kind: 'secondary', exerciseId: 'dips', name: 'Dips', added: true, sets: [{ w: 0, r: 12, done: true }] }] }
  return state
}

const parse = (csv) => csv.replace(/^\uFEFF/, '').split('\r\n').filter(Boolean)

describe('csvField', () => {
  it('quotes fields with commas, quotes or line breaks and doubles the quotes', () => {
    expect(csvField('plain')).toBe('plain')
    expect(csvField('a, b')).toBe('"a, b"')
    expect(csvField('say "hi"')).toBe('"say ""hi"""')
    expect(csvField('two\nlines')).toBe('"two\nlines"')
    expect(csvField(null)).toBe('')
    expect(csvField(0)).toBe('0')
  })
})

describe('workoutsCsv', () => {
  it('has a header and one row per logged set, main lifts and accessory work together', () => {
    const lines = parse(workoutsCsv(withWorkouts()))
    expect(lines[0]).toBe('Date,Cycle,Week,Session,Exercise,Type,Set,Planned reps,Planned weight (kg),Reps,Weight (kg),Done,Moved from,Comment')
    expect(lines).toHaveLength(1 + 2 + 2 + 1)
    expect(lines[1]).toBe('2026-12-02,1,1,1,Squat,Main lift,1,3,80,3,80,yes,,')
    expect(lines[2]).toBe('2026-12-02,1,1,1,Squat,Main lift,2,3,80,3,80,no,,')
  })
  it('lets a ticked set without numbers stand for the plan, and leaves an unticked empty one blank', () => {
    const lines = parse(workoutsCsv(withWorkouts()))
    expect(lines[3]).toBe('2026-12-02,1,1,1,Dips,Accessory,1,10,0,10,0,yes,1.1,"felt ""heavy"", slow"')
    expect(lines[4]).toBe('2026-12-02,1,1,1,Dips,Accessory,2,10,0,8,5,no,1.1,"felt ""heavy"", slow"')
  })
  it('puts an extra session after the planned ones with no week or session, and no plan for an added exercise', () => {
    const lines = parse(workoutsCsv(withWorkouts()))
    expect(lines[5]).toBe('2026-12-05,1,,,Dips,Accessory,1,,,12,0,yes,,')
  })
  it('names the weight unit from the settings, without converting', () => {
    setUnit('lbs')
    expect(parse(workoutsCsv(withWorkouts()))[0]).toContain('Planned weight (lbs)')
  })
  it('is just the header when nothing is finished, and starts with a byte order mark for Excel', () => {
    const csv = workoutsCsv(initialState('2026-12-01', { squat: 100 }))
    expect(csv.startsWith('\uFEFF')).toBe(true)
    expect(parse(csv)).toHaveLength(1)
  })
})
