import { describe, expect, it } from 'vitest'
import { restAlertBetween } from '../src/restAlert'

// 120 s of rest per set, 3 sets: ends at 120 s and 240 s ('set'), 360 s ('end'); ticks at 117, 118, 119 and 237, 238, 239
const look = (before, after) => restAlertBetween(before, after, 120, 3)

describe('rest alert', () => {
  it('signals when the rest of a set ends', () => {
    expect(look(119.8, 120.05)).toBe('set')
    expect(look(239.9, 240.2)).toBe('set')
  })

  it('signals the end of the whole timer once, with the last set', () => {
    expect(look(359.9, 360.1)).toBe('end')
  })

  it('ticks on each of the last three seconds of a rest, except the last one', () => {
    expect(look(116.9, 117.1)).toBe('tick')
    expect(look(117.9, 118.1)).toBe('tick')
    expect(look(118.9, 119.1)).toBe('tick')
    expect(look(238.9, 239.1)).toBe('tick')
    expect(look(356.9, 357.1)).toBe(null) // before the end of the whole timer: no countdown
    expect(look(358.9, 359.1)).toBe(null)
  })

  it('gives the end of a rest priority over a tick', () => {
    expect(restAlertBetween(118.9, 120.1, 120, 3)).toBe('set')
  })

  it('is quiet in between, and after the end', () => {
    expect(look(10, 10.25)).toBe(null)
    expect(look(130, 130.25)).toBe(null)
    expect(look(116.5, 116.75)).toBe(null)
    expect(look(360.1, 360.35)).toBe(null)
  })

  it('is quiet while the timer stands still (paused)', () => {
    expect(look(120, 120)).toBe(null)
  })

  it('does not signal for a jump: the app was in the background, or "+15s Rest" moved the timer', () => {
    expect(look(100, 130)).toBe(null)
    expect(look(110, 125)).toBe(null)
    expect(look(0, 400)).toBe(null)
  })

  it('gives one signal when two ends fall into one step', () => {
    expect(restAlertBetween(0.5, 2.5, 1, 3)).toBe('set') // ends at 1 s and 2 s
    expect(restAlertBetween(0.5, 3.2, 1, 3)).toBe('end') // ends at 1 s, 2 s and 3 s
  })

  it('copes with nothing to count', () => {
    expect(restAlertBetween(0, 1, 0, 3)).toBe(null)
    expect(restAlertBetween(0, 1, 60, 0)).toBe(null)
  })
})
