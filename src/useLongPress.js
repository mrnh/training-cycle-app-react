import { useEffect, useRef, useState } from 'react'

export const LONG_PRESS_MS = 500

/**
 * Tap-and-hold detection: `onLong` fires once the pointer was held for `delay` ms. The click that
 * ends a long press must not count as a tap (`shouldSwallowClick`, true once per long press).
 * `cancel` stops a hold that turned into a scroll or slid off.
 */
export function longPress(onLong, delay = LONG_PRESS_MS) {
  let timer = null
  let fired = false
  const cancel = () => {
    clearTimeout(timer)
    timer = null
  }
  return {
    onPointerDown() {
      cancel()
      fired = false
      timer = setTimeout(() => {
        timer = null
        fired = true
        onLong()
      }, delay)
    },
    onPointerUp: cancel,
    cancel,
    shouldSwallowClick() {
      const was = fired
      fired = false
      return was
    },
  }
}

/**
 * React props for a button that also reacts to a long press (`onLong` null = plain button). The
 * handlers stay the same across renders, so a re-render during a hold (timers tick) does not end it.
 */
export function useLongPress(onLong, onClick) {
  const latest = useRef({ onLong, onClick })
    // oxlint-disable-next-line react/refs -- read in the event handler, not during render
  const [h] = useState(() => {
    const press = longPress(() => latest.current.onLong?.())
    return { ...press, click: (e) => !press.shouldSwallowClick() && latest.current.onClick(e) }
  })
  useEffect(() => {
    latest.current = { onLong, onClick }
  })
  if (!onLong) return { onClick }
  return {
    onPointerDown: h.onPointerDown,
    onPointerUp: h.onPointerUp,
    onPointerLeave: h.cancel,
    onPointerCancel: h.cancel,
    onContextMenu: (e) => e.preventDefault(), // no callout / context menu on a held touch
    onClick: h.click,
  }
}
