import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { setText } from '../history'

/**
 * The bar across the bottom of the screen (above the tab bar) for the current exercise of an open
 * session, so the set at hand reads from a distance. Three entries, the numbers in one size and on
 * one line: the rest timer (its countdown is put into `onSlot`'s element by RestTimer), the set to
 * do next as reps @ weight ("8 @ 20 kg", "5+ @ 46 kg" for a plus set), and the circle that ticks it off,
 * as on the cards, showing the set's number. Tinted, with an accent line on top, so it stands
 * apart from the tab bar in both themes. It goes away once all sets are ticked.
 */
export default function CurrentSetBar({ set, reps, plus, weight, label, onTick, onSlot }) {
  // The page gets room below, so the bar doesn't cover its last line
  useEffect(() => {
    document.body.classList.add('has-set-bar')
    return () => document.body.classList.remove('has-set-bar')
  }, [])
  // The same text as everywhere ("8 @ 20 kg", "5+ reps" without a weight); a long one makes all numbers of the bar smaller together
  const text = setText({ r: plus ? `${reps}+` : reps, w: weight })
  const size = text.length > 12 ? 'is-longest' : text.length > 10 ? 'is-longer' : text.length > 9 ? 'is-long' : ''
  return createPortal(
    <div className={`current-set-bar ${size}`} role="status">
      <span className="bar-number bar-timer" ref={onSlot} />
      <span className="bar-number bar-set">{text}</span>
      <button className="set-toggle bar-check" aria-label={label} onClick={onTick}>{set}</button>
    </div>,
    document.body,
  )
}
