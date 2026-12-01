# Architecture

This document explains how Present is put together and why. It is written for judges, new contributors, and AI coding agents reading the repository through Graphify.

## Design goals

1. **Zero cost, zero maintenance.** A school should be able to run it with no budget and no IT staff.
2. **No student data leaves the computer.** Privacy by architecture, not by policy.
3. **Works with whatever export the school already has.** No integration project.
4. **Every number is explainable.** Staff and families should be able to understand why a student was flagged. No black-box model.

These goals drove the three big decisions below.

## Decision 1: everything runs in the browser

There is no backend. The browser parses the CSV (PapaParse, in a Web Worker for real uploads), runs the engine, renders the results, and prints the letters.

- *Why:* a server would need hosting, accounts, security reviews, a data processing agreement with the district, and someone to maintain it. Without one, the privacy story is simple: the data never moves.
- *Cost:* state is lost when the tab closes. That is a feature for student records. Only settings and the outreach log (student IDs and dates) persist, in localStorage.
- *Performance:* 109,440 period-level rows for 320 students analyze in about 110 to 130 ms on a laptop. A district-sized export (tens of thousands of students) would be the point to move the engine into a Web Worker, which it is ready for because it is pure.

## Decision 2: a pure, framework-free engine

`src/engine` has no React, no DOM, and no network code. `analyzeSchool()` takes rows and a column mapping and returns plain objects.

- It is unit-tested in Node (`tests/engine`).
- The seed script and `scripts/inspect-sample.js` run the real engine from the command line.
- It could move to a worker, a server, or a nightly job unchanged.

### Pipeline

```
analyzeSchool({ attendanceRows, attendanceMapping, rosterRows, rosterMapping, settings })
  ingest/normalizeRows.normalizeAttendance   rows -> typed records, warnings for bad rows
  ingest/normalizeRows.normalizeRoster       rows -> Map(studentId -> guardian, language, address)
  calendar.buildCalendar                     school days = dates present in the export
  dailyStatus.buildDailyStatus               period records -> one status per student per day
  for each student:
    dailyStatus.toDayList                    ordered days over the calendar
    metrics.computeMetrics                   absences, rate, recent vs prior windows
    tiers.tierFor                            Attendance Works tier
    projection.projectAttendance             forward rate, end-of-year projection, crossing date
    patterns.detectPatterns                  findings from 6 detectors, sorted by weight
    priority.priorityScore                   who to look at first
  school-wide: tier counts, weekday rates, grade stats, typical absences per grade
  priority.thisWeekGroups                    "call today" and "heading toward chronic" lists
```

### Key definitions

- **Absent day:** with period data, a student who misses more than half the day's periods is absent for the day; missing fewer is a *partial* day (the missed periods are kept for the period detectors). Without period data, the daily code decides.
- **Chronic absence:** missing 10% or more of enrolled days, counting excused and unexcused absences and out-of-school suspension, as in federal reporting.
- **Tiers** (Attendance Works): on track under 5%, at risk 5 to 10%, chronic 10 to 20%, severe 20% or more. Students with fewer than 10 enrolled days are not tiered.
- **Enrolled days:** if the export lists present days, a missing date means not yet enrolled. If it lists only absences, a missing date means present, and every school day counts as enrolled.

### Projection math

Forward rate `r` blends the last 15 school days with the season so far:

```
r = 0.5 * recentRate + 0.5 * seasonRate        (once a student has 30+ enrolled days)
projectedAbsences = absences + r * remainingSchoolDays
```

A student who is not chronic yet is **heading toward chronic** when the projected end-of-year rate reaches 10%. The day they cross the line solves

```
(a + r*d) / (e + d) >= 0.10    =>    d >= (0.10*e - a) / (r - 0.10)
```

where `a` is absences so far and `e` is enrolled days. It only has a solution when `r > 0.10`. The date is estimated by stepping forward `d` weekdays from the last day in the data, and the UI always says "around" because future holidays are unknown. `tests/engine/analysis.test.js` checks this with hand-computed numbers.

### Pattern detectors (`src/engine/patterns/`)

Each detector is a pure function `(days, context) -> finding | null`. A finding has a `type`, a `weight`, a plain-English `title` and `detail`, a `suggestion` for staff, and `evidenceDates` that the UI outlines on the register grid.

| Detector | Fires when | Why it matters |
|---|---|---|
| `streaks` (ongoing) | Absent the last 3+ school days in the data | Call home today |
| `dayOfWeek` | 3+ absences on one weekday, at least 40% of all absences, at 2.5x the rate of other days | Recurring cause: custody handoff, job, sibling care |
| `dayOfWeek` (long weekend) | 4+ absences, 75%+ on Mondays and Fridays | Travel or family schedules |
| `periodSkip` | 4+ partial days missing the same period, 50%+ of partial days | First period: transport or sleep. Last: leaving early. Middle: avoiding one class |
| `recentDecline` | 3+ absences in the last 15 days, at least double the earlier rate | Something changed |
| `streaks` (past) | 3+ days in a row earlier in the year | Usually illness when excused |

Weights order the findings: an ongoing streak first, then specific patterns (they point to a cause), then a general drop, then a past streak. To add a detector, write one file in `patterns/` and add it to `DETECTORS` in `patterns/index.js`.

### Priority

Students heading toward chronic absence rank above students already chronic, because research on nudges finds the biggest effect for students near the line. Anyone out right now ranks above everyone. See `priority.js`.

## Decision 3: letters are printed by the browser, not generated as PDFs in JavaScript

`outreach/letters.js` builds each letter as plain data; `components/LetterView.jsx` renders it; `components/PrintLetters.jsx` puts every selected letter into a hidden `#print-root` that is the only thing visible in print CSS.

- *Why:* browsers shape Arabic and Bengali script correctly. JavaScript PDF libraries generally need large embedded fonts and custom shaping to do the same, and get it wrong without them.
- Arabic letters set `dir="rtl"` and wrap names, phone numbers, and counts in Unicode bidi isolates (U+2068 to U+2069) so a Latin name never scrambles the sentence.
- Bengali letters use Bengali numerals and correct ordinal grade names.
- Fonts (Public Sans, Source Serif 4, Noto Sans Bengali, Noto Naskh Arabic) are bundled, so the deployed app makes no third-party requests.

### Letter content

Following the nudge-letter studies: the child's actual absence count, a comparison with the median absences in the same grade (shown as two bars), a reminder that families matter, and an offer of help. The tone follows the tier (`checkin`, `concern`, `meeting`). The comparison sentence is dropped when the student is not above the typical classmate, so a letter never makes a false claim.

### Adding a language

Copy `src/outreach/templates/en.js`, translate the strings, and register it in `templates/index.js` (including the words a roster might use for it in `MATCHERS`). `tests/outreach/letters.test.js` automatically checks every registered language for every letter type.

## UI layer

- `App.jsx` holds top-level state and switches screens. It contains no analysis logic.
- `state/useSchoolData.js` owns the pipeline (files or sample, parse, detect, analyze) and the screen phase.
- `pages/` are the four screens. `components/` are reusable pieces.
- **RegisterGrid** is the signature visual: a student's attendance laid out like a paper roll book (weeks across, weekdays down). Every status has a shape as well as a color, so it reads in grayscale and for color-blind users.
- Accessibility: keyboard focus styles, labeled SVG charts with screen-reader tables, a dialog with Escape to close, and reduced-motion support.

## Testing

`npm test` runs 45 Vitest tests:

- `tests/engine/ingest.test.js`: column detection on real-world header names, codes, dates, bad rows.
- `tests/engine/analysis.test.js`: daily status, metrics, tiers, projection math, end-to-end `analyzeSchool`, absences-only exports.
- `tests/engine/patterns.test.js`: each detector, positive and negative cases.
- `tests/outreach/letters.test.js`: language matching, every language and letter type, RTL isolation, Bengali numerals, CSV export.

## What we would build next

- An SMS sender behind the school's existing messaging provider, opt-in per district.
- A "positive" letter for students who improved, which research also supports.
- A Traditional Chinese template and more languages from district demographics.
- Optional encrypted local save, for schools that want history across sessions.
