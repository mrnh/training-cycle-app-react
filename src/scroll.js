/*
 * The page doesn't scroll as a whole: the tab bar and the set bar stay in place below, and only
 * `main` scrolls. So scroll positions are read from and set on `main`, not on the window.
 */
const scroller = () => document.querySelector('main')

/** How far the content is scrolled. */
export const scrollPosition = () => scroller()?.scrollTop ?? 0
/** Scroll the content to `y` (the top by default). */
export const scrollToY = (y = 0) => scroller()?.scrollTo(0, y)
