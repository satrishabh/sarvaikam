# Heuristic evaluation of the Sarvaikam app

Lesson 32, 2026-12-12. This evaluation checks `frontend/` against Jakob Nielsen's ten usability heuristics. The
evidence comes from the design audits (`frontend/scripts/design-audit/`) and from reading each flow. It was done on
branch `design/core-principles` after lessons 7–31.

**Severity** uses Nielsen's scale:

| Score | Meaning |
|---|---|
| 0 | Not a problem |
| 1 | Cosmetic |
| 2 | Minor |
| 3 | Major |
| 4 | Must fix |

A heuristic evaluation finds likely problems quickly. It doesn't show how often real learners hit them; usability
testing (Lesson 33) and metrics (Lesson 34) do that.

## Scorecard

| # | Heuristic | Verdict | Worst open finding (severity) |
|---|---|---|---|
| 1 | Visibility of system status | Holds | none |
| 2 | Match between the system and the real world | Fixed in L32 | none |
| 3 | User control and freedom | Holds | none |
| 4 | Consistency and standards | Fixed after L41 | none |
| 5 | Error prevention | Holds | none |
| 6 | Recognition rather than recall | Holds | none |
| 7 | Flexibility and efficiency of use | Fixed after L41 | none |
| 8 | Aesthetic and minimalist design | Partly addressed in L41 and on 2026-12-13 | A new account's Home is 4,854px on desktop and 7,169px on a phone (was 5,343 and 9,123): it opens with the hero, and the paths grid that repeated the setup card waits until the card is gone (`docs/capstone-home.md`). Signed out it is 5,138 and 7,530px. Whether the lower sections earn their place still needs data (2) |
| 9 | Help users recognise, diagnose and recover from errors | Fixed in L32 | none |
| 10 | Help and documentation | Partly | No help page on how Sarvaikam works (2) |

## Evidence

### 1. Visibility of system status: holds

- Loading pages show skeletons shaped like the page, so nothing jumps when content arrives. Layout shift is under
  0.1 on every page (L21).
- Saving shows its state. "Mark complete" reads "Saving…" and then "Loading progress…".
- Uploads show a percentage, then "Verifying your file…".
- Skill-map search results are announced to screen readers (L22).
- Every page marks its section in the navigation (L23).

### 2. Match between the system and the real world: fixed in L32

Before Lesson 32, a failed request could show the raw status: "Request failed (502)", "Internal Server Error" or
"Not Found". It appeared on 3 of 18 measured failure screens, and on profile, sign-in and admin screens that show
`cause.message`. `src/errors.ts` now turns every status into a plain sentence.

The words the app uses elsewhere are the learner's own: levels are Starter, Intermediate, Advanced and Deep Dive,
and paths are grouped by what you want to do ("Build with AI", L20).

### 3. User control and freedom: holds

- "Mark complete" toggles back.
- Onboarding can be skipped.
- Swipe cards have Back.
- The assistant's answer can be stopped while it streams.
- Daily goals can be changed at any time.

### 4. Consistency and standards: holds

- Buttons are chosen by variant and size, and `lint:buttons` rejects one-off looks (L29).
- One label style (`.badge`, L30) and one eyebrow style (the "extra" consistency commit).
- `/design-system` shows every role and component.

Fixed (was severity 1): confirmations used the browser's `window.confirm()`, which looks different in every browser
and nothing like the app, for example "Delete this reel?" and "Clear your saved notes for this question?". All of
them now ask through `confirmAction` (`src/components/ConfirmDialog.tsx`): the app's own dialog, with a title that
asks the question, a button named after the action ("Clear notes", not "OK"), Cancel focused first and Escape to
cancel. A test in `tests/routes.test.cjs` fails if `confirm(` comes back anywhere else in `src/`.

### 5. Error prevention: holds

Every destructive action asks first: deleting a lesson, a reel or a resource; removing a section; replacing text
with a file; discarding unsaved changes; clearing notes; signing out everywhere. Deleting a lesson says "This cannot
be undone."

### 6. Recognition rather than recall: holds

- Onboarding's next step stays in view (L24).
- The lesson to open next stands out on the topic page (L27).
- A lesson offers "Continue from …" where you left off.

### 7. Flexibility and efficiency of use: holds

- Keyboard shortcuts exist for reading.
- Each lesson has search, and lessons have a swipe-card mode.

Fixed (was severity 1): the shortcuts were listed only in Settings. The only keys are the swipe deck's, so the hint
is in the deck: where the pointer is a mouse it reads "→ next · ← back · Esc close" (keys drawn with one `.kbd`
style, shared with Settings), and on a touch screen it still says to swipe. Back and Next carry
`aria-keyshortcuts`, so screen readers announce the keys too.

Checking it found a worse problem (severity 3): on phones and tablets the deck could not be opened at all. The
lesson's toolbar row was hidden below 1024px (2026-11-08), and "Swipe cards" was added to that row two days later,
so the touch feature never had a way in on a touch screen. "Save for later" was hidden with it. The row shows on
phones now, without the topic link, which "Lesson details" already offers. On Learn's build that costs 94px before
the lesson text at 390×844.

### 8. Aesthetic and minimalist design: open question

Home has seven sections: 5,087px tall on desktop and 7,530px on a phone. Each section is clean on its own (contrast,
spacing and type are enforced). Whether learners use the lower sections is unknown. That is a question for Lesson 34
(metrics), not something to cut on a guess.

One cut needed no data (2026-12-13): while the setup card shows, it lists every path, and the paths grid below
listed the same paths again. The grid now waits until the card is gone. With the hero first, a new account's Home is
4,854px on desktop and 7,169px on a phone (was 5,343 and 9,123).

### 9. Help users recognise, diagnose and recover from errors: fixed in L32

The lesson page used to call every failure "Let's find your next step" and offered "Sign in" during a server
outage. It now tells three cases apart and offers the step that fits:

| Failure | Heading | Action offered |
|---|---|---|
| Outage | "We couldn't load this lesson" | Try again |
| Missing lesson | "This lesson isn't here" | Back to the topic |
| Locked lesson | "This lesson needs access" | Sign in |

Learner pages that fail to load their library say so in plain words and offer "Try again" (from L21).

### 10. Help and documentation: partly

- Every lesson has "Ask Claude".
- Form fields explain themselves (`.field-help`).
- The design system is documented for people who build pages (`/design-system`).

Open finding (2): nothing explains, in one place, how Sarvaikam works. Paths, topics, levels, marking lessons
complete, the daily goal and the assistant are each introduced only where they appear.

## Next

| Finding | Severity | Where it goes |
|---|---|---|
| The two severity-2 findings (home length, a help page) | 2 | To be decided with data from Lessons 33–34 |
| Shared confirm dialog | 1 | Fixed after Lesson 41 (`ConfirmDialog.tsx`) |
| Shortcut hint | 1 | Fixed after Lesson 41 (hint in the swipe deck) |
| Swipe deck unreachable on phones and tablets | 3 | Fixed after Lesson 41 (found while checking the hint) |
