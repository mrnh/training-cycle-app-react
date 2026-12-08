import { useEffect } from 'react'

const BARS = '.tabbar, .current-set-bar'
const TOLERANCE = 2 // px the tab bar's bottom edge may be off the bottom of the visible area

/** A field is being edited, so the keyboard is (or is about to be) open and the bars rightly sit higher. */
const typing = () => document.activeElement?.matches?.('input, textarea, select, [contenteditable]')

/** Whether the tab bar has lost the bottom of the screen: lifted (after the keyboard) or riding along with the page. */
function displaced() {
  const bar = document.querySelector('.tabbar')
  const vv = window.visualViewport
  if (!bar || !vv || vv.scale > 1.01 || typing()) return false
  return Math.abs(bar.getBoundingClientRect().bottom - (vv.offsetTop + vv.height)) > TOLERANCE
}

/** Lay the bars out again: hide and show them, and nudge the page by a pixel and back so iOS recomputes its viewport. */
function relayout() {
  const bars = [...document.querySelectorAll(BARS)]
  bars.forEach((bar) => { bar.style.display = 'none' })
  void document.body.offsetHeight
  bars.forEach((bar) => { bar.style.display = '' })
  const { scrollX, scrollY } = window
  window.scrollTo(scrollX, scrollY + 1)
  window.scrollTo(scrollX, scrollY)
}

/**
 * iOS Safari/PWA sometimes leaves `position: fixed` bars (tab bar, set bar) lifted by the height of
 * the keyboard after it closes, or lets them ride along with the scrolling page. The bars' place is
 * checked whenever the keyboard may have closed (a field loses focus, the visual viewport changes),
 * when scrolling or touching has stopped, and when the app comes back to the front; if the tab bar
 * isn't at the bottom of the visible area, the bars are laid out again, a few times if need be.
 */
export default function useKeyboardSettle() {
  useEffect(() => {
    let timer
    const fix = (tries = 3) => {
      if (!displaced()) return
      relayout()
      if (tries > 1) timer = setTimeout(() => fix(tries - 1), 150)
    }
    const later = (delay = 150) => {
      clearTimeout(timer)
      timer = setTimeout(fix, delay)
    }
    const vv = window.visualViewport
    const onScroll = () => later(200)
    const onShow = () => later(300)
    vv?.addEventListener('resize', onScroll)
    vv?.addEventListener('scroll', onScroll)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('pageshow', onShow)
    document.addEventListener('focusout', onShow)
    document.addEventListener('visibilitychange', onShow)
    document.addEventListener('touchend', onScroll, { passive: true })
    return () => {
      clearTimeout(timer)
      vv?.removeEventListener('resize', onScroll)
      vv?.removeEventListener('scroll', onScroll)
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('pageshow', onShow)
      document.removeEventListener('focusout', onShow)
      document.removeEventListener('visibilitychange', onShow)
      document.removeEventListener('touchend', onScroll)
    }
  }, [])
}
