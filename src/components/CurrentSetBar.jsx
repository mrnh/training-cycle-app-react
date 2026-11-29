import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { setText } from '../history'
import { t } from '../i18n'

/**
 * The bar across the bottom of the screen (above the tab bar) for the current exercise of an open
 * session, so the set at hand reads from a distance. Three entries, the numbers in one size and on
 * one line: the rest timer (its countdown is put into `onSlot`'s element by RestTimer), the set to
 * do next as reps @ weight ("8 @ 20 kg", "5+ @ 46 kg" for a plus set), and the circle that ticks it off,
 * as on the cards, with "Set 2 of 3" underneath. Tinted, with an accent line on top, so it stands
 * apart from the tab bar in both themes. It goes away once all sets are ticked.
 */
export default function CurrentSetBar({ set, total, reps, plus, weight, label, onTick, onSlot }) {
  // The page gets room below, so the bar doesn't cover its last line
  useEffect(() => {
    document.body.classList.add('has-set-bar')
    return () => document.body.classList.remove('has-set-bar')
  }, [])
  // The same text as everywhere ("8 @ 20 kg", "5+ reps" without a weight); a long one makes all numbers of the bar smaller together
  const text = setText({ r: plus ? `${reps}+` : reps, w: weight })
  return createPortal(
    <div className={`current-set-bar ${text.length > 9 ? 'is-long' : ''}`} role="status">
      <span className="bar-number bar-timer" ref={onSlot} />
      <span className="bar-number bar-set">{text}</span>
      <span className="bar-check">
        <button className="set-toggle" aria-label={label} onClick={onTick}>{set}</button>
        <span className="muted bar-caption">{t('sets.setOf', { n: set, total })}</span>
      </span>
    </div>,
    document.body,
  )
}
