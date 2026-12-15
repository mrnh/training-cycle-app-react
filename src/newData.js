import { DEFAULT_CATALOG } from './exercises'
import { newId } from './format'
import { DEFAULT_PROGRAM, programById } from './plan'
import { DATA_VERSION } from './migrations'

// What a new cycle and a first-start app state look like (the shape the migrations end at).
export function newCycle(startDate, oneRM, primaries = DEFAULT_PROGRAM.defaultLifts, program = DEFAULT_PROGRAM.id, options) {
  return {
    id: newId(),
    program, // id of the program the cycle follows (programs.js)
    ...(options && { options }), // the program's options chosen at the start (e.g. training days)
    startDate,
    primaries: [...primaries], // catalog ids of the program's main-lift slots; null = empty slot
    oneRM, // catalog id -> kg, fixed for the cycle
    logs: {}, // setKey -> { w, r, done }
    notes: {}, // sessionKey, sessionKey:liftId or sessionKey:+exerciseId -> text
    setCounts: {}, // sessionKey:exerciseId (main) or sessionKey:+exerciseId -> number of sets, when changed
    finished: {}, // sessionKey -> permanent record (see buildRecord in session.js)
    active: null, // the one open session: { key, startedAt }
    rest: {}, // card key (as in notes) -> rest interval in seconds
    timer: null, // the one running rest timer: { card, startedAt }
    extras: {}, // sessionKey -> exercises added during that workout (see sessionExtras)
    moves: [], // accessories moved to a later session: { id, from, to } (see moves.js)
  }
}

export function initialState(startDate, oneRM, primaries = DEFAULT_PROGRAM.defaultLifts, programId = DEFAULT_PROGRAM.id, options) {
  const program = programById(programId)
  return {
    version: DATA_VERSION,
    catalog: DEFAULT_CATALOG.map((e) => ({ ...e })), // [{ id, name }]
    groups: { [program.id]: Object.fromEntries(program.groups.map((g) => [g, []])) }, // program -> group -> ordered [{ id, sets, reps, weight, rest }]
    cycles: [newCycle(startDate, oneRM, primaries, program.id, options)],
  }
}
