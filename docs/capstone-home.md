# Capstone: Home, redesigned for the person who arrives

Lesson 41, 2026-12-12. This lesson uses the whole method on one page: research, a principle, a design, then
measurements, and finally the experiment that would confirm the result with real learners.

## 1. Why Home

The heuristic evaluation (`docs/heuristic-evaluation.md`, heuristic 8) left one page-level finding open, at
severity 2. Home is long: 7 sections, about 5,100px on a desktop and 7,500px on a phone. It also warned against
cutting sections on a guess, because nobody knew which sections learners use. So the capstone doesn't delete
anything. It asks a narrower question that can be answered without usage data: **does each person who arrives
see their own next step first?**

## 2. Research: who arrives, and what they come to do

| Who | How we know they are here | Their job on Home |
| --- | --- | --- |
| Newcomer | Not signed in | Find out what Sarvaikam is and where to start: the hero, paths and practice. |
| Returning learner | Signed in, path and goal chosen, lessons finished | Carry on where they stopped: Momentum's Continue. |

The returning learner is the person the metrics care most about. Coming back and continuing is the habit
`docs/metrics.md` measures. Before this lesson, that person saw the same page as a newcomer: a marketing hero that
asks them to find a learning path, which they already have.

Measured with the audit server, signed in as a learner who is part-way through Kubernetes and who has chosen a
path and a daily goal:

| | Laptop 1366×768 | Desktop 1280×900 | Phone 390×844 |
| --- | --- | --- | --- |
| Where Continue sits (screens down) | 2.04 | 1.74 | 0.96 (just below the first screen) |
| Primary buttons on the first screen | "Find your learning path" | "Find your learning path" | 3: Find a path, Start the course, Continue |
| Page height | 5,911px | 5,911px | 8,743px |
| Layout shift while data loads (slow network) | 0.000 | 0.000 | **0.245** (poor: Google's "good" limit is 0.1) |

On the phone, Momentum appeared above the fold only once progress had loaded, and pushed everything below it down
by about 500px.

## 3. Principles applied

- **Know the user's goal** (L33, L34). One page can serve two audiences if it changes shape for each of them.
- **Next step in view** (pattern 3) and **Pop out what's next** (pattern 7). The returning learner gets exactly
  one primary action on the first screen, and it is Continue.
- **Page-shaped loading** (pattern 4). The layout is chosen before the session check finishes, using
  `signedInHere()`, so the hero never flashes and gets swapped out. A placeholder the size of Momentum holds the
  space.
- **Satisficing** (L39). No section is removed. Only their order changes, and so does the hero, which only
  newcomers need.

## 4. The design

A returning learner sees, in order:

1. A heading: "Welcome back, *name*."
2. Momentum, with the Continue card first on phones.
3. On phones, the jump to the library search.

Everything else follows unchanged: the new course (its button is now secondary for learners), paths, the
interview workshop, the skill map, the library and business access. The newcomer's page is the same as before.

A visitor counts as a learner if they are signed in, or if the device has signed in before and the session check
hasn't finished yet. A failed progress load shows its Reload message in Momentum's place.

## 5. Measured after

| | Before | After |
| --- | --- | --- |
| Continue, laptop | 2.04 screens down | **0.51** |
| Continue, desktop | 1.74 | **0.44** |
| Continue, phone | 0.96 | **0.33** |
| Primary buttons on the first screen (all three sizes) | the wrong one, or 3 competing | **Continue only** |
| Page height, laptop and desktop | 5,911px | 5,008px |
| Page height, phone | 8,743px | 8,569px |
| Layout shift on the phone, slow data | 0.245 | **0.004** |
| Newcomer's page (30 screenshots, signed out) | | unchanged |
| WCAG audit (`wcag.cjs`), signed in with progress | | only the reviewed avatar exception |
| Contrast failures | | 0 |

## 6. What this doesn't prove, and the test that would

The measurements show where things sit on screen. They don't show that learners continue more often. That needs
real learners, so it is written as an experiment (method in `docs/experiments.md`):

- **Question:** do returning learners who land on Home open a lesson more often?
- **Metric:** of returning learners' Home visits, the share followed by a lesson opened within 5 minutes.
- **Guardrail:** newcomers' rate of starting a path must not drop. Their page didn't change, so a drop would
  mean the test is broken.
- **Size:** if the current rate is about 40% and the redesign lifts it to 50%, the test needs 388 learners per
  version, 776 in all (`node scripts/design-audit/sample-size.cjs 0.40 0.50`). Run it until each version has that
  many, not until the numbers look good.
- **Before that:** the onboarding usability test (`docs/usability-test-onboarding.md`) can add one task: "You
  are back after a few days. Carry on with your course." Record the time to the first click and where people
  look first.

## 7. Left for later

- **Done (2026-12-13):** on a phone, a newcomer's first screen had two filled buttons ("Find a path" and the new
  course's "Start the course"). The course promo is now a secondary button for everyone (follow-up below).
- Whether the lower sections earn their place is still the open question from heuristic 8. It needs the section
  view metrics from `docs/metrics.md`.

### Follow-up: the hero comes first (2026-12-13)

- **Asked by the owner:** "the main page should be like a great main page". A new account (signed in, no path
  chosen) opened with the setup form, then "Welcome back" over an empty progress block; the headline sat 860px down
  on desktop and 1,232px on a phone.
- **Change:** an account that has not chosen a path is still a newcomer, so it gets the hero first and the setup
  card right after it. The hero's main button is "Choose your path", which jumps to the card and moves focus there.
  While the card shows, the paths grid (the same paths again) is hidden. The course promo is a secondary button for
  everyone, so each audience has one primary action. A returning learner's Home is unchanged, and so is a signed-out
  visitor's (they never see the card).

| Measure (new account, `probes/herofirst.cjs`) | Before | After |
|---|---|---|
| Headline from the top, desktop / phone | 860 / 1,232px | 225 / 115px |
| Setup card from the top, desktop / phone | 124 / 84px | 1,095 / 383px (one tap on "Choose your path": 100 / 80px, focused) |
| Page height, desktop / phone | 5,343 / 9,123px | 4,854 / 7,169px |
| Layout shift while the account loads (`cls.cjs`, API held 1.5s), phone / desktop | 0.826 / 0.391 | 0.000 / 0.001 |

- **Cost found by re-measuring:** Sarvaikam learns who the user is from the server, so Home first drew the
  returning-learner layout for any device that had signed in, then swapped to the hero (0.142 / 0.288). A device
  that has seen a chosen path (saved on every device the account signs in on) or a skip now gets the learner layout
  at once; one without gets the hero and a placeholder that holds the card's space. A returning learner on a device
  that has never loaded their account still gets the hero first and then their layout; that is the price of the
  guess.

### Follow-up: the phone onboarding actions (2026-12-13)

- **Problem:** on a 390×844 phone "Start learning" and "Skip for now" sat 1.77 screens down the card, 2.14 and
  2.21 at 360×740, so the next step was never in sight (heuristic 6, recognition rather than recall).
- **Change:** the same idea as L24's sticky column on wide screens. Below `lg` the action row sticks to the bottom
  of the form, just above the floating tab bar. It reports its height to the page's `scroll-padding-bottom`, and
  each path radio has a bottom scroll margin, so a focused card is never hidden behind it.
- **Measured on Learn's build of the same component** (`probes/onb2.cjs`): Start and Skip on screen at 0 → 5 of 5
  scroll points (390, 360, 768); worst share of a focused path card hidden behind fixed bars 46% → 0%.
