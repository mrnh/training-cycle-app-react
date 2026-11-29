import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { fmt, unit } from '../format'
import { t } from '../i18n'

/**
 * The bar across the bottom of the screen (above the tab bar) for the current exercise of an open
 * session, so the set at hand reads from a distance. Four entries, the numbers in one size and on
 * one line: the rest timer (its countdown is put into `onSlot`'s element by RestTimer), the reps
 * of the set to do next ("8 reps", "5+ reps" for a plus set), its weight, and the circle that
 * ticks it off, as on the cards, with "Set 2 of 3" underneath. It goes away once all sets are
 * ticked.
 */
export default function CurrentSetBar({ set, total, reps, plus, weight, label, onTick, onSlot }) {
  // The page gets room below, so the bar doesn't cover its last line
  useEffect(() => {
    document.body.classList.add('has-set-bar')
    return () => document.body.classList.remove('has-set-bar')
  }, [])
  return createPortal(
    <div className="current-set-bar" role="status">
      <span className="bar-number bar-timer" ref={onSlot} />
      <span className="bar-number">{plus ? t('sets.repsPlus', { count: reps }) : t('sets.repsCount', { count: reps })}</span>
      <span className="bar-number bar-weight">{weight != null ? `${fmt(weight)} ${unit()}` : ''}</span>
      <span className="bar-check">
        <button className="set-toggle" aria-label={label} onClick={onTick}>{set}</button>
        <span className="muted bar-caption">{t('sets.setOf', { n: set, total })}</span>
      </span>
    </div>,
    document.body,
  )
}
