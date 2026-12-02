import { useEffect } from 'react'

/**
 * iOS Safari/PWA sometimes leaves `position: fixed` bars (tab bar, set bar) lifted by the height of
 * the keyboard after it closes, so they ride along with the scrolling page. Whenever the visual
 * viewport changes size or a field loses focus, re-position the page by a no-op scroll and force the
 * fixed bars to be laid out again.
 */
export default function useKeyboardSettle() {
  useEffect(() => {
    const settle = () => {
      const bars = document.querySelectorAll('.tabbar, .current-set-bar')
      bars.forEach((bar) => { bar.style.transform = 'translateZ(0)' })
      window.scrollTo(window.scrollX, window.scrollY)
      requestAnimationFrame(() => bars.forEach((bar) => { bar.style.transform = '' }))
    }
    let timer
    const later = () => { clearTimeout(timer); timer = setTimeout(settle, 120) }
    const vv = window.visualViewport
    vv?.addEventListener('resize', later)
    document.addEventListener('focusout', later)
    return () => {
      clearTimeout(timer)
      vv?.removeEventListener('resize', later)
      document.removeEventListener('focusout', later)
    }
  }, [])
}
