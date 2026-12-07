import { readItem, writeItem } from './deviceStorage'

/*
 * What the rest alert does: a short beep and a vibration pulse, each switched on or off in
 * Settings (kept on this device only, deviceStorage.js). Both on by default. Vibration is not
 * available on iPhone (Safari has no vibration API for web apps), where only the sound plays.
 *
 * Browsers only let a page make sound after the person has touched it, so `unlockRestAlert()` is
 * called from a tap (starting the timer) and the beep can then play when the rest ends.
 */
const SOUND_KEY = 'rest-alert-sound'
const VIBRATE_KEY = 'rest-alert-vibrate'

/** On unless switched off ('off' is what is stored; on is the absence of a value). */
const read = (key) => readItem(key) !== 'off'
const write = (key, on) => writeItem(key, on ? null : 'off')
export const getRestSound = () => read(SOUND_KEY)
export const setRestSound = (on) => write(SOUND_KEY, on)
export const getRestVibrate = () => read(VIBRATE_KEY)
export const setRestVibrate = (on) => write(VIBRATE_KEY, on)
/** Whether this device can vibrate at all (not iPhone). */
export const canVibrate = () => typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function'
/** iPhone, iPad (also iPadOS, which reports itself as a Mac with a touch screen). */
export const isIOS = () =>
  typeof navigator !== 'undefined' && (/iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1))

let audio = null
function context() {
  if (audio) return audio
  const Ctx = typeof window !== 'undefined' && (window.AudioContext || window.webkitAudioContext)
  if (!Ctx) return null
  try {
    audio = new Ctx()
  } catch {
    audio = null
  }
  return audio
}

/** Call from a tap: lets the page make sound later (a suspended audio context starts then). */
export function unlockRestAlert() {
  const ctx = context()
  if (ctx?.state === 'suspended') ctx.resume().catch(() => {})
}

/** One short tone at `freq` Hz starting `at` seconds from now, `length` seconds long. */
function tone(ctx, freq, at, length) {
  const osc = ctx.createOscillator()
  const gain = ctx.createGain()
  osc.type = 'sine'
  osc.frequency.value = freq
  const start = ctx.currentTime + at
  // A quick fade in and out, so it doesn't click
  gain.gain.setValueAtTime(0, start)
  gain.gain.linearRampToValueAtTime(0.35, start + 0.02)
  gain.gain.linearRampToValueAtTime(0, start + length)
  osc.connect(gain).connect(ctx.destination)
  osc.start(start)
  osc.stop(start + length + 0.02)
}

/**
 * Signal the timer: kind 'tick' (one of the last 3 seconds of a rest) is a short low beep, no
 * vibration; 'set' (the rest is over, time for the next set) a longer, higher tone and one pulse;
 * 'end' (the whole timer is over) two beeps in a rising pair and a longer double pulse.
 */
export function playRestAlert(kind) {
  if (getRestSound()) {
    const ctx = context()
    if (ctx && ctx.state !== 'closed') {
      if (kind === 'end') {
        tone(ctx, 880, 0, 0.18)
        tone(ctx, 1175, 0.24, 0.3)
      } else if (kind === 'tick') tone(ctx, 660, 0, 0.1)
      else tone(ctx, 1047, 0, 0.4)
    }
  }
  if (kind !== 'tick' && getRestVibrate() && canVibrate()) navigator.vibrate(kind === 'end' ? [200, 100, 200] : 200)
}
