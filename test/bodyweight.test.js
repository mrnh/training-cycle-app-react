import { describe, expect, it } from 'vitest'
import { isBodyweight, prescriptionText } from '../src/exercises'

describe('bodyweight exercises', () => {
  const state = { catalog: [{ id: 'a', name: 'Pullups', bodyweight: true }, { id: 'b', name: 'Squat' }] }

  it('are the catalog entries flagged bodyweight', () => {
    expect(isBodyweight(state, 'a')).toBe(true)
    expect(isBodyweight(state, 'b')).toBe(false)
    expect(isBodyweight(state, 'gone')).toBe(false)
  })

  it('show a prescription without weight', () => {
    expect(prescriptionText({ sets: 3, reps: 10, weight: 0 }, true)).toBe('3×10')
    expect(prescriptionText({ sets: 3, reps: 10, weight: 30 }, true)).toBe('3×10')
    expect(prescriptionText({ perSet: [{ r: 5, w: 80 }, { r: 5, w: 90, plus: true }] }, true)).toBe('5 / 5+')
  })

  it('keep the weight for other exercises', () => {
    expect(prescriptionText({ sets: 3, reps: 10, weight: 30 })).toContain('@')
  })
})
