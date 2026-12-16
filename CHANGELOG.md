# Changelog

How the Training Cycle App develops over time. Each version lists what changed and shows the app at
that point (screenshots taken at iPhone 14 Pro size with demo data).

Versions follow [semantic versioning](https://semver.org/): `0.x` while the app is taking shape,
a minor bump (0.**2**.0) for new features, a patch bump (0.1.**1**) for small fixes and tweaks.
The current version is shown at the bottom of **Settings**.

---

## 0.49.0 — 2026-12-16 · Moving accessories and the week view

| Week |
|---|
| ![The week detail view with a card for the main lifts and one for the accessory work, a column per session, moved exercises as arrows](docs/screenshots/v0.49.0/week.jpg) |

### Added
- **Move accessories**: an accessory exercise you can't do in the open session can be moved to the
  next session or the one after (counted from where it was planned). It stays in its planned
  session, greyed out with "Moved to X" and an Undo. A moved exercise can also be moved from a
  finished session's Edit mode, and moves can be chained.
- **Moves in the History**: the planned session shows an arrow "→", yellow until the exercise was
  done in the later session, green after. The finished-session view shows the greyed entry too.
- **Week detail view**: tap a week name on the Overview to see the whole week as tables, one card
  for the main lifts and one for the accessory work, with a column per session and the planned
  sets and reps (no weights). Completed exercises are green, partly done ones yellow.
- **Moves in the week view**: an arrow reaches from the planned session to where the exercise went
  (short for the next session, long for the one after); across weeks the exercise is faded with an
  arrow out, and an arrow in the following week. The arrow fades once the exercise was started.

### Changed
- **Overview**: the +/- markers for moved exercises are gone, the History and week view show them.

### Fixed
- A comment or changed set count no longer leaves an exercise in both sessions after a move.
- Extra (added) exercises can't be moved, and an exercise can be moved again in later weeks.

## 0.48.0 — 2026-12-08 · Bars that stay put

| Session |
|---|
| ![An open session with the set bar and the tab bar fixed at the bottom, only the cards scrolling](docs/screenshots/v0.48.0/session.jpg) |

### Fixed
- **Tab bar and set bar on iPhone**: after editing a weight or reps, iOS could leave both bars lifted
  into the middle of the screen, scrolling along with the cards. Only the content area scrolls now,
  and the bars are part of the layout below it, so there is nothing for iOS to move.

### Changed
- **Update bar**: sits in the same place, between the content and the tab bar.

## 0.47.0 — 2026-12-08 · Rest timer alert and a clearer overview

| Overview | Preferences |
|---|---|
| ![The overview with the current week framed, the other weeks faded, and its dates shown](docs/screenshots/v0.47.0/overview.jpg) | ![Preferences with the rest timer's sound and vibration as two icon buttons](docs/screenshots/v0.47.0/preferences.jpg) |

### Added
- **Rest timer alert**: when the rest between sets runs out, the app can beep and vibrate. The last
  3 seconds are counted down with a tick each second, a different tone signals the start of the next
  set, and the end of the timer has its own signal. It works while the app is open. Sound and
  vibration are switched on and off separately in Settings → Preferences, as a speaker and a
  vibrating phone (crossed out when off). iOS doesn't allow web apps to vibrate; the setting says so.

### Changed
- **Overview**: the current week (the one with your next unstarted session) is framed like an open
  exercise, on a white background and with its dates; the other weeks fade and show no dates. The
  first week says when the cycle started and the last week when it ends.
- **Empty extra session**: no hint text any more, just "+ Add exercise".

## 0.46.0 — 2026-12-07 · Extra sessions and a tidier session screen

| Session preview | Extra session | First start |
|---|---|---|
| ![A session not started yet as one compact card with a Start an extra session button](docs/screenshots/v0.46.0/preview.jpg) | ![An extra session in progress with the set bar as wide as the cards](docs/screenshots/v0.46.0/extra-session.jpg) | ![The first-start screen with a Restore a backup button](docs/screenshots/v0.46.0/first-start.jpg) |

### Added
- **Extra sessions**: a workout outside the program. Tap "Start an extra session" under "Start
  session" on the Session tab. It starts blank (add exercises with "+ Add exercise", each starting
  from what you did last time) and doesn't count towards the cycle, but its sets count for an
  exercise's history, progress chart and personal bests. In History it shows as "Extra".
- **Restore a backup at the first start**: the screen where you choose a program has a "Restore a
  backup" button, so you can carry on with a cycle in progress.

### Changed
- **Session not started yet**: one compact card with each exercise's name and planned work, like a
  finished session in History. The names lead to the exercise, and an exercise you added can be
  removed there.
- **Set bar**: as wide as the cards, a little taller, with slightly smaller numbers so they have room.
- **Exercises out of focus** no longer show their "last time" line.
- **Cancel session dialog**: the button "Keep session" is now "Continue", and the text reads
  "Anything entered or adjusted in this session will be discarded."

## 0.45.0 — 2026-12-06 · A calmer workout screen

| Current exercise | Another exercise in progress |
|---|---|
| ![The session with Deadlift in focus and Squat and Dips dimmed to name and plan](docs/screenshots/v0.45.0/focus.jpg) | ![Squat dimmed with two sets ticked while Deadlift is in focus](docs/screenshots/v0.45.0/progress.jpg) |

### Added
- **Start from the set bar**: before a timer runs, the rest time in the bar at the bottom is a button
  that starts it.

### Changed
- **Out-of-focus exercises**: during a workout, the exercises you are not at are dimmed and cut down
  to name and plan (plus "last time"). Rest time, pen, set toggles and timer come back when you tap
  the card. Ticked sets and an existing comment stay visible.
- **Tab bar**: its buttons fade during a workout on the Session tab, so they distract less.
- **Set bar**: larger numbers that scale with the screen width.
- **Smolov Jr**: the weekly increase is a number you type, with the recommended values in the hint.

## 0.44.0 — 2026-12-03 · Smolov Jr and bodyweight exercises

| Exercise catalog | New exercise | Smolov Jr |
|---|---|---|
| ![The exercise catalog with a + in the header](docs/screenshots/v0.44.0/catalog.jpg) | ![The dialog for a new exercise with the Bodyweight only checkbox ticked](docs/screenshots/v0.44.0/add-exercise.jpg) | ![The Smolov Jr setup with its weekly increase and test week options](docs/screenshots/v0.44.0/smolov-setup.jpg) |

### Added
- **Smolov Jr**: a new program, a 3-week block for one lift (usually bench press) with four sessions
  a week: 6×6 at 70%, 7×5 at 75%, 8×4 at 80% and 10×3 at 85% of your 1RM. Weeks 2 and 3 add a
  fixed weight to every set; you choose a small or a standard weekly increase. An optional fourth
  week tests a new 1RM with a single at 100% (switch it off and the next cycle suggests an increase
  instead). Both choices are made when you start the cycle, with a short hint under each.
- **Bodyweight only**: tick it for an exercise in the catalog and it has no weight anywhere. No weight
  field in the prescription and sets dialogs, no "@ kg" in the planned work, no personal-best table,
  and the progress chart shows reps only.
- **Add exercises with a +**: the exercise catalog has a + in its header that opens a dialog for the
  name and the bodyweight checkbox; the field and button above the list are gone.

### Changed
- **Edit exercise**: the pen on an exercise's history screen now edits the name and the bodyweight
  checkbox together (it was "Rename").

### Fixed
- **Dialogs on iPhone**: opening the exercise picker (the pen on History's Exercise history card) no
  longer opens a dropdown by itself.
- **Tab bar**: it is laid out again after the keyboard closes, so it stays at the bottom of the screen.

## 0.43.0 — 2026-12-01 · Everything on one screen

| Overview | Session | Exercise catalog |
|---|---|---|
| ![The Overview with all nine weeks and the progress bar on one screen](docs/screenshots/v0.43.0/overview.jpg) | ![The next session without the week line under its title](docs/screenshots/v0.43.0/session.jpg) | ![The exercise catalog in alphabetical order](docs/screenshots/v0.43.0/catalog.jpg) |

### Changed
- **Overview**: the week rows keep a fixed, slightly tighter spacing instead of stretching over the
  screen, so a short cycle (like 5/3/1) no longer spreads out, and a nine-week cycle with its progress
  bar fits on an iPhone 14 without scrolling.
- **Next session**: the line with the week range and group under the title is gone; "Session 2.1"
  already says which week and which accessory group it is.
- **Exercise catalog**: sorted alphabetically (A to Z, ignoring case and accents). History's "All
  exercises" list is sorted the same way.

## 0.42.0 — 2026-11-30 · A tidier Overview and a smoother icon change

| Overview | Appearance & behavior |
|---|---|
| ![The Overview with more space after the week names, regular-weight dates and larger numbers in the circles](docs/screenshots/v0.42.0/overview.jpg) | ![The app icon hint with its link to the app page](docs/screenshots/v0.42.0/appearance.jpg) |

### Added
- **Your icon travels with the link**: the "visit this page" link in the app icon hint carries the icon
  you picked (light, dark or your custom one). When the page opens in Safari it takes the choice
  over, so you can add it to the home screen with that icon straight away.

### Changed
- **Opens in Safari**: in an installed iPhone app the link now opens in Safari, not inside the app.
- **New app icon hint**: it now explains moving to a new home-screen copy (add the page, migrate your
  data, delete the old version).
- **Quieter settings texts**: the "Kept on this device only" notes under Mode and Accent color are gone.
- **Overview**: more space between a week's name and its dates, the dates in regular weight, and
  larger, slightly heavier session numbers in the circles (the circles keep their size).

## 0.41.0 — 2026-11-30 · A calmer tab bar and a clearer set bar

| Overview | Session | Dark mode |
|---|---|---|
| ![The new tab bar with its icons and the green dot on Session](docs/screenshots/v0.41.0/overview.jpg) | ![An open session with the timer in the header and the rest progress line in the set bar](docs/screenshots/v0.41.0/session.jpg) | ![The same in dark mode](docs/screenshots/v0.41.0/session-dark.jpg) |

### Added
- **Session timer**: an open session shows how long it has been going (h:mm:ss, counting up) at the
  right of its title. The week line under the title is gone there.
- **Live dot**: while a workout is open, a green dot sits on the Session tab, whichever tab you are on.
- **Rest progress line**: along the bottom edge of the set bar, a line shows how much of the current
  set's rest is left. It drains with the countdown and takes its colour (green, yellow, orange, red);
  it is grey while paused.

### Changed
- **New tab bar**: calendar, dumbbell, clock and gear icons, outlined, and filled with a tint on the
  open tab. The bar and its labels are a bit larger, which makes them easier to tap.
- **Less white space under the tab bar** on phones with a home indicator.
- **The set bar** is taller, with a larger tick circle that has a darker 2 px outline, a grey fill and a
  stronger number. The bar is outlined in the accent colour with rounded corners, sits a little above
  the tab bar, and is no longer tinted.

## 0.40.0 — 2026-11-30 · A finished session as one card

| Session | Dark mode | Progress chart |
|---|---|---|
| ![A finished session as one card, with linked exercise names](docs/screenshots/v0.40.0/workout.jpg) | ![The same in dark mode](docs/screenshots/v0.40.0/workout-dark.jpg) | ![The progress chart with its middle guide line](docs/screenshots/v0.40.0/chart.jpg) |

### Added
- **Exercise names are links**: in a finished session (from History or from the Overview), tap an
  exercise's name to open its history; the back arrow returns to the session.
- **A middle guide line** in the progress chart, between the highest and the lowest value.

### Changed
- **A finished session is one card**: its exercises sit together in a single card, set apart by thin
  lines, so the session reads as a unit. Editing still uses one card per exercise.
- **"Planned:" in front of the prescription**, so it is clear which line is the plan and which
  is what you did.
- **Sets done alike share a line**: six identical sets read "6×3 @ 120 kg" instead of six rows. If
  neighbouring sets differ, each run gets its own line, for example "3×5 @ 14 kg" then "2 @ 14 kg".
- **Reminder card**: it shows the date of your last backup ("Your last backup was exported on
  29.11.26"), the buttons are called "Ask me later" and "Skip Backup", and the backup file name now
  starts with date and time (20261130_1711_training-data.json).
- Slightly more room around the weeks in the Overview.

## 0.39.0 — 2026-11-30 · Backup reminder

| Settings | Overview | Dark mode |
|---|---|---|
| ![The Backup reminder card in Data & backup](docs/screenshots/v0.39.0/settings.jpg) | ![The reminder card at the top of Overview](docs/screenshots/v0.39.0/reminder.jpg) | ![The same in dark mode](docs/screenshots/v0.39.0/reminder-dark.jpg) |

### Added
- **Backup reminder**: your data lives only on this device, so the app can now remind you to export
  a backup. Settings → Data & backup has a new "Backup reminder" card: Off, In-app, or Push (greyed
  out, since push notifications need a server; it might come in a future release). With In-app you
  choose how often: daily, after every session, weekly or monthly.
- **The reminder card**: when a backup is due, a "Time for a backup" card appears at the top of
  Overview, and on a session you have just finished. It offers **Export backup**, **Later** (ask
  again when you next open the app) and **Skip** (wait for the next reminder). It only shows when
  you have finished sessions that are not in a backup yet, and exporting a backup starts the clock
  again. The setting is kept on this device only.

## 0.38.0 — 2026-11-30 · From the chart to the workout

| Progress | Dark mode | Opened from the chart |
|---|---|---|
| ![The progress chart with the selected session next to its title](docs/screenshots/v0.38.0/progress.jpg) | ![The same in dark mode, with the peak session selected](docs/screenshots/v0.38.0/progress-dark.jpg) | ![The workout that a tap on the tag opens](docs/screenshots/v0.38.0/workout.jpg) |

### Added
- **Open the workout from the chart**: the tag next to the "Progress" title is now a button. Tap it
  and the finished workout of the selected session opens, with all its sets and weights; the back
  arrow returns to the chart. It works from History and from Settings → Exercise catalog.

### Changed
- **A clearer tag**: it sits next to the title in the grey of the selector below (dark in dark
  mode), shows the date and the sets of the session, and a small chevron shows that it can be
  tapped. The bold weight is gone, since it is in the sets; the Volume view still shows its number.
- **The selector**: Weight / Reps / Volume is centred and only as wide as its buttons, like the
  other selectors in the app.

## 0.37.0 — 2026-11-29 · Built in Hamburg

| Settings |
|---|
| ![Built in Hamburg with an anchor under the version](docs/screenshots/v0.37.0/settings.jpg) |

### Added
- **Built in Hamburg.**: a line with a small anchor under the version number on the Settings tab,
  in English and German.

## 0.36.0 — 2026-11-29 · Follow your workout

| Session | Dark mode | Main lifts setup | Current cycle |
|---|---|---|---|
| ![The current exercise stands out, the finished one is cut down, the bar at the bottom shows the next set](docs/screenshots/v0.36.0/session-focus.jpg) | ![The same in dark mode, the bar clearly set apart from the tab bar](docs/screenshots/v0.36.0/session-dark.jpg) | ![The Main Lifts card of the setup, with a 1RM label above the numbers](docs/screenshots/v0.36.0/setup-lifts.jpg) | ![The Abort cycle button below the card](docs/screenshots/v0.36.0/current-cycle.jpg) |

### Added
- **The current exercise**: in an open session one exercise stands out and the others are greyed
  out (still fully usable). It starts with the first; tap a greyed-out exercise to make it the
  current one.
- **Next exercise**: once the sets of the current exercise are all ticked, or its rest timer has run
  out, a "Next exercise" button moves on to the next one. It is stored with the open session, so a
  reload keeps your place.
- **A bar at the bottom**: while an exercise is current, a bar above the tab bar shows what is next
  at a glance: the rest timer on the left (a running countdown, the exercise's rest time while
  none runs), the set as "8 @ 20 kg" in the middle ("5+" for a plus set) and a circle on the right
  to tick the set off. It is tinted with an accent line on top, so it stands apart from the tab
  bar in dark mode too.
- **A cut-down finished exercise**: once an exercise is finished and you have moved on, it shrinks
  to its name, its sets and a comment, if there is one. Tap it and everything is back.

### Changed
- **One way to write a set**: "8 @ 15 kg", with spaces, in the finished workouts, under the set
  circles and everywhere else, like the plans.
- **Main Lifts on the setup**: the heading is "Main Lifts", a small "1RM" label sits above the
  numbers, and the empty fields show 0.
- **Abort cycle** (and "Start a new cycle" afterwards) sits below the white card on the Current
  cycle screen.

## 0.35.0 — 2026-11-28 · Training max at a glance

| Current cycle |
|---|
| ![The lift table with each 1RM and its training max](docs/screenshots/v0.35.0/current-cycle.jpg) |

### Added
- **Training max in the lift table**: for 5/3/1, Settings and the Current cycle screen show each
  1RM and the training max the weights are built on (140 kg → 126 kg), like the setup does.

### Changed
- **Teal app icon**: the custom app icon starts from teal, matching the default accent color.
- **Behind the scenes**: the code is organised by topic (plan, session, exercises, history, device
  settings) and covered by an automated test suite, so changes to programs, weights and data
  conversions are checked before every release.

## 0.34.0 — 2026-11-28 · Progress chart

| Weight | Volume |
|---|---|
| ![The heaviest weight of each session as a line](docs/screenshots/v0.34.0/progress-weight.jpg) | ![The most volume of one set in each session](docs/screenshots/v0.34.0/progress-volume.jpg) |

### Added
- **Progress chart**: every exercise's history now starts with a line chart of its finished
  sessions, one point per session, spaced by date. Choose what it shows with the selector under
  the graph: the heaviest weight, the most reps in one set, or the most volume (weight × reps) of
  one set. The lowest and highest values and the first and last date are marked.
- **Sets of a session**: the value, date and sets of the latest session show above the chart
  ("6×2 @ 80 kg"); tap any point to see another session.

## 0.33.0 — 2026-11-28 · Teal and a clearer setup

| Programs | 5/3/1 setup | Appearance |
|---|---|---|
| ![The program choice in the new default color](docs/screenshots/v0.33.0/program-picker.jpg) | ![The setup of 5/3/1 with the training maxes next to the 1RMs](docs/screenshots/v0.33.0/setup-531.jpg) | ![Teal first in the accent colors](docs/screenshots/v0.33.0/appearance.jpg) |

### Added
- **Training max next to each 1RM**: the 5/3/1 setup and the main-lift editor show what each 1RM
  becomes (→ 54 kg), changing live with the choice below it.

### Changed
- **Setup in the style of the preferences**: the second step of the setup uses the same cards as
  Settings → Preferences, with each name on the left and its choice on the right. The main lifts,
  their training maxes and the 5/3/1 choice sit together on one card.
- **5/3/1 always takes a 1RM**: the choice "Weights are based on" is now "90% of 1RM" (the
  default, as Wendler recommends, with the reasoning next to it) or "1RM". Existing 5/3/1 cycles
  are converted and keep their weights.
- **Teal is the default accent color** and comes first in Settings → Appearance & behavior,
  ahead of blue and purple.
- **Texts**: the 5/3/1 description is rewritten, in English and German.

## 0.32.0 — 2026-11-28 · A program for every cycle

| Next cycle | 5/3/1 info |
|---|---|
| ![The program choice when starting a new cycle](docs/screenshots/v0.32.0/next-cycle-picker.jpg) | ![The new description of 5/3/1 in the overlay](docs/screenshots/v0.32.0/program-info-531.jpg) |

### Added
- **Program choice for every cycle**: starting a later cycle uses the same two steps as the first
  one. The current program and its options are preselected, and another program starts with
  empty main lifts.

### Changed
- **Program facts**: each program shows its sessions and the range of weeks it can take
  ("18 sessions (6 to 9 weeks)"), since the weeks depend on the training days you pick.
- **5/3/1 description**: rewritten, in English and German.
- **No longer a Russian Masters app**: the README, store descriptions and in-app texts now
  describe a cycle app with several programs. The lift warning for training-max programs
  speaks of training maxes.

## 0.31.0 — 2026-11-28 · Choose your program

| Programs | Program info | 5/3/1 options | 5/3/1 session |
|---|---|---|---|
| ![The program choice at the first start](docs/screenshots/v0.31.0/program-picker.jpg) | ![The description of a program in an overlay](docs/screenshots/v0.31.0/program-info.jpg) | ![The options of 5/3/1: training days and the number you enter](docs/screenshots/v0.31.0/setup-531.jpg) | ![A 5/3/1 session with different weights per set](docs/screenshots/v0.31.0/session-531.jpg) |

### Added
- **Choose a program**: the first start now begins with the programs to pick from, each with its
  length, sessions a week and number of main lifts; the ⓘ button explains its aim and who it
  suits. The main lifts and weights come on the next step, for the chosen program.
- **Russian Squat Program**: the Russian Masters idea for a single lift, 18 sessions that
  alternate between 6×2 at 80% and the weekly progression, ending with the 1×1 re-test. Train it
  two days a week (9 weeks) or three (6 weeks).
- **5/3/1**: Jim Wendler's 4-week block for squat, bench press, overhead press and deadlift, as
  four days a week or three with the lifts rotating. Sets can have their own weight, the last
  set of a working week is "as many reps as you can" (5+), and the next cycle suggests the usual
  increases. Enter a 1RM (the program uses 90% of it) or the training max directly.
- **British and American English**: pick 🇬🇧, 🇺🇸 or 🇩🇪 in Settings → Preferences.

### Changed
- **The app starts in American English** and no longer follows the device's language; pick
  another language in Preferences.
- **Accessory work belongs to a program**: each program has its own groups and exercise lists.
  Your existing lists stay with the Russian Masters Program. Existing data is converted
  automatically.
- **German**: "Main Lift" instead of "Hauptübung".

## 0.30.0 — 2026-11-27 · Deutsch

| Language setting | Session | Current cycle |
|---|---|---|
| ![Preferences with the new Language row](docs/screenshots/v0.30.0/language-setting.jpg) | ![The session screen in German](docs/screenshots/v0.30.0/session-german.jpg) | ![The Current cycle screen in German](docs/screenshots/v0.30.0/cycle-german.jpg) |

### Added
- **German**: the whole app is available in German. Pick the language under Settings →
  Preferences; Auto follows your device, otherwise it is English.

### Changed
- **Under the hood**: all texts now live in one language file per language, so more languages can
  be added later. Nothing changes in English.

## 0.29.0 — 2026-11-27 · Cycle progress

| Current cycle |
|---|
| ![Current cycle with a progress bar next to the dates](docs/screenshots/v0.29.0/cycle-progress.jpg) |

### Added
- **Progress bar on the Current cycle screen**: next to the cycle's dates, it shows how many of its
  sessions are done (for example 4/27), like the bar on Overview.

## 0.28.0 — 2026-11-27 · Abort a cycle

| Current cycle | Confirmation | After aborting |
|---|---|---|
| ![Current cycle with the Abort cycle button](docs/screenshots/v0.28.0/current-cycle.jpg) | ![The abort confirmation](docs/screenshots/v0.28.0/abort-dialog.jpg) | ![Overview after aborting, offering a new cycle](docs/screenshots/v0.28.0/cycle-aborted.jpg) |

### Added
- **Abort cycle**: a red button on the Current cycle screen ends the cycle early, after a
  confirmation. Everything you finished stays in History and the exercise records; an open session
  is saved as it is. Overview and Session then offer to start a new cycle, with your lifts and 1RMs
  filled in. An aborted cycle shows the day it ended.

### Changed
- **Current cycle screen**: the main lifts use the same start-to-goal table as Settings, without
  headings. Once the cycle has started, the lifts and 1RMs can no longer be edited.
- **Start date** is fixed once the first session is started.

## 0.27.0 — 2026-11-26 · Program on the cycle screens

| Settings | Current cycle |
|---|---|
| ![Settings with the program and a compact lift table](docs/screenshots/v0.27.0/settings-program.jpg) | ![Current cycle screen with program name and dates](docs/screenshots/v0.27.0/current-cycle.jpg) |

### Added
- **Program on the cycle screens**: Settings shows the program (Russian Masters Program, 3 main
  lifts) with its length, and the Current cycle screen opens with the program name and the cycle's
  start and end date.

### Changed
- **Start date is fixed** once the first session is started. Before that, it can still be moved
  on the Current cycle screen.
- **Compacter Current cycle card** on Settings: no table headers, and an arrow shows each lift's
  way from start to goal.
- **Under the hood**: the training plan is now data, so the app can support other programs later.
  Nothing changes in how the current program works.

## 0.26.0 — 2026-11-26 · Design your own app icon

| Custom icon, to start | Squat on teal | Flexed arm on pink |
|---|---|---|
| ![The Custom tile before anything is picked](docs/screenshots/v0.26.0/custom-icon-start.jpg) | ![Custom icon with the squat symbol](docs/screenshots/v0.26.0/custom-icon-squat.jpg) | ![Custom icon with the flexed arm symbol](docs/screenshots/v0.26.0/custom-icon-arm.jpg) |

### Added
- **Custom app icon**: a third icon next to Light and Dark. Pick a background color, a symbol and a
  symbol color, and the tile previews the result. Until something is picked, it shows rainbow
  stripes with a plus.
- **12 symbols** to choose from: barbell, dumbbell, kettlebell, medal, lightning bolt, flame, trophy,
  stopwatch, a squatting lifter, mountain, target and a flexed arm.
- The custom icon is offered to iPhones as the home-screen icon. Android installs keep the light icon.

### Changed
- The App icon card is separate from the other settings and shows the icons as pictures. Its hint
  reminds you to back up your data before removing and reinstalling the app.

## 0.25.1 — 2026-11-26 · Clearer app icon hint

![App icon hint with a reminder to back up first](docs/screenshots/v0.25.1/app-icon-hint.jpg)

### Changed
- The app icon hint reminds you to back up your data before removing and reinstalling the app.

## 0.25.0 — 2026-11-26 · Choose your app icon

| Light icon | Dark icon |
|---|---|
| ![App icon picker with the light icon selected](docs/screenshots/v0.25.0/app-icon-light.jpg) | ![App icon picker with the dark icon selected](docs/screenshots/v0.25.0/app-icon-dark.jpg) |

### Added
- **App icon**: Appearance & behavior has a new card to choose between the existing icon (black
  barbell on white) and a new one (white barbell on black), shown as pictures. The home-screen icon
  is fixed when the app is installed, so remove the app and install it again for a change to show.

## 0.24.0 — 2026-11-25 · Cancel session, tidier Settings

| Session | Cancel dialog | Settings |
|---|---|---|
| ![Cancel session next to Finish session](docs/screenshots/v0.24.0/session-buttons.jpg) | ![Confirmation before a session is cancelled](docs/screenshots/v0.24.0/cancel-dialog.jpg) | ![Settings with the cycle's start and goal weights](docs/screenshots/v0.24.0/settings.jpg) |

| Appearance & behavior | Backup restored |
|---|---|
| ![Appearance and behavior with Keep screen on](docs/screenshots/v0.24.0/appearance-behavior.jpg) | ![Banner after importing a backup](docs/screenshots/v0.24.0/backup-restored.jpg) |

### Added
- **Cancel session**: a smaller button left of "Finish session" throws the open session away after a
  confirmation. Nothing goes to History, and the session is unstarted again.
- **Goal weights**: the Current cycle card on Settings shows each main lift's start (1RM) and goal
  (the week-9 single, 105%, rounded as set in Preferences), with the cycle's time frame in its heading.
- **Import confirmation**: a banner on Data & backup tells that a backup was restored (with the
  number of cycles and workouts). Export, sample data and files that aren't backups get one too.
- **+ Add exercise** is also available before a session is started, and an exercise added that
  way can be removed again from its pen.

### Changed
- "Appearance" is now **Appearance & behavior** and also holds **Keep screen on**.
- Units, Rounding and Date format moved to their own **Preferences** screen.
- The Settings card for the current cycle no longer lists accessory work; the Current cycle screen still does.
- The exercise history picker says that it sets the quick access entries.

## 0.23.0 — 2026-11-25 · Custom accent color

| Custom accent | Custom accent, dark | Exercise picker |
|---|---|---|
| ![Appearance with a custom accent color](docs/screenshots/v0.23.0/custom-accent.jpg) | ![The same in dark mode](docs/screenshots/v0.23.0/custom-accent-dark.jpg) | ![Exercise history picker with the new hint](docs/screenshots/v0.23.0/exercise-picker.jpg) |

### Added
- **Custom accent color**: a sixth swatch in Appearance (a color wheel until used) opens the
  device's color picker, so any color can be the accent. The color is adjusted a little in
  lightness per mode to keep text and buttons readable. Like the other choices it stays on the
  device and is not part of backups. Browsers without relative colors show purple.

### Changed
- The Preferences setting "Weight" is now called **Units**.
- The exercise history picker and the empty History card now say that this is where you choose
  up to five exercises for quick access.

## 0.22.0 — 2026-11-25 · Appearance

| Appearance | Dark mode, blue accent | Settings |
|---|---|---|
| ![Appearance with mode and accent color](docs/screenshots/v0.22.0/appearance.jpg) | ![Session in dark mode with the blue accent](docs/screenshots/v0.22.0/dark-blue.jpg) | ![Settings with the Appearance card](docs/screenshots/v0.22.0/settings.jpg) |

### Added
- **Appearance** in Settings (a card like Exercise catalog and Data & backup) with two choices:
  - **Mode**: Auto, Light or Dark. Auto follows the device, also while the app is open.
  - **Accent color**: purple (the default), blue, teal, pink or graphite. Green and red are
    left out because they mean done and danger.
- Both are kept on the device they are set on, so importing a backup never changes them.

### Changed
- Dark colors are now applied by the app and no longer only by the system setting; native controls
  such as the date picker and dropdowns follow dark mode too.
- Filled buttons use dark text on the lighter dark-mode accents (blue, teal, graphite) for
  readable contrast.

---

## 0.21.0 — 2026-11-25 · Any order, new icon

| Skipping ahead | Changing the date | New icon |
|---|---|---|
| ![Session with the unfinished-workouts warning](docs/screenshots/v0.21.0/skip-ahead.jpg) | ![Date card while editing a finished workout](docs/screenshots/v0.21.0/edit-date.jpg) | <img src="docs/screenshots/v0.21.0/app-icon.png" alt="The new app icon" width="160"> |

### Added
- **Sessions in any order**: every session that isn't finished has the usual **Start session**
  button, so you can skip ahead. A yellow warning, "There are unfinished previous workouts",
  shows when earlier sessions are neither finished nor the open one. Only one session is open at
  a time: starting another finishes the open one, as before.
- **Change the date** of a finished workout: **Edit** has a Date card at the top (any day up to
  today).

### Changed
- A finished workout shows its date as the subtitle of the title bar; the green "Finished" banner
  is gone, and **Edit** stays at the top right.
- **Cycle complete** (new 1RMs, Start next cycle) appears once all three week-9 sessions are
  finished, since earlier sessions can now be skipped.
- New **app icon**: a black barbell on white, without the reload circle; the browser favicon has a
  thin black outline.
- Backups are named like `20261125_training-data.json`. Importing only looks at the content, so any
  file can be picked, whatever it is called.

---

## 0.20.0 — 2026-11-24 · Correct finished workouts

| Editing a workout | After the correction |
|---|---|
| ![Editing a finished workout](docs/screenshots/v0.20.0/edit-workout.jpg) | ![Finished workout with the corrected set](docs/screenshots/v0.20.0/finished-session.jpg) |

### Added
- **Edit** on a finished workout (next to the "Finished" banner) turns its cards into a form to
  fix what was logged wrong: weight, reps and done per set, **Add set** / **Remove set**, a
  comment per exercise, **Remove exercise**, **Add exercise** and the session note. Changes
  save straight away; **Done** ends editing.
- A correction only changes the record of that workout. The plan, the other sessions and the
  week-9 re-test result stay as they were, and the workout does not become open again.

### Changed
- The Finish dialog no longer says a finished session can't be changed.
- Behind the scenes: the week-9 re-test stores its result when the session is finished, so a
  later correction can't change the next cycle's 1RM.

---

## 0.19.0 — 2026-11-23 · Release notes on update

| Update bar | What's new |
|---|---|
| ![Update bar with version, title and "What's new"](docs/screenshots/v0.19.0/update-bar.jpg) | ![What's new dialog](docs/screenshots/v0.19.0/whats-new.jpg) |

### Added
- **What's new**: when a new version is ready, the bar above the tab bar shows its number
  and title, and **What's new** opens a short list of the changes, taken from the changelog.
  Reload switches right there.
- Updates between releases (no new version number) say **Small improvements**.

---

## 0.18.1 — 2026-11-23 · Consistency pass

| All exercises | Settings |
|---|---|
| ![All exercises with the drawn chevrons](docs/screenshots/v0.18.1/all-exercises.jpg) | ![Settings with "Data & backup"](docs/screenshots/v0.18.1/settings.jpg) |

### Changed
- All exercises and the exercise catalog use the same chevron as the rest of the app, and all
  exercise lists share one row style (same height everywhere).
- "Data & Backup" is now **Data & backup**, like the other screen titles.
- Back buttons name the screen they return to (for VoiceOver); the accessory work editor's says
  "Back to current cycle", Exercise history's names the list it was opened from.
- Behind the scenes: one shared title bar for all screens below a tab, and duplicated styles
  merged.

---

## 0.18.0 — 2026-11-23 · Exercise history on the History tab

| Workout history | Exercise history | Picking exercises | All exercises |
|---|---|---|---|
| ![Workout history with the four most recent workouts](docs/screenshots/v0.18.0/history.jpg) | ![Exercise history card](docs/screenshots/v0.18.0/exercise-history.jpg) | ![Dialog to pick exercises](docs/screenshots/v0.18.0/pick-exercises.jpg) | ![All exercises](docs/screenshots/v0.18.0/all-exercises.jpg) |

### Added
- **Exercise history** on the History tab: the main lifts, then up to five other exercises,
  each opening its exercise history. The ✎ next to the heading picks them in a dialog of
  dropdowns; until then the first three accessory exercises are shown. **Show all** opens
  **All exercises**, the exercise catalog list without the add field.

### Changed
- The History tab is headed **Workout history** and shows the **four** most recent workouts
  (Show all still lists every one).

---

## 0.17.0 — 2026-11-23 · Recent history, all workouts

| History | All workouts | Preferences |
|---|---|---|
| ![History with the five most recent workouts](docs/screenshots/v0.17.0/history.jpg) | ![All workouts with the sort button](docs/screenshots/v0.17.0/all-workouts.jpg) | ![Preferences with divider lines](docs/screenshots/v0.17.0/preferences.jpg) |

### Added
- **All workouts**: the History tab shows the five most recent workouts; **Show all** opens a
  screen with every workout. Its **sort button** shows newest or oldest first (newest first by
  default; the choice is remembered on the device).

### Changed
- History: a › on each workout shows it opens the session, and the checkmarks now stand before
  the exercise names.
- Preferences: divider lines between the settings, Date format now after Rounding, and shorter
  notes ("Affects just the label…", "Applies to main lifts only.", "Prevents screen lock during
  a session.").

---

## 0.16.0 — 2026-11-23 · Swipe back, tidier Settings

| Settings | Current cycle | Data & Backup | Swipe back |
|---|---|---|---|
| ![Settings](docs/screenshots/v0.16.0/settings.jpg) | ![Current cycle screen](docs/screenshots/v0.16.0/current-cycle.jpg) | ![Data & Backup screen](docs/screenshots/v0.16.0/data-backup.jpg) | ![Swiping back from Current cycle](docs/screenshots/v0.16.0/swipe-back.jpg) |

### Added
- **Swipe back**: on every screen with a ‹ back arrow, a swipe from the left screen edge moves
  the page with your finger. Let go past a third of the width (or flick) to go back; otherwise
  it springs back. The installed iPhone app has no system swipe-back, so this provides it.

### Changed
- **Settings** is tidier. Cards that lead to another screen are tappable as a whole and show a
  › on the right:
  - **Current cycle** shows start date, main lifts and accessory work read-only; a tap opens
    the **Current cycle** screen with the editing (start date, main lifts, accessory work,
    Start a new cycle). The accessory work editor goes back to that screen.
  - **Exercise catalog** is a single row (no pen, no description).
  - **Data & Backup** (formerly Backup) opens a screen with export, import, sample data and
    **Delete all data** (formerly its own Reset card in Settings).

---

## 0.15.0 — 2026-11-23 · Installable app, clearer rest timer

| Session | History | Finished session |
|---|---|---|
| ![Session with a running rest timer](docs/screenshots/v0.15.0/session.jpg) | ![History with green, orange and red marks](docs/screenshots/v0.15.0/history.jpg) | ![Finished session with red ✗ on unticked sets](docs/screenshots/v0.15.0/finished-session.jpg) |

### Added
- **Installable app (PWA)**: add it to the home screen and it opens full screen, also without a
  network. When a new version is published, the app shows *New version available* → *Reload*;
  it never switches on its own in the middle of a workout.
- **Keep screen on** in Settings → Preferences (on by default): the screen stays on while a
  session is in progress and the app is open.
- **Big countdown**: the rest left for the current set is shown in large digits next to
  Start/Pause. Its colour shows how much is left: green from 60 s, yellow 30–59 s, orange
  15–29 s, red under 15 s; grey while paused.
- **Red ✗** for work that wasn't done: in History for an exercise or accessory group with no
  sets ticked, and in a finished session on every unticked set.

### Changed
- **+15s Rest** is now a real button next to Pause (it replaces "add 15s").
- Rest timer: segments of sets whose rest is over turn green.
- Exercise cards: the rest time (clock), a comment icon and the pen sit together in the
  header row. The comment icon opens the comment dialog and is filled once a comment is saved.
- The timer line shows only the total time left; "Paused", "Set x" and "left" are gone.
- History: accessory work is green when all its sets are ticked, even if some reps were missed.

---

## 0.14.0 — 2026-11-23 · Extra rest

| Rest timer running |
|---|
| ![Rest timer with "add 15s"](docs/screenshots/v0.14.0/rest-timer.jpg) |

### Added
- **add 15s**: while a rest timer runs, the spot of the rest interval on the right becomes
  "add 15s". Each tap gives 15 seconds more rest for the current set (the remaining and total
  time grow by 15 s). Paused, stopped or done, the rest interval shows again.

### Changed
- Shorter note under Rounding in Preferences.

---

## 0.13.0 — 2026-11-23 · Rounding of planned weights

| Preferences | Session |
|---|---|
| ![Preferences](docs/screenshots/v0.13.0/preferences.jpg) | ![Session](docs/screenshots/v0.13.0/session.jpg) |

### Added
- **Rounding** in Settings → Preferences: planned main-lift weights (1RM × %) are rounded
  either to the nearest step (**Regular**) or always up (**Round up**), to **.1**, **1** or
  **2.5** kg/lbs (the labels follow the unit setting). The default is round up to 1 kg, so e.g.
  107 × 80% = 85.6 becomes 86 kg. Finished sessions keep their planned weights.

### Changed
- "Date" in Preferences is now "Date format".
- Two-option switches can grow wider for longer labels.

---

## 0.12.3 — 2026-11-22 · Simpler History dates

| History |
|---|
| ![History](docs/screenshots/v0.12.3/history.jpg) |

### Changed
- **History**: the date column shows just the date; the cycle label ("· C1") is gone. Opening
  a workout from an earlier cycle still shows its cycle in the header.

---

## 0.12.2 — 2026-11-22 · At least the plan counts, older cycles open

| History (earlier cycle) | Workout detail |
|---|---|
| ![History](docs/screenshots/v0.12.2/history.jpg) | ![Workout detail](docs/screenshots/v0.12.2/workout-detail.jpg) |

### Changed
- **Meeting the plan** now means at least the planned reps and at least the planned weight,
  e.g. 87.5 kg where 85.6 kg was planned because of the plates at hand. Applies to the History
  checks and the set toggles on the Session screen (yellow-green only when a set falls short).
  Extra sets count too.

### Fixed
- **History**: workouts of earlier cycles can be opened. Tapping any workout shows its finished
  session inside the History tab, with cycle and group in the header and a back arrow to the list.

---

## 0.12.1 — 2026-11-22 · Clearer checks, real back navigation

| History | Session |
|---|---|
| ![History](docs/screenshots/v0.12.1/history.jpg) | ![Session](docs/screenshots/v0.12.1/session.jpg) |

### Changed
- **History**: exercises not done as prescribed get an orange-yellow check instead of a grey
  one, so they stand out from the green ones.
- **Session**: the back arrow returns to the screen the session was opened from (Overview,
  History, or another session) at the same scroll position, instead of going to the previous
  planned session. The forward arrow is gone. Opened from the tab bar, there's no back arrow.

---

## 0.12.0 — 2026-11-22 · History

| History | Workout detail |
|---|---|
| ![History](docs/screenshots/v0.12.0/history.jpg) | ![Workout detail](docs/screenshots/v0.12.0/workout-detail.jpg) |

### Added
- **History tab**: every finished workout, newest first, as one table with date, session and
  one row per exercise: each main lift, the accessory group, and each exercise added during the
  workout. A green check means done as prescribed (every planned set ticked at the planned reps
  and weight), a grey one means not. Tapping a workout of the current cycle opens its finished
  session with all sets and weights; workouts of earlier cycles are labelled C1, C2, …
- Finished sessions remember which exercises were added during the workout.

---

## 0.11.0 — 2026-11-22 · Main lifts work like accessory work

| Session | Sets dialog (main lift) | Finished session |
|---|---|---|
| ![Session](docs/screenshots/v0.11.0/session.jpg) | ![Sets dialog](docs/screenshots/v0.11.0/sets-dialog.jpg) | ![Finished session](docs/screenshots/v0.11.0/finished-session.jpg) |

### Changed
- **Main-lift cards** look and work like accessory cards: no more "Weight used" in the corner;
  the pen opens the sets dialog to change the number of sets and the weight and reps of each
  set. Main lifts keep just their prescription line (no "Last time").
- **Deviations only**: under the set toggles, a set shows its reps@weight only when it differs
  from the plan, without the unit ("3@144"), so values fit on one line.
- **Yellow-green** for a set that is ticked but done differently from the plan (other reps or
  weight), instead of the full green.
- **Finished sessions** list main lifts set by set, like accessory work.
- Data: finished main lifts store every set with its own weight and reps (data version 7).
  Existing data is converted automatically; a copy of the old data is kept.

---

## 0.10.1 — 2026-11-22 · Confirmations that always work

| Added exercise | Sets dialog | Confirmation |
|---|---|---|
| ![Added exercise](docs/screenshots/v0.10.1/added-exercise.jpg) | ![Sets dialog with Remove exercise](docs/screenshots/v0.10.1/sets-dialog.jpg) | ![Confirmation](docs/screenshots/v0.10.1/confirm-remove.jpg) |

### Fixed
- Confirmations use the app's own dialog instead of the browser's popup, which some browsers and
  embedded views block silently (the action then did nothing). Affects removing an added
  exercise, deleting an exercise, restoring a backup, sample data, deleting all data and
  starting the next cycle.

### Changed
- An exercise added during a session is removed from the dialog behind its pen ("Remove
  exercise", a small text button left of Cancel) instead of a × on the card.

---

## 0.10.0 — 2026-11-22 · Add exercises mid-workout, reorder accessory work

| Add exercise | Added exercise | Reordering | Session | Overview |
|---|---|---|---|---|
| ![Add exercise](docs/screenshots/v0.10.0/add-exercise.jpg) | ![Added exercise](docs/screenshots/v0.10.0/added-exercise.jpg) | ![Accessory work editor](docs/screenshots/v0.10.0/accessory-editor.jpg) | ![Session](docs/screenshots/v0.10.0/session.jpg) | ![Overview](docs/screenshots/v0.10.0/overview.jpg) |

### Added
- **Add exercise** during a workout: a button below the accessory work opens a dialog to pick a
  catalog exercise and set sets, reps, weight and rest. The exercise is for that session only
  (the group stays as it is), behaves like the rest of the accessory work and is saved with the
  finished session, so it shows in history and "Last time". While the session is open it can be
  removed again (×), dropping its logged sets.
- **Reorder accessory work**: in the Accessory work editor each exercise has a grip handle; press
  and drag it to change the order within a group. Tapping a row and scrolling still work; arrow
  keys on a focused handle move it one step.

---

## 0.9.0 — 2026-11-21 · Tidier Settings and new tab names

Settings is reorganised: the cycle, its main lifts and its accessory work share one card, editing
happens on sub-screens, and a new cycle can be started at any time. The tabs are renamed ahead
of a redesign.

| Overview | Session | Settings | Settings (lower part) |
|---|---|---|---|
| ![Overview](docs/screenshots/v0.9.0/overview.jpg) | ![Session](docs/screenshots/v0.9.0/session.jpg) | ![Settings](docs/screenshots/v0.9.0/settings.jpg) | ![Settings, lower part](docs/screenshots/v0.9.0/settings-bottom.jpg) |

| Accessory work editor | Exercise catalog | New cycle |
|---|---|---|
| ![Accessory work editor](docs/screenshots/v0.9.0/accessory-editor.jpg) | ![Exercise catalog](docs/screenshots/v0.9.0/exercise-catalog.jpg) | ![New cycle](docs/screenshots/v0.9.0/new-cycle.jpg) |

### Added
- **Start a new cycle** at any time (Settings → Current cycle): start date and main lifts,
  pre-filled with the current ones. The current cycle stays in the history; an open session in it
  is finished as it is. Exercises, groups and preferences are kept.
- **Exercise catalog** card in Settings; its pen opens the list of exercises (with each
  exercise's history) as a sub-screen.

### Changed
- **Current cycle** card holds start date, main lifts and accessory work, with "Start a new
  cycle" at the bottom.
- **Accessory work** shows as a compact summary, one line per exercise; its pen opens an editing
  screen with the groups, prescriptions and the add/remove controls.
- Tabs: **Plan** is now **Overview**; **Exercises** is now **History**, empty until its redesign.
  The exercise list moved to Settings → Exercise catalog.

---

## 0.8.0 — 2026-11-21 · Flexible main lifts

Main lifts are no longer fixed to squat, bench press and deadlift: any exercise from the catalog
can be one, and a cycle can have one, two or three of them.

| Main lifts (Settings) | Setup | Session | Exercise history | Plan |
|---|---|---|---|---|
| ![Main lifts](docs/screenshots/v0.8.0/main-lifts.jpg) | ![Setup](docs/screenshots/v0.8.0/setup.jpg) | ![Session](docs/screenshots/v0.8.0/session.jpg) | ![Exercise history](docs/screenshots/v0.8.0/exercise-history.jpg) | ![Plan](docs/screenshots/v0.8.0/plan.jpg) |

### Added
- **Main lifts** in Settings (was "1RM", now with a pen instead of the gear): edit mode has an
  exercise dropdown and a 1RM field per slot. Picking another exercise fills in the heaviest
  weight from its history; you can overwrite it. An exercise can only be in one slot.
- **One, two or three main lifts**: each dropdown has an empty entry. An empty slot's sets are
  left out of the whole cycle; sessions without a main lift show only their accessory work. At
  least one lift is required.
- The first-launch setup gets the same dropdowns (Squat / Bench Press / Deadlift by default).

### Changed
- Changing main lifts or 1RMs recalculates sessions you haven't finished; finished sessions
  keep what you did.
- Default exercise names all in title case ("Bench Press").
- Exercise history: the exercise name shows once, on the first card (the subtitle under the
  title is gone).
- Code clean-up: one shared dialog component for all dialogs, one component for the
  "6×4 @ 80 kg" line, shared limits for rest times and set counts, unused code removed.

### Fixed
- The rename dialog no longer saves an empty name when Enter is pressed.

---

## 0.7.0 — 2026-11-21 · Exercise history and personal bests

Each exercise gets its own history with personal bests, dates can be shown US-style, and the
app can be filled with sample data to try it out.

| Exercise history | Comment | Session | Plan |
|---|---|---|---|
| ![Exercise history](docs/screenshots/v0.7.0/exercise-history.jpg) | ![Comment dialog](docs/screenshots/v0.7.0/comment-dialog.jpg) | ![Session](docs/screenshots/v0.7.0/session.jpg) | ![Plan](docs/screenshots/v0.7.0/plan.jpg) |

| Settings |
|---|
| ![Settings](docs/screenshots/v0.7.0/settings.jpg) |

### Added
- **Exercise history** (Exercises → tap an exercise): every finished session the exercise was
  done in, newest first, as date and done sets ("6×4 @ 112 kg", same format as "Last time").
  A bubble icon opens the comment written on that card.
- **Personal bests**: the heaviest ticked set for exactly 1, 2, 3, 4 and 5 reps, each with the
  date it was first lifted. Empty means never done for that many reps; 0 means bodyweight.
- **Date format** in Settings → Preferences: 31.12. or 12/31, for week ranges, finished
  sessions and the history.
- **Use sample data** in Settings → Backup: a cycle in its second week with four finished
  sessions and Session 2.2 in progress today. Replaces the current data after a confirmation and
  keeps your unit and date format.

### Changed
- The exercise name is shown as text with a pen that opens a rename dialog; Delete moved to its
  own card at the bottom.
- The Units card is now **Preferences**, with a quieter switch (white pill on a gray track).

---

## 0.6.0 — 2026-11-21 · Units and tidier cards

Main lifts and accessory work now use the same "3×10 @ 30 kg" style, "Last time" is a compact
summary, and weights can be labelled in kg or lbs.

| Session | Accessory work | Plan |
|---|---|---|
| ![Session](docs/screenshots/v0.6.0/session.jpg) | ![Accessory work](docs/screenshots/v0.6.0/accessory.jpg) | ![Plan](docs/screenshots/v0.6.0/plan.jpg) |

| Accessory work (Settings) | Units |
|---|---|
| ![Accessory work in Settings](docs/screenshots/v0.6.0/settings-accessory.jpg) | ![Units](docs/screenshots/v0.6.0/units.jpg) |

### Added
- **Units** card in Settings, between Backup and Reset: switch between kg and lbs. It changes the
  label everywhere (history included); numbers are not converted.

### Changed
- Main lifts show their prescription as "6×4 @ 80 kg" instead of percentages, on the Session
  card, in finished sessions and in the Plan's Next up card.
- "Last time" on accessory cards is a compact summary: sets with the same weight are grouped in
  order, equal reps as "3×10", different reps as "10-9-7", e.g. "2×10 @ 40 kg, 10-7 @ 45 kg".
  Bodyweight-only work reads "3×10 reps". Only ticked sets count.
- Accessory cards: the pen sits beside the two text lines and is larger, and the set columns line
  up with the timer segments below.
- "Secondary groups" is now called **Accessory work**.

### Removed
- The group pill on accessory cards and the "sets × interval" text on the timer.

---

## 0.5.0 — 2026-11-20 · Rest timer and prescribed accessories

Every exercise card gets an interval timer, secondary exercises get a prescription, and their
cards are much more compact. The app is now online at
[mrnh.github.io/training-cycle-app-react](https://mrnh.github.io/training-cycle-app-react/).

| Session | Secondary exercises | Editing sets | Plan |
|---|---|---|---|
| ![Session](docs/screenshots/v0.5.0/session.jpg) | ![Secondary exercises](docs/screenshots/v0.5.0/secondary.jpg) | ![Sets dialog](docs/screenshots/v0.5.0/sets-dialog.jpg) | ![Plan](docs/screenshots/v0.5.0/plan.jpg) |

| Groups (Settings) | Prescription | Exercises |
|---|---|---|
| ![Groups](docs/screenshots/v0.5.0/settings-groups.jpg) | ![Prescription dialog](docs/screenshots/v0.5.0/prescription-dialog.jpg) | ![Exercises](docs/screenshots/v0.5.0/exercises.jpg) |

### Added
- **Rest timer** on every exercise card in the open session: a bar with one segment per set,
  "Set 2 · 1:12 left" and the total time. Start runs it for interval × sets; ticking sets doesn't
  change it. Pause / Resume, and a reset icon while paused. One timer runs at a time, and it
  keeps the right time after a reload or switching apps. The clock (default 2:00) opens a dialog
  to set the interval, 0:15 to 10:00 in 15-second steps.
- **Prescriptions for secondary exercises:** in Settings, each group entry holds sets, reps,
  weight (0 = bodyweight) and its rest interval, edited in a dialog. Session cards show it
  ("3×10 @ 30 kg"), pre-fill the sets with it and start the timer with its rest time. "Last time"
  stays as a reference. Finished sessions keep the prescription they had.
- **Ten more default exercises:** Back Extensions, Bulgarian Split Squat, Dips, Nordic Curls,
  Overhead Press, Pullups, Reverse Nordic Curls, Seal Rows, Tuck-Ups and V-Ups.
- **Online version** on GitHub Pages, published automatically from every push to `main`. Data
  still stays on each device.

### Changed
- **Compact secondary cards:** numbered set toggles like the main lifts, each set's values under
  it, and a pen that opens a dialog to edit weight and reps of all sets and add or remove sets.
- Sessions are named "Session 1.2" everywhere (was "W1 S2" and "Week 1 · Session 2").
- Sets are written reps@weight ("8@15kg"), matching "6×4 @ 80%"; without external weight just
  "10 reps".
- Finish dialog: "Marking this session as finished prevents it from being changed afterwards."
- All sizes, colours, weights and spacing come from one set of design tokens (`index.css`):
  five text sizes, two weights, a 4px spacing scale.

### Data
- Group entries now store their prescription and rest; existing ones get 3×10 @ 0 kg and 2:00.
  The new default exercises are added unless one with the same name exists. A copy of the data
  from before each conversion is kept on the device.

---

## 0.4.0 — 2026-11-20 · Starting a session

Sessions are now started and finished in order, with only one open at a time.

| Plan | Session in progress | Starting the next one | Preview |
|---|---|---|---|
| ![Plan](docs/screenshots/v0.4.0/plan.jpg) | ![Session in progress](docs/screenshots/v0.4.0/session.jpg) | ![Start dialog](docs/screenshots/v0.4.0/start-dialog.jpg) | ![Preview](docs/screenshots/v0.4.0/preview.jpg) |

### Added
- **Start session:** the next session in order has a "Start session" button at the top. Only a
  started session can be logged, and only it shows "Finish session" at the bottom. It shows
  when it was started ("In progress since 18:05").
- **One open session at a time:** starting the next session while one is still open finishes the
  open one as it is, after a dialog that lists its main-lift sets not ticked.
- **Preview:** every other unfinished session shows its planned lifts, weights and secondary
  exercises without any controls, and links to the session to do first.

### Changed
- Plan: the top card says "In progress" while a session is open, otherwise "Next up". The open
  session's dot is light green.
- The Session tab opens the session in progress, otherwise the next one to start.

### Data
- Each cycle stores its open session. Sessions that were started but not finished before this
  version are removed when the data is converted; finished sessions stay. A copy of the data from
  before the conversion is kept on the device.

---

## 0.3.0 — 2026-11-19 · Exercise catalog and finishing sessions

Exercises now live in one catalog that the groups pick from, and a session is saved permanently
once you finish it.

| Plan | Session | Finishing | Finished session |
|---|---|---|---|
| ![Plan](docs/screenshots/v0.3.0/plan.jpg) | ![Session](docs/screenshots/v0.3.0/session.jpg) | ![Finish dialog](docs/screenshots/v0.3.0/finish-dialog.jpg) | ![Finished session](docs/screenshots/v0.3.0/finished-session.jpg) |

| Exercises | One exercise | Groups (Settings) | Cycle complete |
|---|---|---|---|
| ![Exercises](docs/screenshots/v0.3.0/exercises.jpg) | ![Exercise](docs/screenshots/v0.3.0/exercise.jpg) | ![Groups](docs/screenshots/v0.3.0/settings-groups.jpg) | ![Cycle complete](docs/screenshots/v0.3.0/cycle-complete.jpg) |

### Added
- **Exercise catalog:** the Exercises tab lists every exercise, including squat, bench press and
  deadlift. Each row opens the exercise's screen (rename and delete for now; its history comes
  later). Deleting is blocked while an exercise is a main lift or in a group.
- **Groups in Settings:** groups A, B and C pick exercises from the catalog. One exercise can be in
  several groups, and a main lift can also be a secondary exercise.
- **Finish session:** an open session is a draft that is saved on every tap. "Finish session"
  (confirmed in a dialog that lists main-lift sets not ticked) saves it permanently. Finished
  sessions are shown read-only, and later group or name changes don't affect them.
- **Cycle complete:** once week 9 session 3 is finished, Plan shows the new 1RMs and "Start next
  cycle". A re-test that wasn't ticked keeps the old 1RM.

### Changed
- Plan dots, "x of 27 sessions done", "last time" hints and the re-test results count finished
  sessions only.
- Each cycle stores which exercises are its three main lifts (squat, bench press and deadlift;
  there is no screen to change them yet).
- Tapping the tab you're on returns it to its first screen.

### Data
- Stored data and older backups are converted automatically. Sessions whose main-lift sets were
  all ticked become finished sessions; the rest stay drafts. A copy of the data from before each
  conversion is kept on the device.

---

## 0.2.0 — 2026-11-19 · Redesigned session cards

The main lifts in a session are now one compact card each: tap a numbered button per set instead
of filling in a row per set.

| Session | Changing the weight | Plan | Exercises | Settings |
|---|---|---|---|---|
| ![Session](docs/screenshots/v0.2.0/session.jpg) | ![Weight dialog](docs/screenshots/v0.2.0/weight-dialog.jpg) | ![Plan](docs/screenshots/v0.2.0/plan.jpg) | ![Exercises](docs/screenshots/v0.2.0/exercises.jpg) | ![Settings](docs/screenshots/v0.2.0/settings.jpg) |

### Changed
- **Main-lift cards:** one card per lift with numbered set buttons (48 px) spread across the card,
  instead of a row with weight, reps and tick for every set. Ticked sets turn green.
- **Prescription line** "6×3 @ 80% · **80 kg**": the planned weight is bold, in the lift name's
  colour (black, or white in dark mode).
- **Weight used** is shown top right as text with a pen icon, aligned with its label. Removed the
  "Variant" pill and the reps field (reps come from the prescription).

### Added
- **Weight dialog:** the pen opens a dialog showing the planned weight, with a number field,
  "Use planned weight", Cancel and Save. The new weight applies to all sets of that lift; a weight
  that differs from the plan is shown in purple.

### Fixed
- Exercise history and "last time" only count sets that were actually ticked. Before, changing the
  weight of a lift before training showed up as six empty sets in its history.

---

## 0.1.0 — 2026-11-19 · First version

The first usable version: a 9-week cycle of the Russian Masters Program (3 main lifts), with squat,
bench press and deadlift and three sessions a week.

| Plan | Session | Secondary exercises | Exercises | Settings |
|---|---|---|---|---|
| ![Plan](docs/screenshots/v0.1.0/plan.jpg) | ![Session](docs/screenshots/v0.1.0/session.jpg) | ![Secondary exercises](docs/screenshots/v0.1.0/session-secondary.jpg) | ![Exercises](docs/screenshots/v0.1.0/exercises.jpg) | ![Settings](docs/screenshots/v0.1.0/settings.jpg) |

### Added
- **Plan:** "Next up" card, 9 weeks × 3 sessions with dates (`23.11. – 29.11.`), session dots for
  done / next / started, and a progress bar with "x of 27 sessions done". Fits one iPhone screen
  without scrolling.
- **Session:** sets with weight, reps and a tick. Values save instantly — no "finish" button.
  Previous/next arrows to move between sessions.
- **Program rules:** each session pairs one lift's variant 2 (progressing volume, then intensity)
  with another lift's variant 1 (6×2 @ 80%). Weights are 1RM × %, rounded to one decimal.
- **Re-test:** the week-9 single at 105% becomes the 1RM for the next cycle; "Start next cycle"
  appears once all three re-tests are done, and old cycles stay in the history.
- **Secondary exercises** in groups A/B/C (one group per session), with "last time" hints,
  adjustable set count and per-exercise history.
- **Comments** per exercise and a note per session.
- **Settings:** start date and 1RM in one "Current cycle" box; 1RM editing behind the gear icon with
  a warning and Cancel/Save; backup export/import (JSON); delete all data; version number.
- **Storage:** everything is kept on the device in IndexedDB, works without a server.
- Mobile layout: bottom tab bar, large tap targets, light and dark mode, safe-area support.

### Fixed during development
- The Session tab no longer jumps to the next session when the last set is ticked.
- Date fields no longer overflow their box in iPhone Safari.
- Starting a cycle and adding exercises work when the app is opened over the local network (plain http).
