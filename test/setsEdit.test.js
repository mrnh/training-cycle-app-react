import { describe, expect, it } from 'vitest'
import { adaptFields, adaptSets } from '../src/setsEdit'

const rows = [{ w: 96, r: 2 }, { w: 96, r: 2 }, { w: 96, r: 2 }]

describe('adaptFields', () => {
  it('offers nothing while set 1 is unchanged', () => {
    expect(adaptFields(rows, rows, [])).toEqual([])
  })
  it('offers the weight when only set 1 weight changed and another set differs', () => {
    expect(adaptFields(rows, [{ w: 98, r: 2 }, rows[1], rows[2]], [])).toEqual(['w'])
  })
  it('offers both when both changed', () => {
    expect(adaptFields(rows, [{ w: 98, r: 3 }, rows[1], rows[2]], [])).toEqual(['w', 'r'])
  })
  it('offers nothing once the other sets already match', () => {
    expect(adaptFields(rows, [{ w: 98, r: 2 }, { w: 98, r: 2 }, { w: 98, r: 2 }], [])).toEqual([])
  })
  it('ignores sets that are done, and a cleared field', () => {
    const draft = [{ w: 98, r: 2 }, rows[1], rows[2]]
    expect(adaptFields(rows, draft, [false, true, true])).toEqual([])
    expect(adaptFields(rows, [{ w: null, r: 2 }, rows[1], rows[2]], [])).toEqual([])
  })
  it('sees an empty field of another set as different', () => {
    expect(adaptFields(rows, [{ w: 98, r: 2 }, { w: null, r: 2 }], [])).toEqual(['w'])
  })
})

describe('adaptSets', () => {
  it('copies the fields of set 1 to the sets not done, leaving the rest alone', () => {
    const draft = [{ w: 98, r: 3 }, { w: 96, r: 2 }, { w: 96, r: 2 }, { w: 90, r: 1 }]
    expect(adaptSets(draft, ['w'], [false, false, true, false])).toEqual([
      { w: 98, r: 3 }, { w: 98, r: 2 }, { w: 96, r: 2 }, { w: 98, r: 1 },
    ])
  })
})
