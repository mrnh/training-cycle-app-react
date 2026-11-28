import { DEFAULT_CATALOG, DEFAULT_PRESCRIPTION } from './exercises'
import { DEFAULT_PRIMARIES, sessionsOf } from './plan'
import { finishSession, secondaryKey, sessionProgress } from './session'

// Stored data and backups carry a version; migrate() brings older ones up to this one, step by step.
export const DATA_VERSION = 10
// Before v8 there was one program and its three groups, stored directly in data.groups
const LEGACY_GROUPS = ['A', 'B', 'C']

/**
 * Bring stored data or a backup up to the current version. Returns the same object when
 * nothing changed, and null for data this app can't read.
 */
export function migrate(data) {
  if (!data || !Array.isArray(data.cycles) || !data.cycles.length) return null
  if (data.version === 1) {
    // v1: secondary exercises carried their own group; squat/bench/deadlift were built in.
    const secondary = data.secondary.filter((e) => !DEFAULT_PRIMARIES.includes(e.id))
    const ids = new Set(secondary.map((e) => e.id))
    // Secondary sets, notes and set counts move to their own "+id" key
    const rekey = (obj = {}) =>
      Object.fromEntries(
        Object.entries(obj).map(([k, v]) => {
          const parts = k.split(':')
          if (ids.has(parts[1])) parts[1] = secondaryKey(parts[1])
          return [parts.join(':'), v]
        }),
      )
    data = {
      version: 2,
      // Only the main lifts were built in at v1; later defaults are added by the v5 step
      catalog: [...DEFAULT_CATALOG.filter((e) => DEFAULT_PRIMARIES.includes(e.id)).map((e) => ({ ...e })), ...secondary.map(({ id, name }) => ({ id, name }))],
      groups: Object.fromEntries(LEGACY_GROUPS.map((g) => [g, secondary.filter((e) => e.group === g).map((e) => e.id)])),
      cycles: data.cycles.map((c) => ({
        ...c,
        primaries: [...DEFAULT_PRIMARIES],
        logs: rekey(c.logs),
        notes: rekey(c.notes),
        setCounts: rekey(c.setCounts),
      })),
    }
  }
  if (data.version === 2) {
    // v3: finished sessions become permanent records. Sessions whose main-lift sets were all
    // ticked count as finished (date unknown); everything else stays a draft.
    const next = structuredClone(data)
    next.version = 3
    for (const c of next.cycles) {
      c.finished = {}
      for (const plan of sessionsOf(c)) {
        if (sessionProgress(c, plan).complete) finishSession(next, c, plan, null)
      }
    }
    data = next
  }
  if (data.version === 3) {
    // v4: only one session is open at a time (cycle.active). Drafts from before were test data
    // and are dropped; finished sessions stay.
    data = {
      ...data,
      version: 4,
      cycles: data.cycles.map((c) => ({ ...c, logs: {}, notes: {}, setCounts: {}, active: null })),
    }
  }
  if (data.version === 4) {
    // v5: more default exercises. Added to the catalog unless one with the same name exists.
    const names = new Set(data.catalog.map((e) => e.name.trim().toLowerCase()))
    const ids = new Set(data.catalog.map((e) => e.id))
    const added = DEFAULT_CATALOG.filter((e) => !ids.has(e.id) && !names.has(e.name.toLowerCase()))
    data = { ...data, version: 5, catalog: [...data.catalog, ...added.map((e) => ({ ...e }))] }
  }
  if (data.version === 5) {
    // v6: group entries carry a prescription and a rest interval instead of a bare exercise id
    data = {
      ...data,
      version: 6,
      groups: Object.fromEntries(LEGACY_GROUPS.map((g) => [g, (data.groups[g] ?? []).map((id) => ({ id, ...DEFAULT_PRESCRIPTION }))])),
    }
  }
  if (data.version === 6) {
    // v7: finished main lifts store every set ({ w, r, done }) and their prescription, like
    // accessory work, instead of one weight and a list of ticks
    const mainEntry = (e) =>
      e.kind !== 'main' || !Array.isArray(e.done)
        ? e
        : {
            kind: 'main', exerciseId: e.exerciseId, name: e.name, pct: e.pct, retest: e.retest,
            prescription: { sets: e.sets, reps: e.reps, weight: e.planned },
            sets: e.done.map((done) => ({ w: e.weight, r: e.reps, done })),
            rest: e.rest, note: e.note,
          }
    data = {
      ...data,
      version: 7,
      cycles: data.cycles.map((c) => ({
        ...c,
        finished: Object.fromEntries(Object.entries(c.finished).map(([k, rec]) => [k, { ...rec, entries: rec.entries.map(mainEntry) }])),
      })),
    }
  }
  if (data.version === 7) {
    // v8: accessory work is kept per program (there was only the Russian Masters program with 3 lifts)
    data = { ...data, version: 8, groups: { 'russian-masters': data.groups } }
  }
  if (data.version === 8) {
    // v9: the 1-lift program was renamed from russian-masters-1 to russian-squat-1
    const rename = (id) => (id === 'russian-masters-1' ? 'russian-squat-1' : id)
    data = {
      ...data,
      version: 9,
      groups: Object.fromEntries(Object.entries(data.groups).map(([id, lists]) => [rename(id), lists])),
      cycles: data.cycles.map((c) => (c.program ? { ...c, program: rename(c.program) } : c)),
    }
  }
  if (data.version === 9) {
    // v10: 5/3/1 always takes a 1RM; the option trainingMax says whether the weights use 90% of it.
    // The old option tmInput meant a training max was entered, which is the same as using 100% of it.
    const convert = (c) => {
      if (!c.options || !('tmInput' in c.options)) return c
      const { tmInput, ...rest } = c.options
      return { ...c, options: { ...rest, trainingMax: !tmInput } }
    }
    data = { ...data, version: 10, cycles: data.cycles.map(convert) }
  }
  return data.version === DATA_VERSION ? data : null
}
