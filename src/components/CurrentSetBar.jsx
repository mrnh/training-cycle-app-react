import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { fmt, unit } from '../format'
import { t } from '../i18n'

/**
 * The bar across the bottom of the screen (above the tab bar) for the current exercise of an open
 * session, in the type of the rest timer so it reads from a distance. Left: the rest timer (its
 * countdown is put into `onSlot`'s element by RestTimer); middle: the reps of the set to do
 * next, "8 reps" or "5+ reps" for a plus set, under "Set 2 of 3"; right: that
 * set's weight. It goes away once all sets are ticked.
 */
export default function CurrentSetBar({ set, total, reps, plus, weight, onSlot }) {
  // The page gets room below, so the bar doesn't cover its last line
  useEffect(() => {
    document.body.classList.add('has-set-bar')
    return () => document.body.classList.remove('has-set-bar')
  }, [])
  return createPortal(
    <div className="current-set-bar" role="status">
      <span className="bar-timer" ref={onSlot} />
      <span className="bar-set">
        <span className="muted small">{t('sets.setOf', { n: set, total })}</span>
        <span className="big">{plus ? t('sets.repsPlus', { count: reps }) : t('sets.repsCount', { count: reps })}</span>
      </span>
      <span className="big bar-weight">{weight != null ? `${fmt(weight)} ${unit()}` : ''}</span>
    </div>,
    document.body,
  )
}
