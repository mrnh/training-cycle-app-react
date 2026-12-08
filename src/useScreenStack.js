import { useState } from 'react'
import { scrollPosition, scrollToY } from './scroll'

/*
 * Screens that open on top of one another inside a tab (History → All workouts → one workout),
 * each remembering where the screen below was scrolled to, so "back" returns to the same spot.
 * The stack itself is plain data, so these helpers are easy to test.
 */

/** Open `screen` ({ screen: 'name', ...data }) on top, remembering the scroll position it was opened from. */
export const pushScreen = (stack, screen, scrollY) => [...stack, { ...screen, scrollY }]
/** Close the top screen. */
export const popScreen = (stack) => stack.slice(0, -1)

/**
 * `top` is the screen being shown (null: the tab's own first screen), `below` the one it was opened
 * from. `open(screen)` shows a new one from the top of the page; `back()` returns to the one
 * below at its old scroll position.
 */
export default function useScreenStack() {
  const [stack, setStack] = useState([])
  const top = stack.at(-1) ?? null
  const open = (screen) => {
    // Read before scrolling to the top: React applies the update later, when the page is already there
    const scrollY = scrollPosition()
    setStack((s) => pushScreen(s, screen, scrollY))
    scrollToY(0)
  }
  const back = () => {
    if (!top) return
    setStack(popScreen)
    requestAnimationFrame(() => scrollToY(top.scrollY))
  }
  return { top, below: stack.at(-2) ?? null, open, back }
}
