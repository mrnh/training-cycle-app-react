# Training Cycle App

A mobile-first React app to help plan and log strength training cycles: pick a program, enter your main lifts
and numbers, and the app calculates you individual plan. During sessions, a simple UI highlights repetitions, weights and rest times. Full history of logged exercises, with progress and PR tracking. As of now, four training programs are included:

- **Russian Masters Program:** 9 weeks, three sessions a week, squat, bench press and deadlift
- **Russian Squat Program:** the same idea for a single lift, 18 sessions in 6 to 9 weeks
- **5/3/1** (Jim Wendler): 4-week blocks for four main lifts (usually squat, bench press, overhead
  press and deadlift), on three or four days a week
- **Smolov Jr:** a 3-week block for one lift (usually bench press), four sessions a week, with weight
  added in weeks 2 and 3 and an optional test week

Programs are plain data (see Development), so more can be added.

- **Programs:** choose a program when you start a cycle, with its options (such as training days
  per week) and a description of its aim and who it suits. The same screen starts every later
  cycle, which can use another program.
- **Overview:** all sessions of the cycle at a glance, with progress
- **Session:** start a session (in any order; a warning shows when earlier ones are unfinished),
  tick sets and log weight and reps; values save instantly, and "Finish session" stores the
  workout permanently. One session is open at a time; starting another finishes it, and "Cancel session" discards the open one without a trace. Each exercise has a rest timer, and exercises can be added for the
  session. In an open session the current exercise stands out and the others are greyed out; "Next
  exercise" appears once its sets are ticked or its timer has run out and moves on to the next one
  (tapping a greyed-out exercise makes it the current one; a finished one is cut down to its name, its
  sets and a comment, and shows everything again when it is current). A tinted bar above the tab bar shows the
  rest timer, the set to do next ("8 @ 20 kg", "5+ @ 46 kg" for a plus set) and a circle to tick it off
- **History:** every finished workout, newest first, with a check per exercise for done as
  prescribed; tap one for its sets and weights, and "Edit" to correct what was logged wrong. Each
  exercise has a progress chart: its best weight, reps or volume (weight × reps) of a set in
  every session, over time
- **Settings:** the current cycle (its program, dates, main lifts and numbers, and the accessory
  work of each group, which belongs to the program), aborting a cycle, the exercise catalog (each
  exercise with its history and personal bests for 1 to 5 reps), kg/lbs, date format and rounding
  of planned weights, language, appearance and app icon, backup export/import and sample data, and an
  optional in-app backup reminder (daily, after every session, weekly or monthly; "Ask me later" or
  "Skip Backup" puts it off)

Programs with a re-test (the two Russian ones) end with a single at 105%, which becomes the 1RM
for the next cycle. 5/3/1 suggests the usual increases for the next cycle instead; it works from a
training max, by default 90% of the 1RM you enter (as Wendler recommends), and shows it next to each
1RM. Smolov Jr has the same single (at 100%) in its optional test week, and suggests an increase without it.

**Use it:** [mrnh.github.io/training-cycle-app-react](https://mrnh.github.io/training-cycle-app-react/)
(published from `main` on every push).

Data is stored locally in the browser (IndexedDB), on each device separately. Use **Export backup** in Settings to keep a copy.

### Install on your phone

The app is a PWA: it can be added to the home screen and then works offline, full screen and
with its own icon.

- **iPhone (Safari):** Share → *Add to Home Screen*.
- **Android (Chrome):** menu → *Install app* (or *Add to Home screen*).

On iPhone the installed app has **its own storage, separate from Safari**, so it starts empty.
Move your data once: in Safari, Settings → *Export backup*; in the installed app, Settings →
*Import backup*. When a new version is published, the app shows *New version available* →
*Reload*; it never switches in the middle of a workout on its own.

<p>
  <img src="docs/screenshots/readme/program-picker.jpg" width="200" alt="Choosing a program">
  <img src="docs/screenshots/readme/session-531.jpg" width="200" alt="A 5/3/1 session">
  <img src="docs/screenshots/readme/exercise-progress.jpg" width="200" alt="An exercise's progress chart">
  <img src="docs/screenshots/readme/current-cycle.jpg" width="200" alt="Current cycle screen with 5/3/1 training maxes">
</p>

See the [changelog](CHANGELOG.md) for how the app has developed, with screenshots of each version.
(The pictures above live in `docs/screenshots/readme/`; retake them when the look of the app changes.)

## Versions

Every push to `main` bumps the patch version (`npm version patch --no-git-tag-version`: 0.27.1,
0.27.2, ...) in `package.json`, without a changelog entry; the app then offers a plain "New version
available". A release below bumps the minor version and starts again at .0.

## Releasing a new version

1. Bump `version` in `package.json` (`npm version minor --no-git-tag-version` or `patch`).
   To test the real build (offline copy, update prompt): `npm run build && npm run preview`,
   then open `http://localhost:4173/training-cycle-app-react/`. After changing `public/icon.svg`,
   run `npm run icons`.
2. Add screenshots to `docs/screenshots/vX.Y.Z/` and a new entry at the top of `CHANGELOG.md`.
   The entry's title (after the "·") and its sections become the app's update message ("New
   version X.Y.Z · title · What's new"), so keep the heading format
   `## X.Y.Z — YYYY-MM-DD · Title` and the `### Added` / `### Changed` lists.
3. Commit, then tag and push: `git tag -a vX.Y.Z -m "vX.Y.Z" && git push --follow-tags`.

## Development

```bash
npm install
npm run dev
```

`npm test` runs the tests (Vitest, in `test/`) on the plain logic: the programs and their plans, planned
weights and rounding, what the next cycle suggests, the data migrations, the progress chart's
values and the texts. `npm run check` runs the linter, `check-texts` and the tests together; run it
before a push.

All texts shown in the app are in `src/locales/en-US.js`, grouped by screen, and used in the code as
`t('settings.cycle.abort')` (`src/i18n.js`: variables like `{name}`, plural forms by `count`). To add a
language, add a file with the same keys next to it (as `de.js` does for German; `en-GB.js` only lists what differs from American English) and register it in
`i18n.js`; `npm run check-texts` lists missing keys. The language is picked in Settings →
Preferences; the app starts in American English and does not follow the device. Not translated yet:
the changelog notes, the default exercise names and the app name in `index.html` and the manifest.

The training programs (weeks, sessions, sets and percentages, and their options) are plain data in
`src/programs.js`. The rules that work on them are split by topic: `src/plan.js` (a cycle's plan: planned
weights, goals, what the next cycle starts from, dates), `src/session.js` (the open session: starting,
finishing, cancelling), `src/exercises.js` (the catalog and accessory work), `src/history.js` (finished
sessions, personal bests, the progress chart's values) and `src/format.js` (units, rounding, dates).
Storage is in `src/store.js` (with the data versions and their migrations in `src/migrations.js`, and
the shape of new data in `src/newData.js`), screens in `src/screens/` (the Settings subscreens in
`src/screens/settings/`). Screens opened on top of each other inside a tab (History) use the small stack in
`src/useScreenStack.js`, which returns to the same scroll position. Settings kept on the device only (color mode, accent, app icon) are in
`src/theme.js` and `src/appIcon.js`, on top of `src/deviceStorage.js`. Each cycle stores the id of its program and the options chosen
(`cycle.program`, `cycle.options`; cycles from before programs existed use the default program).

## License

[GNU General Public License v3.0 or later](LICENSE). Anyone may use, change and share this app.
Software that includes it or is built on it must be released under the same license, with its
source code.
