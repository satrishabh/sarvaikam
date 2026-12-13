# Design learning in the Sarvaikam app: handoff

Updated 2026-12-12. The owner is learning design principles from the basics up, using Learn as the textbook (see
`docs/design-learning.md` in satrishabh/learn and the reference page
https://claude.ai/artifact/QkHtsfo2UagmE3tErkdGUf). Each lesson finds a real problem, explains the principle, fixes
the code, and measures before and after. This file covers those lessons in this app's `frontend/`.

## Where things are

| What | Where |
|---|---|
| Branch | `design/core-principles`, made from `feat/claude-assistant` (main lacks the assistant UI). Pull request #23 into `feat/claude-assistant`. |
| Lessons 7–25 | Ported from Learn, one commit per lesson (`design(Lnn): ...`), each with its own measurements. |
| Lessons 26–41 | Done here first, on this app's own pages, then listed below for porting back to Learn. |
| Audit scripts | [frontend/scripts/design-audit/](../frontend/scripts/design-audit/) |
| Design docs | `patterns.md`, `decisions.md`, `accessibility.md`, `heuristic-evaluation.md`, `usability-test-onboarding.md`, `metrics.md`, `experiments.md`, `hci-papers.md`, `capstone-home.md`, all in `docs/` |
| Living style guide | `/design-system`, generated from `design-tokens.json` and the real component classes (L30) |
| Backend change | content-service `V11__path_goal.sql`: paths carry a `goal` (L20) |

`frontend/` started as a copy of Learn's UI. Most files were byte-identical to Learn before its design work. Each
Learn lesson commit was replayed with a three-way merge, then adapted where this app differs: sign-in, the Claude
assistant (`AssistantPage`, `AssistantPanel`), the admin pages and the content service.

## What the build enforces

`npm run build` runs seven lints first: `lint:colors`, `lint:type`, `lint:radius`, `lint:spacing`, `lint:focus`,
`lint:motion` and `lint:buttons` (L29: a button's look is chosen by variant and size, never adjusted in place).
Each lint has an escape-hatch comment that must give a reason (`allow-raw-color`, `allow-button-override` and so
on). `npm run test:learning` includes route coverage: nginx must serve every app route (L40).

CI (`.github/workflows/ci.yml`, job `frontend-visual`) builds the base branch and the change, diffs 30
screenshots, and puts the report on the pull request (L31). It reports and never fails (`decisions.md` D1).

## Running the audits

The audits need a build, Learn's content as JSON, and Playwright, which is not an app dependency:

```sh
# once: Learn's content, and Playwright and axe-core outside the app's dependencies
node scripts/build-content.mjs --out <data>        # in satrishabh/learn
npm i --no-save playwright@1.65.2 axe-core@4       # in a folder outside this repo
# each time
cd frontend && npm run build
PLAYWRIGHT_PATH=<that folder>/node_modules/playwright PW_CHANNEL=msedge \
  AUDIT_SIGNED_IN=1 node scripts/design-audit/contrast.cjs dist <data>
```

`server.cjs` serves `dist/` like nginx and answers `/api/*` with mocks:

- `AUDIT_SIGNED_IN=1` signs in a learner.
- `AUDIT_PROGRESS=1` adds progress: one topic finished, Kubernetes half done (the most recent), and a path and a
  daily goal chosen.

The CI visual diff uses the small committed `fixture/` in place of `<data>`. Rebuild it with
`make-fixture.cjs`.

| Script | Measures | Result on this branch |
|---|---|---|
| `wcag.cjs` | axe-core A/AA, plus reflow, text spacing, focus not obscured, label in name, keyboard, titles, headings, input purpose, consistent help (set `AXE_PATH`) | 0 signed out; signed in, one reviewed exception (L40) |
| `contrast.cjs` | text and placeholder contrast as rendered: light, dark, four reader themes | 0 failures |
| `focus.cjs` | Tab through the pages: visible 2px ring, 3:1, not hidden | 0 problems in 1,210 stops (L30) |
| `targets.cjs` | tap targets under 44px at phone width | none |
| `cls.cjs` | layout shift with every API call held 1.5s; signed in, a device that signed in before | all pages under 0.1 (Home on a phone, signed in: 0.245, now 0.004, L41) |
| `visual.cjs` | pixel diff of two builds, 10 pages at desktop, phone and dark | runs on every pull request |
| `oklch.cjs` | OKLCH lightness, chroma and hue of each colour role | reference (L28) |
| `sample-size.cjs` | learners per version for an A/B test | reference (L35) |
| `states.cjs`, `shots.cjs` | loading and error screenshots; before and after screenshots | by hand |

`focus.cjs` and `wcag.cjs` take minutes. Run them in the background.

## Lessons 26–41

| Lesson | Principle | What changed | Measured |
|---|---|---|---|
| L26 | Scan paths | Home hero starts top-left; `.page-stack` gap skips hidden sections | main action below the fold on 5 of 6 laptop sizes → 0 |
| L27 | Preattentive pop-out | Only "Up next" gets the filled marker; finished is quiet gold | next marker fill 1.03 → 6.04:1 |
| L28 | Colour perception | Week bars are gauges; amount is length, met is a check | goal-met bar 2.11 → 6.04:1 |
| L29 | Component APIs | `btn` / `outline-btn` / `btn-quiet` / `btn-danger` + `btn-small`, `filter-chip`; `lint:buttons` | lint failures 31 → 0; pill looks 7 → 5 |
| L30 | Document the system | `/design-system` page from the token source | focus, contrast, target problems on it: 0 |
| L31 | Visual regression | Base-vs-change pixel diff in CI | first catch: badge wrap on phone, fixed |
| L32 | Heuristic evaluation | Errors in plain words with the right action (`errors.ts`); scorecard | jargon failure screens 3/18 → 0 |
| L33 | Usability testing | Five-person test plan for onboarding | (plan) |
| L34 | Metrics | Learning metrics, not clicks; quick-check storage specified | (spec; needs Go) |
| L35 | A/B tests | When an experiment is worth running; `sample-size.cjs` | 10% vs 12% → 3,841 per version |
| L36 | Reading research | What Fitts, Hick and Miller found; L15 and L20 citations corrected | (docs) |
| L37 | Affordances and signifiers | Links underlined in running text (`.link`) | colour-only links: 4 kinds → 0 |
| L38 | Pattern language | `patterns.md`; one look per progress state (`progressMarker.ts`) | states with 2 looks: 6 → 0 |
| L39 | Satisficing | `decisions.md`: the bar each trade-off cleared and when to revisit | revisit triggers written 2/17 → 17/17 |
| L40 | WCAG 2.2 AA | `wcag.cjs`; titles, label-in-name, nginx route; criterion table | findings 81 → 0 signed out |
| L41 | Capstone | Home adapts: returning learners see Continue first | Continue 1.74–2.04 → 0.44–0.51 screens down |

## Found here, beyond Learn's lessons

- **L8:** the assistant's error text used `text-red-700`. It now uses the `danger` role.
- **L17:** the assistant's question box had its own field style, with a 2.54:1 placeholder. It now uses `.input`.
- **L18:** the lesson sidebar was sticky but taller than the window, so focused links in its lower part were hidden
  behind the reading bar. It now scrolls itself. **Learn has the same bug.**
- **L20:** goals come from the content service (migration, API, seed). Onboarding shows a flat list if an older
  service sends no goal.
- **L21:** on Skills, a signed-in learner briefly saw "Sign in to save progress". When it vanished, the page
  jumped (0.138 layout shift on a phone). `signedInHere()` now picks the right placeholder.
- **L23:** the assistant page sits under Home, `/profile/business` under the account page, and the admin pages
  under More.
- **L15 check:** the topic breadcrumb's "Home" link was 35px wide after L23. **Learn has the same link.**
- **L40:** `/design-system` was missing from `nginx.conf`, so a direct visit answered HTTP 404.

## Back to Learn

These are fixed here, and Learn has the same code:

- [ ] Sidebar height (L18) and the "Home" breadcrumb width (L15 check).
- [ ] `.page-stack` gap, and the hero top alignment (L26).
- [ ] Up-next marker and the shared `progressMarker.ts`, on topic, path and skill lists (L27, L38).
- [ ] Week gauges (L28).
- [ ] The button API and `lint:buttons` (L29).
- [ ] `.link` and underlined links in `.reader-copy` (L37).
- [ ] Titles ignoring the trailing slash (Learn's URLs end in a slash, so this matters more there), topic page
      titles, and label-in-name on the logo, reading settings and page-colour cards (L40).
## To do

- [x] A newcomer's first phone screen had two filled buttons. The course promo is secondary for everyone now, and a
      new account sees the hero before the setup card (`capstone-home.md` section 7, follow-ups).
- [x] On a phone, "Start learning" and "Skip for now" were 1.8 to 2.2 screens down the onboarding card. They are
      pinned above the tab bar now (`capstone-home.md` section 7, follow-up).
- [ ] Store quick-check results (spec in `metrics.md`), in a change where Go tests can run.
- [ ] Manual accessibility checks: screen readers, the keyboard against the live backend, and text-only zoom at
      200% (`accessibility.md` "Open items"). The statement is published at `/accessibility` (2026-12-13); its
      contact route needs an address.
- [x] Severity-1 finding: the native `confirm()` dialogs now use the shared `ConfirmDialog`
      (`heuristic-evaluation.md`, heuristic 4).
- [x] Severity-1 finding: a shortcut hint. It is in the swipe deck, and checking it found the deck couldn't be
      opened on phones or tablets at all (severity 3, fixed; `heuristic-evaluation.md`, heuristic 7).

## How to bring over a Learn lesson

1. Run `git diff <c>^ <c>` in Learn, leaving out Learn-only paths: `content/`, `docs/`, `scripts/build-content.mjs`,
   `staticApi`, `site`, `redirects`, `MermaidDiagram`.
2. Three-way merge each file into `frontend/` with `git merge-file`. Strip CRs first: this repo uses
   `core.autocrlf=true` and Learn doesn't.
3. Conflicts are almost always Learn-only code (static-site wording, `STATIC_SITE`, `ASSISTANT_URL`). Keep this
   repo's side and apply the lesson's rule to it by hand.
4. Run the lints. They find what the merge missed in this app's own code.
5. Measure before and after with the audit scripts, and put the numbers in the commit message.
6. Before committing, check that `git diff --numstat` equals `git diff --ignore-cr-at-eol --numstat`.
