import { describe, expect, it } from 'vitest'
import { popScreen, pushScreen } from '../src/useScreenStack'

describe('screen stack', () => {
  it('opens screens on top, each remembering where the one below was scrolled to', () => {
    let stack = []
    stack = pushScreen(stack, { screen: 'workouts' }, 320)
    stack = pushScreen(stack, { screen: 'workout', cycle: 0 }, 75)
    expect(stack).toEqual([
      { screen: 'workouts', scrollY: 320 },
      { screen: 'workout', cycle: 0, scrollY: 75 },
    ])
  })
  it('goes back one screen at a time and ends on the first screen', () => {
    const stack = pushScreen(pushScreen([], { screen: 'a' }, 1), { screen: 'b' }, 2)
    expect(popScreen(stack).map((s) => s.screen)).toEqual(['a'])
    expect(popScreen(popScreen(stack))).toEqual([])
    expect(popScreen([])).toEqual([])
  })
  it('does not change the stack it was given', () => {
    const stack = pushScreen([], { screen: 'a' }, 0)
    pushScreen(stack, { screen: 'b' }, 0)
    popScreen(stack)
    expect(stack).toHaveLength(1)
  })
})
