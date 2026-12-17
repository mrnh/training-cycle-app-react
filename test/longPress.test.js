import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { longPress } from '../src/useLongPress'

beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

describe('longPress', () => {
  it('fires after holding and swallows the click that follows', () => {
    const onLong = vi.fn()
    const h = longPress(onLong, 500)
    h.onPointerDown()
    vi.advanceTimersByTime(499)
    expect(onLong).not.toHaveBeenCalled()
    vi.advanceTimersByTime(1)
    expect(onLong).toHaveBeenCalledTimes(1)
    h.onPointerUp()
    expect(h.shouldSwallowClick()).toBe(true)
    expect(h.shouldSwallowClick()).toBe(false) // only that one click
  })
  it('does not fire on a short tap, which still clicks', () => {
    const onLong = vi.fn()
    const h = longPress(onLong, 500)
    h.onPointerDown()
    vi.advanceTimersByTime(200)
    h.onPointerUp()
    vi.advanceTimersByTime(1000)
    expect(onLong).not.toHaveBeenCalled()
    expect(h.shouldSwallowClick()).toBe(false)
  })
  it('does not fire when the touch is cancelled (scrolling)', () => {
    const onLong = vi.fn()
    const h = longPress(onLong, 500)
    h.onPointerDown()
    vi.advanceTimersByTime(300)
    h.cancel()
    vi.advanceTimersByTime(1000)
    expect(onLong).not.toHaveBeenCalled()
  })
  it('does not swallow a later tap when the click of a long press never came', () => {
    const h = longPress(() => {}, 500)
    h.onPointerDown()
    vi.advanceTimersByTime(600)
    h.cancel() // finger slid off: no click
    h.onPointerDown() // the next tap starts fresh
    h.onPointerUp()
    expect(h.shouldSwallowClick()).toBe(false)
  })
})
