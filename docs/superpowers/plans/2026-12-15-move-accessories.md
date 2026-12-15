# Move accessories to later sessions: Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Let the user move an accessory exercise from the open session to session+1 or +2 (at most 2 from its original session) and see on the Overview and in the records what moved.

**Architecture:** The cycle stores one list `cycle.moves = [{ id, from, to }]` (session keys like `w1s2`; `from` = original session, `to` = where it is now). Each session's accessory list is computed from its group, minus moved out, plus moved in, plus extras. Rules and operations live in a new `src/moves.js`; the UI only calls them.

**Tech Stack:** React 19, Vite, Vitest (`npm run check` = oxlint + check-texts + vitest), plain CSS, `t()` texts in `src/locales/en-US.js` (reference) and `de.js`.

**Spec:** `docs/superpowers/specs/2026-12-15-move-accessories-design.md`

## Global Constraints

- Accessories only; main lifts are never movable. Extra sessions (`u1`, …) never take part.
- Total distance from the original session is 1 or 2 sessions in plan order (`sessionsOf(cycle)`), target unfinished.
- No data migration: a cycle without `moves` reads as `[]`; `DATA_VERSION` stays 10. New cycles start with `moves: []`.
- Texts in both languages; counts as `{ one, other }` plural objects (`npm run check-texts` enforces parity). Apostrophes in en-US strings are escaped.
- No import cycles: `exercises.js` reads `cycle.moves` itself (`movesOf`, `movedFrom`) and imports nothing from `moves.js` or `session.js`; `moves.js` may import `plan.js`, `exercises.js` and `session.js`; `session.js` imports `movesOf` from `exercises.js` and `movedOut`/`movedIn` from `moves.js` only if that creates no cycle, otherwise inline the filter.
- Commit messages end with `Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>`. An ordinary push bumps the patch version (`npm version patch --no-git-tag-version`); no changelog entry.

## Review Focus

- An exercise with any sets logged (ticked or typed) is not offered for moving.
- A target that already has the exercise (group, extra, or moved in) is not offered.
- Old data without `cycle.moves` works everywhere (backup import, existing cycles).
- Cancelling the source session removes moves out of it but not moves into it; finishing it keeps them.
- An extra session (`u1`) never offers moves; abort-cycle with pending moves doesn't crash.
- Moving on twice keeps `from` and never exceeds 2 from the original.

---

### Task 1: Moves in the data and the session's exercise list

**Files:**
- Create: `src/moves.js`, `test/moves.test.js`
- Modify: `src/exercises.js` (`sessionEntry`), `src/session.js` (`draftSecondaries`), `src/newData.js` (`moves: []`)

**Interfaces:**
- Produces in `src/exercises.js`: `movesOf(cycle): {id, from, to}[]` (`cycle.moves ?? []`); `movedFrom(cycle, plan, id): string|null` (the original session key if `id` is moved into `plan`, else null). `sessionEntry` falls back to the group entry of the *original* session's group (`sessionsOf(cycle).find(p => p.key === from).group`) for a moved-in exercise.
- Produces in `src/moves.js`: `movedOut(cycle, plan): {id, from, to}[]` (moves with `from === plan.key`); `movedIn(cycle, plan): {id, from, to}[]` (`to === plan.key`).
- `draftSecondaries(state, cycle, plan)` (session.js) returns: group ids not in `movedOut(cycle, plan)`, then moved-in ids, then extras, then already-logged ones (existing order logic).

- [ ] **Step 1: Write failing tests** in `test/moves.test.js` using `initialState('2026-12-01', { squat: 100, bench: 80, deadlift: 120 })` and a helper that puts an exercise into the group of session 1.1 (`state.groups[cycle.program][plan.group] = [{ id: 'row', sets: 3, reps: 10, weight: 40, rest: 90 }]`; use ids that exist in the catalog or add one). Tests: `draftSecondaries` of the source omits a moved-out id; of the target contains it after the group's ids; `sessionEntry(state, cycle, target, id)` returns the source group's entry (sets 3, reps 10, weight 40); a cycle with `moves` undefined behaves as no moves.
- [ ] **Step 2: Run** `npx vitest run test/moves.test.js`; expected: FAIL (missing exports).
- [ ] **Step 3: Implement** the interfaces above; add `moves: [] // { id, from, to }: accessories moved to a later session (see moves.js)` to `newCycle`.
- [ ] **Step 4: Run** `npx vitest run`; expected: all pass.
- [ ] **Step 5: Commit** "Moves: data and the session's exercise list".

### Task 2: Rules and operations

**Files:**
- Modify: `src/moves.js`, `src/session.js` (`cancelSession`), `test/moves.test.js`

**Interfaces:**
- `hasLogged(cycle, plan, id): boolean` — any key in `cycle.logs` starting with `${plan.key}:${secondaryKey(id)}:` whose log has `done` or non-null `w`/`r`. (Import `secondaryKey` from `session.js` only if no import cycle results; otherwise inline `+${id}` and note it.)
- `moveTargets(state, cycle, plan, id): plan[]` — empty for `plan.unplanned`, for an exercise not in the session's accessory list, for a logged exercise, or when `plan` is not the open session; else the unfinished sessions strictly after `plan` in `sessionsOf(cycle)` and within 2 of the exercise's original session, whose accessory list does not already contain `id`.
- `moveExercise(cycle, plan, id, toKey): void` (mutates) — sets or replaces the entry for `id` (`from` = existing entry's `from` else `plan.key`; `to` = `toKey`); creates `cycle.moves` when missing.
- `undoMove(cycle, id, fromKey): void` — removes the entry; allowed to be called only while the source is unfinished (callers check `isFinished`).
- `cancelSession(cycle, plan)` in session.js: `clearDraft` plus removal of moves with `from === plan.key` (finishing uses `clearDraft` only and keeps them). Check the call sites of `cancelSession` and `abortCycle` still work.

- [ ] **Step 1: Write failing tests**: targets for an open 1.1 are exactly 1.2 and 1.3; none when a set is ticked; none for `u1`; a target already holding the id is skipped (put the same id in 1.2's group); `moveExercise` 1.1→1.2 then 1.2→1.3 gives one entry `{from:'w1s1', to:'w1s3'}`, and 1.2→1.4 from that is refused by `moveTargets` (1.4 is 3 away); `undoMove` removes it; `cancelSession` drops moves out of the session but keeps moves into it; `finishSession` keeps both.
- [ ] **Step 2: Run** `npx vitest run test/moves.test.js`; expected: FAIL.
- [ ] **Step 3: Implement** as specified.
- [ ] **Step 4: Run** `npm run check`; expected: pass.
- [ ] **Step 5: Commit** "Moves: rules and operations".

### Task 3: Records

**Files:**
- Modify: `src/session.js` (`buildRecord`), `test/moves.test.js`

**Interfaces:**
- Record of the source gains `movedOut: [{ exerciseId, name, to }]` (omitted when empty). A moved-in entry of the target gains `movedFrom: <original session key>`. Everything else in the record is unchanged.

- [ ] **Step 1: Write failing tests**: after moving 1.1→1.2 and finishing 1.1, its record has `movedOut` with the exercise id and `to: 'w1s2'` and no entry for it; after logging and finishing 1.2, its entry for the exercise has `movedFrom: 'w1s1'`, a prescription from 1.1's group, and `exerciseHistory(state, id)` lists it once, dated with 1.2's finish date.
- [ ] **Step 2: Run** the file; expected: FAIL.
- [ ] **Step 3: Implement** in `buildRecord`.
- [ ] **Step 4: Run** `npm run check`; expected: pass.
- [ ] **Step 5: Commit** "Moves: records say where an exercise went and came from".

### Task 4: Session screen

**Files:**
- Modify: `src/components/SetsDialog.jsx`, `src/components/SetsCard.jsx` (pass-through), `src/screens/Session.jsx`, `src/App.css`, `src/locales/en-US.js`, `src/locales/de.js`

**Interfaces:**
- `SetsDialog`/`SetsCard` get an optional prop `moves: [{ label, onMove }]`; the dialog renders one button per entry in its button row next to "Remove exercise" (only while the sets dialog is open, so only for the open session).
- `SecondaryBlock` computes `moveTargets(state, cycle, plan, id)` (open sessions only) and passes `moves` labelled `t('session.moveTo', { session: sessionName(target) })` ("Move to Session 1.3" / de "Verschieben nach Session 1.3"), `onMove = () => updateCycle((c) => moveExercise(c, plan, id, target.key))`.
- A moved-in exercise's card shows a muted line `session.movedFrom` ("moved from Session 1.2" / de "verschoben von Session 1.2"), also in `Preview`.
- `Draft` and `Preview` list `movedOut(cycle, plan)` as a muted line each: `session.movedTo` ("{name} moved to Session 1.3" / de "{name} verschoben nach Session 1.3") with an "Undo" link button (`common.undo` if it exists, else add `session.undoMove` "Undo"/"Rückgängig") calling `undoMove`; no Undo once the source is finished (a finished session is not shown by this screen, so nothing extra is needed).

- [ ] **Step 1: Implement** the above; reuse the existing `link` button styling and `muted small` text.
- [ ] **Step 2: Run** `npm run check`; expected: pass (check-texts parity included).
- [ ] **Step 3: Verify in the browser pane** at 393×852 (`preview_start`; reset the viewport to `desktop` afterwards): start a test cycle (1RMs 100/80/120, add an accessory to group A), open Session 1.1, move an exercise to 1.2: it leaves 1.1 with the "moved to" line, shows in 1.2 with "moved from"; Undo restores it; with a set ticked the move buttons are absent; no console errors.
- [ ] **Step 4: Commit** "Moves: move and undo in the session screen".

### Task 5: Overview markers and finished sessions

**Files:**
- Modify: `src/screens/Plan.jsx`, `src/App.css`, `src/components/FinishedSession.jsx`, locales (both), `test/moves.test.js` if a helper is added

**Interfaces:**
- Plan dots: a session with `movedOut(cycle, plan).length` gets `data-moved="out"`, with `movedIn(...)` `data-moved="in"` (both: `"both"`); a small "−"/"+" mark drawn with CSS on the dot, and the dot's `aria-label` gets `t('plan.sessionMoved', { session, count })` plural ("{session}: {count} exercise moved" / "…moved" other; de both forms) appended. The marker must stay legible with the done/partial/next dot styles.
- `FinishedSession`: for `record.movedOut` a muted line per entry `session.movedTo` (needs the target's name: derive from the key via `parseKey` and `sessionName`); for entries with `movedFrom` a muted line `session.movedFrom` under the exercise name.

- [ ] **Step 1: Implement** the above.
- [ ] **Step 2: Run** `npm run check`; expected: pass.
- [ ] **Step 3: Verify in the browser pane** (393×852): after a move the Overview shows "−" on 1.1 and "+" on 1.2; finishing 1.1 and opening it from the Overview/History shows "moved to Session 1.2"; take screenshots for the user to review the look; adjust the marker design to their notes.
- [ ] **Step 4: Commit** "Moves: Overview markers and finished sessions".

### Task 6: Wrap-up

- [ ] **Step 1:** `npm run check`; expected: oxlint clean, texts ok, all tests pass.
- [ ] **Step 2:** `npm version patch --no-git-tag-version`, commit "0.48.3 …" (or the next patch), `git pull --rebase`, `git push`, watch the deploy run (`gh run watch <id> --exit-status`), curl `https://mrnh.github.io/training-cycle-app-react/release.json` to confirm the version.
