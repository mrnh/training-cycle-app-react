import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { t } from '../i18n'

/**
 * The set to do next, in the type of the rest timer, in a bar across the bottom of the screen
 * (above the tab bar) so it reads from a distance: "8 reps", or "5+ reps" for a plus set, with
 * the exercise and "Set 2 of 3" above. Shown by the current exercise of an open session; it
 * disappears once all its sets are ticked.
 */
export default function CurrentSetBar({ name, set, total, reps, plus }) {
  // The page gets room below, so the bar doesn't cover its last line
  useEffect(() => {
    document.body.classList.add('has-set-bar')
    return () => document.body.classList.remove('has-set-bar')
  }, [])
  return createPortal(
    <div className="current-set-bar" role="status">
      <span className="muted small">{name} · {t('sets.setOf', { n: set, total })}</span>
      <span className="reps">{plus ? t('sets.repsPlus', { count: reps }) : t('sets.repsCount', { count: reps })}</span>
    </div>,
    document.body,
  )
}
