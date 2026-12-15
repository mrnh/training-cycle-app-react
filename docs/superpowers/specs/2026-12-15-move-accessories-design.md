# Moving accessory exercises to a later session

## Intent
Some days a workout can't be finished as planned. The user wants to push single accessory
exercises to one of the next two sessions and still see, on the Overview, how the week went.

## Goals
- Move an accessory exercise from the open session to session+1 or session+2 in a couple of taps.
- The exercise shows up in the target session with its original prescription and logs there.
- The Overview shows that a session has exercises moved out or in; nothing disappears silently.
- History stays complete: the source record says "moved to 1.3", the target record "from 1.2".

## Non-goals
- Main lifts (percentage plan, retest, next cycle's 1RMs). Maybe later.
- Moving further than +2, a free "later" pool, moving from already finished sessions.
- Splitting an exercise (some sets here, some there).

## Anti-goals
- An exercise in two sessions at once, or in none.
- Moves that change the plan for future cycles (groups stay untouched).

## Approaches considered
- A. Reuse the added-exercise list (extras) plus a "hidden" mark: least code, but the fact lives
  in two places that must stay in sync.
- **B. One list of moves (chosen):** `cycle.moves = [{ id, from, to }]` (session keys). Session
  exercise lists are computed from group, minus moved out, plus moved in, plus extras. Undo and
  re-move edit one entry.
- C. A "later" pool: flexible, but breaks the +2 limit and leaves items without a session.

## Design (B)
- **Data:** `cycle.moves` (new cycles start with `[]`; a missing field reads as `[]`). It travels
  with the cycle in backups.
- **Exercise list:** `draftSecondaries` = group ids not moved out of this session, then ids moved
  in, then extras and anything already logged. `sessionEntry` finds a moved-in exercise's
  prescription in the group of its original session (`from`).
- **Moving:** an accessory row of the open session gets a "Move to…" action offering session+1
  and session+2 (counted from the exercise's *original* session, so a total of 2 at most).
  Re-moving a moved-in exercise replaces its entry (`from` stays the original).
- **Eligible when:** no sets logged for the exercise, the target exists and is unfinished, the
  target doesn't already have that exercise (group, extra or moved in).
- **Undo:** the source session shows a line "<exercise> moved to 1.3 · Undo" until it is
  finished. In the target, a moved-in row says "from 1.2" and offers "Move on".
- **Finishing:** the source record omits the exercise and lists `movedOut: [{ exerciseId, name,
  to }]`; the target's entry carries `movedFrom: key`. Exercise history uses the day it was done.
- **Cancelling a session** (discarding its draft) removes moves *out of* it; moves *into* it stay.
- **Overview:** each session shows a small marker when exercises moved out ("−") or in ("+");
  tapping the session lists them ("2 exercises moved to 1.3"). Exact look is decided on screen,
  with the user reviewing screenshots in the pane.
- **Texts:** en-US and de, plural forms where counts appear (checked by `check-texts`).
- **Tests:** pure functions (list computation, eligibility, re-move, cancel, record fields).

## My calls (not discussed yet)
- The +2 limit is measured from the original session.
- A target that already has the exercise is not offered.
- Undo only while the source is unfinished; afterwards only "Move on".
- Cancel removes moves out of the cancelled session.
