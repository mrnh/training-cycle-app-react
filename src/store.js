import { setDateFormat, setRounding, setRoundingMode, setUnit } from './program'
import { useSyncExternalStore } from 'react'
import { setLanguage } from './i18n'
import { get, set, del } from 'idb-keyval'
import { DATA_VERSION, migrate } from './migrations'
import { initialState, newCycle } from './newData'

export { DATA_VERSION, migrate, initialState, newCycle }

// All app data lives in one object in IndexedDB. Every change is saved immediately.
const KEY = 'training-plan'
// Untouched copy of the data from before an upgrade, kept in case a conversion goes wrong
const BACKUP_KEY = (v) => `training-plan-before-v${v}`

let state // undefined = still loading, null = no data yet (first launch)
const listeners = new Set()
const emit = () => {
  setUnit(state?.unit)
  setLanguage(state?.language)
  setDateFormat(state?.dateFormat)
  setRounding(state?.rounding)
  setRoundingMode(state?.roundingMode)
  listeners.forEach((l) => l())
}

get(KEY)
  .then(async (v) => {
    if (!v) return (state = null)
    const upgraded = migrate(v)
    if (!upgraded) throw new Error(`Unknown data version ${v.version}`)
    if (upgraded !== v) {
      await set(BACKUP_KEY(upgraded.version), v)
      await set(KEY, upgraded)
    }
    state = upgraded
  })
  .catch((e) => {
    console.error('Could not load data', e)
    state = null
  })
  .finally(emit)

const subscribe = (l) => {
  listeners.add(l)
  return () => listeners.delete(l)
}

export const useStore = () => useSyncExternalStore(subscribe, () => state)

export function replaceState(next) {
  state = next
  emit()
  const save = next === null ? del(KEY) : set(KEY, next)
  save.catch((e) => console.error('Could not save data', e))
}

/** Apply a mutation to a copy of the state and save it. */
export function update(mutate) {
  const draft = structuredClone(state)
  mutate(draft)
  replaceState(draft)
}

export const currentCycle = (s) => s.cycles[s.cycles.length - 1]

/** Mutate the current cycle. */
export const updateCycle = (mutate) => update((d) => mutate(currentCycle(d), d))

