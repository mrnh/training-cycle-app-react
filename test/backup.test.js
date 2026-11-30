import { describe, expect, it } from 'vitest'
import { backupFileName } from '../src/backup'

describe('backup file name', () => {
  it('has the date and the time of the export', () => {
    expect(backupFileName(new Date(2026, 10, 30, 17, 11))).toBe('20261130_1711_training-data.json')
  })
  it('pads hours and minutes', () => {
    expect(backupFileName(new Date(2026, 0, 5, 7, 4))).toBe('20260105_0704_training-data.json')
    expect(backupFileName(new Date(2026, 11, 31, 0, 0))).toBe('20261231_0000_training-data.json')
  })
  it('sorts by the time of the export', () => {
    const names = [new Date(2026, 10, 30, 9, 0), new Date(2026, 10, 29, 23, 59), new Date(2026, 10, 30, 17, 11)].map(backupFileName)
    expect([...names].sort()).toEqual(['20261129_2359_training-data.json', '20261130_0900_training-data.json', '20261130_1711_training-data.json'])
  })
})
