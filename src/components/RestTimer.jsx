import { useContext, useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { TimerSlot } from './TimerSlot'
import { restOf } from '../exercises'
import { minSec } from '../format'
import { restAlertBetween } from '../restAlert'
import { playRestAlert, unlockRestAlert } from '../restAlertOutput'

const EXTRA_REST = 15 // seconds the "+15s Rest" button gives
import { updateCycle } from '../store'
import { t } from '../i18n'

/** Re-renders four times a second while `running`, so the bar moves. */
function useNow(running) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    if (!running) return
    const id = setInterval(() => setNow(Date.now()), 250)
    return () => clearInterval(id)
  }, [running])
  return now
}

/** Colour band of the countdown: 60 s or more green, 30–59 yellow, 15–29 orange, under 15 red. */
const restLevel = (secondsLeft) =>
  secondsLeft >= 60 ? 'level-green' : secondsLeft >= 30 ? 'level-yellow' : secondsLeft >= 15 ? 'level-orange' : 'level-red'

/**
 * Interval timer of one exercise card: a bar with one segment per set, then a row with the rest
 * left for the current set in large digits (left), Start/Pause/Resume (centre) and, while it
 * runs, "+15s Rest" (right). The rest interval itself is set via RestSetting in the card header. It runs for
 * interval × sets from the moment Start is tapped; ticking sets doesn't change it. While it runs,
 * "+15s Rest" (in place of the interval on the right) gives 15 s more rest; while paused, a reset
 * icon next to Resume clears it.
 */
export default function RestTimer({ cycle, card, sets, defaultRest, allDone, onNext }) {
  const rest = restOf(cycle, card, defaultRest)
  const total = rest * sets
  const mine = cycle.timer?.card === card
  const paused = mine && !!cycle.timer.pausedAt
  const now = useNow(mine && !paused)
  const barSlot = useContext(TimerSlot) // the bottom bar, when this is the current exercise

  // A paused timer stands still at the moment it was paused
  const until = paused ? Date.parse(cycle.timer.pausedAt) : now
  const elapsed = mine ? Math.max(0, (until - Date.parse(cycle.timer.startedAt)) / 1000) : null
  const done = elapsed != null && elapsed >= total
  const idx = elapsed == null ? -1 : Math.min(sets - 1, Math.floor(elapsed / rest))
  const left = elapsed == null ? 0 : Math.ceil(rest - (elapsed - idx * rest)) // seconds left in the current set
  // "Next exercise" once every set is ticked or the timer has run out; it sits in the right slot unless "+15s Rest" is there
  const canNext = !!onNext && (allDone || done)
  const extraShown = mine && !paused && !done
  const fill = (i) => (elapsed == null ? 0 : done || i < idx ? 1 : i === idx ? (elapsed - idx * rest) / rest : 0)

  // A signal each time a set's rest is over, and another for the whole timer. Only while this timer runs:
  // each look compares with the one before (a paused timer stands still, so it stays quiet)
  const lastElapsed = useRef(null)
  useEffect(() => {
    const before = lastElapsed.current
    lastElapsed.current = elapsed
    if (before == null || elapsed == null) return
    const kind = restAlertBetween(before, elapsed, rest, sets)
    if (kind) playRestAlert(kind)
  }, [elapsed, rest, sets])

  // Starting a timer replaces any other one. The tap also lets the page make sound later (see restAlertOutput.js)
  const start = () => {
    unlockRestAlert()
    startTimer()
  }
  const startTimer = () =>
    updateCycle((c) => {
      c.timer = { card, startedAt: new Date().toISOString() }
    })
  const pause = () =>
    updateCycle((c) => {
      c.timer.pausedAt = new Date().toISOString()
    })
  // Resuming shifts the start by the time spent paused
  const resume = () => {
    unlockRestAlert()
    updateCycle((c) => {
      const pausedFor = Date.now() - Date.parse(c.timer.pausedAt)
      c.timer = { card, startedAt: new Date(Date.parse(c.timer.startedAt) + pausedFor).toISOString() }
    })
  }
  // 15 s more rest: the timer moves back by 15 s (never to before its start)
  const addRest = () =>
    updateCycle((c) => {
      const later = Math.min(Date.parse(c.timer.startedAt) + EXTRA_REST * 1000, Date.now())
      c.timer = { ...c.timer, startedAt: new Date(later).toISOString() }
    })
  const reset = () =>
    updateCycle((c) => {
      c.timer = null
    })

  // The countdown of a running timer; in the bottom bar the exercise's rest time stands there, greyed, until one runs
  const running = mine && !done
  const countdown = running ? (
    <span className={`rest-countdown ${paused ? 'is-paused' : restLevel(left)}`} aria-live="off" aria-label={paused ? t('timer.paused') : undefined}>
      {minSec(left)}
    </span>
  ) : barSlot ? (
    // Before a timer runs (or after one ran out) the rest time in the bar is its start button
    <button className="rest-countdown is-start" onClick={start} aria-label={`${minSec(rest)} ${done ? t('timer.restart') : t('timer.start')}`}>
      {minSec(rest)}
    </button>
  ) : null

  // Along the bottom edge of the bar: the rest left in the current set, draining, in the countdown's colour
  const barEl = barSlot?.parentElement
  const left01 = running ? Math.min(1, Math.max(0, (rest - (elapsed - idx * rest)) / rest)) : 0
  const progress =
    running && barEl
      ? createPortal(
          <span className={`bar-progress ${paused ? 'is-paused' : restLevel(left)}`} aria-hidden="true">
            <i style={{ width: `${left01 * 100}%` }} />
          </span>,
          barEl,
        )
      : null

  return (
    <>
      {barSlot && createPortal(countdown, barSlot)}
      {progress}
      <div className={`rest-bar ${done ? 'is-done' : ''}`} role="progressbar" aria-label={t('timer.aria')}
        aria-valuemin={0} aria-valuemax={total} aria-valuenow={elapsed == null ? 0 : Math.min(total, Math.floor(elapsed))}>
        {Array.from({ length: sets }, (_, i) => (
          // A segment whose rest is over turns green; the running one stays in the accent colour
          <span key={i} className={fill(i) === 1 ? 'is-full' : undefined}>
            <i style={{ width: `${fill(i) * 100}%` }} />
          </span>
        ))}
      </div>
      <p className="rest-info muted small">
        {elapsed == null ? (
          // Before the start only the total; the interval is shown by the clock on the right
          <>
            <span />
            <span>{minSec(total)}</span>
          </>
        ) : done ? (
          <span className="rest-done">{t('timer.done', { time: minSec(total) })}</span>
        ) : (
          <>
            <span />
            <span>{t('timer.total', { time: minSec(Math.ceil(total - elapsed)) })}</span>
          </>
        )}
      </p>
      <div className="timer-row">
        {/* Rest left for the current set, big enough to read from a distance. Its colour shows
            how much is left (green, yellow, orange, red); grey while paused */}
        {!barSlot && countdown}
        <span className="timer-actions">
          {!mine ? (
            <button className="small-btn timer-btn" onClick={start}>{t('timer.start')}</button>
          ) : done ? (
            <button className="small-btn timer-btn" onClick={start}>{t('timer.restart')}</button>
          ) : paused ? (
            <button className="small-btn timer-btn" onClick={resume}>{t('timer.resume')}</button>
          ) : (
            <button className="small-btn timer-btn" onClick={pause}>{t('timer.pause')}</button>
          )}
          {paused && (
            <button className="icon-btn timer-reset" aria-label={t('timer.reset')} onClick={reset}>
              <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M4 12a8 8 0 1 0 2.3-5.6" />
                <path d="M4 4v4.5h4.5" />
              </svg>
            </button>
          )}
        </span>
        {/* While the timer runs: 15 s more rest (the interval itself is set in the card header) */}
        {extraShown && (
          <button className="small-btn rest-extra" onClick={addRest}>
            {t('timer.extra', { seconds: EXTRA_REST })}
          </button>
        )}
        {canNext && (
          <button className={`small-btn next-exercise ${extraShown ? 'below' : ''}`} onClick={onNext}>
            {t('timer.next')}
          </button>
        )}
      </div>
    </>
  )
}
