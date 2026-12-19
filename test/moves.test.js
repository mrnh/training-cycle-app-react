import { describe, expect, it } from 'vitest'
import { sessionEntry } from '../src/exercises'
import { canUndoRecordMove, deleteImpact, deleteRecord, movedIn, movedOut, moveExercise, moveFromRecord, moveTargets, recordMoveTargets, undoMove, undoRecordMove } from '../src/moves'
import { exerciseHistory } from '../src/history'
import { initialState } from '../src/newData'
import { sessionsOf, unplannedPlan } from '../src/plan'
import { cancelSession, draftSecondaries, draftSlots, finishSession, secondaryKey, setKey, startSession } from '../src/session'

/** A fresh cycle with "dips" in group A (session 1.1) and "pullups" in group B (1.2). */
function fresh() {
  const state = initialState('2026-12-01', { squat: 100, bench: 80, deadlift: 120 })
  const cycle = state.cycles[0]
  const [s1, s2, s3, s4] = sessionsOf(cycle)
  state.groups[cycle.program][s1.group] = [{ id: 'dips', sets: 3, reps: 10, weight: 40, rest: 90 }]
  state.groups[cycle.program][s2.group] = [{ id: 'pullups', sets: 4, reps: 6, weight: 0, rest: 90 }]
  return { state, cycle, s1, s2, s3, s4 }
}

describe('moves: the exercise list of a session', () => {
  it('leaves a moved-out exercise out and puts it into the target after the group', () => {
    const { state, cycle, s1, s2 } = fresh()
    expect(draftSecondaries(state, cycle, s1)).toEqual(['dips'])
    cycle.moves = [{ id: 'dips', from: s1.key, to: s2.key }]
    expect(draftSecondaries(state, cycle, s1)).toEqual([])
    expect(draftSecondaries(state, cycle, s2)).toEqual(['pullups', 'dips'])
    expect(movedOut(cycle, s1)).toEqual(cycle.moves)
    expect(movedIn(cycle, s2)).toEqual(cycle.moves)
    expect(movedIn(cycle, s1)).toEqual([])
  })

  it('prescribes a moved-in exercise as its original session does', () => {
    const { state, cycle, s1, s2 } = fresh()
    cycle.moves = [{ id: 'dips', from: s1.key, to: s2.key }]
    expect(sessionEntry(state, cycle, s2, 'dips')).toMatchObject({ sets: 3, reps: 10, weight: 40 })
  })

  it('reads a cycle without moves as having none', () => {
    const { state, cycle, s1, s2 } = fresh()
    delete cycle.moves
    expect(draftSecondaries(state, cycle, s1)).toEqual(['dips'])
    expect(draftSecondaries(state, cycle, s2)).toEqual(['pullups'])
    expect(movedOut(cycle, s1)).toEqual([])
    expect(sessionEntry(state, cycle, s2, 'dips')).toBe(null)
  })
})

describe('moves: rules and operations', () => {
  const open = (state, cycle, plan) => startSession(state, cycle, plan, new Date('2026-12-02T10:00:00Z'))
  const keys = (plans) => plans.map((p) => p.key)

  it('offers the next two unfinished sessions of the open session', () => {
    const { state, cycle, s1, s2, s3 } = fresh()
    expect(moveTargets(state, cycle, s1, 'dips')).toEqual([]) // not open yet
    open(state, cycle, s1)
    expect(keys(moveTargets(state, cycle, s1, 'dips'))).toEqual([s2.key, s3.key])
  })

  it('offers nothing for a logged exercise, a main lift, an unknown exercise or an extra session', () => {
    const { state, cycle, s1 } = fresh()
    open(state, cycle, s1)
    cycle.logs[setKey(s1.key, secondaryKey('dips'), 0)] = { w: 40, r: null, done: false }
    expect(moveTargets(state, cycle, s1, 'dips')).toEqual([])
    cycle.logs = {}
    expect(moveTargets(state, cycle, s1, 'squat')).toEqual([])
    expect(moveTargets(state, cycle, s1, 'nordic-curls')).toEqual([])
    const extra = unplannedPlan('u1')
    startSession(state, cycle, extra)
    expect(moveTargets(state, cycle, extra, 'dips')).toEqual([])
  })

  it('skips a target that already has the exercise', () => {
    const { state, cycle, s1, s2, s3 } = fresh()
    state.groups[cycle.program][s2.group].push({ id: 'dips', sets: 2, reps: 5, weight: 0, rest: 60 })
    open(state, cycle, s1)
    expect(keys(moveTargets(state, cycle, s1, 'dips'))).toEqual([s3.key])
    cycle.extras = { [s3.key]: [{ id: 'dips', sets: 2, reps: 5, weight: 0, rest: 60 }] }
    expect(moveTargets(state, cycle, s1, 'dips')).toEqual([])
  })

  it('skips finished sessions', () => {
    const { state, cycle, s1, s2, s3 } = fresh()
    cycle.finished[s2.key] = { finishedAt: '2026-12-02', entries: [] }
    open(state, cycle, s1)
    expect(keys(moveTargets(state, cycle, s1, 'dips'))).toEqual([s3.key])
  })

  it('keeps one entry when moved on, and never goes further than two from the original', () => {
    const { state, cycle, s1, s2, s3, s4 } = fresh()
    open(state, cycle, s1)
    moveExercise(cycle, s1, 'dips', s2.key)
    expect(cycle.moves).toEqual([{ id: 'dips', from: s1.key, to: s2.key }])
    open(state, cycle, s2)
    expect(keys(moveTargets(state, cycle, s2, 'dips'))).toEqual([s3.key])
    moveExercise(cycle, s2, 'dips', s3.key)
    expect(cycle.moves).toEqual([{ id: 'dips', from: s1.key, to: s3.key }])
    open(state, cycle, s3)
    expect(moveTargets(state, cycle, s3, 'dips')).toEqual([])
    expect(s4).toBeTruthy()
  })

  it('undoes a move', () => {
    const { state, cycle, s1, s2 } = fresh()
    open(state, cycle, s1)
    moveExercise(cycle, s1, 'dips', s2.key)
    undoMove(cycle, 'dips', s1.key)
    expect(cycle.moves).toEqual([])
    expect(draftSecondaries(state, cycle, s1)).toEqual(['dips'])
  })

  it('drops the moves out of a cancelled session, not the moves into it', () => {
    const { state, cycle, s1, s2, s3 } = fresh()
    cycle.moves = [{ id: 'dips', from: s1.key, to: s2.key }, { id: 'curl', from: s1.key, to: s3.key }, { id: 'rows', from: s1.key, to: s2.key }]
    open(state, cycle, s2)
    cancelSession(cycle, s2)
    expect(cycle.moves).toHaveLength(3)
    open(state, cycle, s1)
    cancelSession(cycle, s1)
    expect(cycle.moves).toEqual([])
  })

  it('keeps the moves when the session is finished', () => {
    const { state, cycle, s1, s2 } = fresh()
    open(state, cycle, s1)
    moveExercise(cycle, s1, 'dips', s2.key)
    finishSession(state, cycle, s1, '2026-12-02')
    expect(cycle.moves).toHaveLength(1)
  })
})

describe('moves: records', () => {
  it('say where an exercise went and where it came from', () => {
    const { state, cycle, s1, s2 } = fresh()
    startSession(state, cycle, s1, new Date('2026-12-02T10:00:00Z'))
    moveExercise(cycle, s1, 'dips', s2.key)
    finishSession(state, cycle, s1, '2026-12-02')
    const first = cycle.finished[s1.key]
    expect(first.movedOut).toEqual([{ exerciseId: 'dips', name: 'Dips', to: s2.key, prescription: { sets: 3, reps: 10, weight: 40 } }])
    expect(first.entries.some((e) => e.exerciseId === 'dips')).toBe(false)

    startSession(state, cycle, s2, new Date('2026-12-04T10:00:00Z'))
    cycle.logs[setKey(s2.key, secondaryKey('dips'), 0)] = { w: 40, r: 10, done: true }
    finishSession(state, cycle, s2, '2026-12-04')
    const entry = cycle.finished[s2.key].entries.find((e) => e.exerciseId === 'dips')
    expect(entry).toMatchObject({ kind: 'secondary', movedFrom: s1.key, prescription: { sets: 3, reps: 10, weight: 40 } })
    expect(cycle.finished[s2.key].movedOut).toBeUndefined()
    const history = exerciseHistory(state, 'dips')
    expect(history).toHaveLength(1)
    expect(history[0].date).toBe('2026-12-04')
  })
})

describe('moves: findings of the review', () => {
  const open = (state, cycle, plan) => startSession(state, cycle, plan, new Date('2026-12-02T10:00:00Z'))

  it('does not move an exercise with a comment, and drops a changed set count when moving', () => {
    const { state, cycle, s1, s2 } = fresh()
    open(state, cycle, s1)
    cycle.notes[`${s1.key}:${secondaryKey('dips')}`] = 'shoulder hurts'
    expect(moveTargets(state, cycle, s1, 'dips')).toEqual([])
    delete cycle.notes[`${s1.key}:${secondaryKey('dips')}`]
    cycle.setCounts[`${s1.key}:${secondaryKey('dips')}`] = 4 // sets dialog saved without values
    expect(moveTargets(state, cycle, s1, 'dips')).toHaveLength(2)
    moveExercise(cycle, s1, 'dips', s2.key)
    expect(draftSecondaries(state, cycle, s1)).toEqual([])
    expect(draftSecondaries(state, cycle, s2)).toEqual(['pullups', 'dips'])
  })

  it('does not move an exercise that was added to the session', () => {
    const { state, cycle, s1 } = fresh()
    open(state, cycle, s1)
    cycle.extras = { [s1.key]: [{ id: 'v-ups', sets: 3, reps: 10, weight: 0, rest: 60 }] }
    expect(moveTargets(state, cycle, s1, 'v-ups')).toEqual([])
  })

  it('can move an exercise again in a later week after an earlier move', () => {
    const { state, cycle, s1, s2, s4 } = fresh()
    state.groups[cycle.program][s4.group] = [{ id: 'dips', sets: 3, reps: 10, weight: 40, rest: 90 }]
    open(state, cycle, s1)
    moveExercise(cycle, s1, 'dips', s2.key)
    open(state, cycle, s2) // finishes 1.1
    open(state, cycle, s4) // finishes 1.2
    const [, , , , w2s2] = sessionsOf(cycle)
    expect(moveTargets(state, cycle, s4, 'dips').map((p) => p.key)).toContain(w2s2.key)
    moveExercise(cycle, s4, 'dips', w2s2.key)
    expect(cycle.moves).toEqual([{ id: 'dips', from: s1.key, to: s2.key }, { id: 'dips', from: s4.key, to: w2s2.key }])
    undoMove(cycle, 'dips', s4.key)
    expect(cycle.moves).toEqual([{ id: 'dips', from: s1.key, to: s2.key }])
  })
})

describe('moves: slots of a session', () => {
  it('keep a moved-away exercise in its place in the group, flagged, then the added ones', () => {
    const { state, cycle, s1, s2 } = fresh()
    state.groups[cycle.program][s1.group].push({ id: 'v-ups', sets: 3, reps: 10, weight: 0, rest: 60 })
    cycle.extras = { [s1.key]: [{ id: 'tuck-ups', sets: 3, reps: 10, weight: 0, rest: 60 }] }
    cycle.moves = [{ id: 'dips', from: s1.key, to: s2.key }]
    expect(draftSlots(state, cycle, s1)).toEqual([
      { id: 'dips', away: true },
      { id: 'v-ups', away: false },
      { id: 'tuck-ups', away: false },
    ])
    expect(draftSlots(state, cycle, s2)).toEqual([{ id: 'pullups', away: false }, { id: 'dips', away: false }])
  })
})

describe('moves: from a finished session', () => {
  /** Session 1.1 finished with dips not done (and one set of nothing else). */
  function finishedFirst() {
    const f = fresh()
    startSession(f.state, f.cycle, f.s1, new Date('2026-12-02T10:00:00Z'))
    finishSession(f.state, f.cycle, f.s1, '2026-12-02')
    return { ...f, entry: f.cycle.finished[f.s1.key].entries.find((e) => e.exerciseId === 'dips') }
  }

  it('offers the next two unfinished sessions for an exercise not done, nothing for others', () => {
    const { state, cycle, s1, s2, s3, entry } = finishedFirst()
    expect(recordMoveTargets(state, cycle, s1, entry).map((p) => p.key)).toEqual([s2.key, s3.key])
    expect(recordMoveTargets(state, cycle, s1, { ...entry, sets: [{ w: 0, r: 10, done: true }] })).toEqual([])
    expect(recordMoveTargets(state, cycle, s1, { ...entry, added: true })).toEqual([])
    expect(recordMoveTargets(state, cycle, s1, { ...entry, note: 'hurts' })).toEqual([])
    expect(recordMoveTargets(state, cycle, s1, { ...entry, kind: 'main' })).toEqual([])
  })

  it('moves the exercise out of the record into the later session', () => {
    const { state, cycle, s1, s2, entry } = finishedFirst()
    moveFromRecord(cycle, s1, 'dips', s2.key)
    const rec = cycle.finished[s1.key]
    expect(rec.entries.some((e) => e.exerciseId === 'dips')).toBe(false)
    expect(rec.movedOut).toEqual([{ exerciseId: 'dips', name: 'Dips', to: s2.key, prescription: entry.prescription }])
    expect(draftSecondaries(state, cycle, s2)).toEqual(['pullups', 'dips'])
  })

  it('keeps the origin record pointing at where the exercise is, when it is moved on', () => {
    const { state, cycle, s1, s2, s3 } = finishedFirst()
    moveFromRecord(cycle, s1, 'dips', s2.key)
    startSession(state, cycle, s2, new Date('2026-12-04T10:00:00Z'))
    finishSession(state, cycle, s2, '2026-12-04')
    const moved = cycle.finished[s2.key].entries.find((e) => e.exerciseId === 'dips')
    expect(recordMoveTargets(state, cycle, s2, moved).map((p) => p.key)).toEqual([s3.key])
    moveFromRecord(cycle, s2, 'dips', s3.key)
    expect(cycle.finished[s2.key].entries.some((e) => e.exerciseId === 'dips')).toBe(false)
    expect(cycle.finished[s2.key].movedOut).toBeUndefined()
    expect(cycle.finished[s1.key].movedOut[0].to).toBe(s3.key)
    expect(cycle.moves).toEqual([{ id: 'dips', from: s1.key, to: s3.key }])
  })

  it('can be undone while the later session has nothing logged for it', () => {
    const { state, cycle, s1, s2, entry } = finishedFirst()
    moveFromRecord(cycle, s1, 'dips', s2.key)
    expect(canUndoRecordMove(cycle, s1, 'dips')).toBe(true)
    undoRecordMove(cycle, s1, 'dips')
    const rec = cycle.finished[s1.key]
    expect(rec.movedOut).toBeUndefined()
    expect(rec.entries.find((e) => e.exerciseId === 'dips')).toMatchObject({ kind: 'secondary', name: 'Dips', prescription: entry.prescription, sets: [] })
    expect(cycle.moves).toEqual([])
    moveFromRecord(cycle, s1, 'dips', s2.key)
    startSession(state, cycle, s2, new Date('2026-12-04T10:00:00Z'))
    cycle.logs[setKey(s2.key, secondaryKey('dips'), 0)] = { w: 40, r: 10, done: true }
    expect(canUndoRecordMove(cycle, s1, 'dips')).toBe(false)
    finishSession(state, cycle, s2, '2026-12-04')
    expect(canUndoRecordMove(cycle, s1, 'dips')).toBe(false)
  })
})

describe('moves: deleting a finished session', () => {
  const finish = (state, cycle, plan, tick = []) => {
    startSession(state, cycle, plan, new Date('2026-12-02T10:00:00Z'))
    for (const id of tick) cycle.logs[setKey(plan.key, secondaryKey(id), 0)] = { w: 40, r: 10, done: true }
    finishSession(state, cycle, plan, '2026-12-02')
  }

  it('removes the record, so the session is open for doing again', () => {
    const { state, cycle, s1 } = fresh()
    finish(state, cycle, s1, ['dips'])
    deleteRecord(cycle, s1)
    expect(cycle.finished[s1.key]).toBeUndefined()
    expect(draftSecondaries(state, cycle, s1)).toEqual(['dips'])
  })

  it('deletes an extra session too', () => {
    const { state, cycle } = fresh()
    const u1 = unplannedPlan('u1')
    startSession(state, cycle, u1)
    finishSession(state, cycle, u1, '2026-12-02')
    deleteRecord(cycle, u1)
    expect(cycle.finished.u1).toBeUndefined()
  })

  it('undoes the moves out of it while the later session has nothing logged for them', () => {
    const { state, cycle, s1, s2 } = fresh()
    finish(state, cycle, s1)
    moveFromRecord(cycle, s1, 'dips', s2.key)
    expect(deleteImpact(cycle, s1)).toBe(0)
    deleteRecord(cycle, s1)
    expect(cycle.moves).toEqual([])
    expect(draftSecondaries(state, cycle, s1)).toEqual(['dips'])
    expect(draftSecondaries(state, cycle, s2)).toEqual(['pullups'])
  })

  it('drops the not-done entry of a moved exercise from a later finished session, and keeps one that was done', () => {
    const { state, cycle, s1, s2 } = fresh()
    finish(state, cycle, s1)
    moveFromRecord(cycle, s1, 'dips', s2.key)
    finish(state, cycle, s2) // dips moved in, nothing ticked
    expect(deleteImpact(cycle, s1)).toBe(0)
    deleteRecord(cycle, s1)
    expect(cycle.finished[s2.key].entries.some((e) => e.exerciseId === 'dips')).toBe(false)
    expect(cycle.moves).toEqual([])

    const b = fresh()
    finish(b.state, b.cycle, b.s1)
    moveFromRecord(b.cycle, b.s1, 'dips', b.s2.key)
    finish(b.state, b.cycle, b.s2, ['dips']) // done there
    expect(deleteImpact(b.cycle, b.s1)).toBe(1)
    deleteRecord(b.cycle, b.s1)
    expect(b.cycle.finished[b.s2.key].entries.some((e) => e.exerciseId === 'dips')).toBe(true)
    expect(b.cycle.moves).toEqual([{ id: 'dips', from: b.s1.key, to: b.s2.key }]) // the work stays where it was done
  })

  it('puts an exercise moved into it back into the finished session it came from, not done', () => {
    const { state, cycle, s1, s2 } = fresh()
    finish(state, cycle, s1)
    moveFromRecord(cycle, s1, 'dips', s2.key)
    finish(state, cycle, s2, ['dips'])
    deleteRecord(cycle, s2)
    expect(cycle.moves).toEqual([])
    expect(cycle.finished[s1.key].movedOut).toBeUndefined()
    expect(cycle.finished[s1.key].entries.find((e) => e.exerciseId === 'dips')).toMatchObject({ sets: [] })
  })

  it('puts an exercise moved into it back into the session it came from when that is not finished', () => {
    const { state, cycle, s1, s2 } = fresh()
    cycle.moves = [{ id: 'dips', from: s1.key, to: s2.key }]
    finish(state, cycle, s2, ['dips'])
    deleteRecord(cycle, s2)
    expect(cycle.moves).toEqual([])
    expect(draftSecondaries(state, cycle, s1)).toEqual(['dips'])
  })
})
