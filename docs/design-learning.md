# Design learning in the Sarvaikam app: handoff

Updated 2026-12-12. The owner is learning design principles from the basics up, using Learn as the textbook
(see `docs/design-learning.md` in satrishabh/learn and the reference page
https://claude.ai/artifact/QkHtsfo2UagmE3tErkdGUf). Each lesson finds a real problem, explains the principle, fixes
the code, and measures before and after. This file covers the same lessons brought to this app's `frontend/`.

## Where things are

| What | Where |
|---|---|
| Branch | `design/core-principles`, made from `feat/claude-assistant` (main lacks the assistant UI). Not pushed yet |
| Lessons | 7–25 from Learn, one commit per lesson (`design(Lnn): ...`), each with its own measurements |
| Audit scripts | [frontend/scripts/design-audit/](../frontend/scripts/design-audit/) |
| Backend change | content-service `V11__path_goal.sql`: paths carry a `goal` (Lesson 20) |

`frontend/` started as a copy of Learn's UI; most files were byte-identical to Learn before its design work. Each
Learn lesson commit was replayed with a three-way merge, then adapted where this app differs: sign-in, the Claude
assistant (`AssistantPage`, `AssistantPanel`), the admin pages and the content service.

## What the build enforces

`npm run build` runs six lints first: `lint:colors`, `lint:type`, `lint:radius`, `lint:spacing`, `lint:focus`,
`lint:motion`. They are the same scripts as on Learn, with the same escape-hatch comments (`allow-raw-color` and
so on).

## Running the audits

The audits need a build, Learn's content as JSON, and Playwright (not an app dependency):

```sh
# once: Learn's content, and Playwright outside the app's dependencies
node scripts/build-content.mjs --out <data>        # in satrishabh/learn
npm i --no-save playwright@1.65.2                  # in a folder outside this repo
# each time
cd frontend && npm run build
PLAYWRIGHT_PATH=<that folder>/node_modules/playwright PW_CHANNEL=msedge \
  AUDIT_SIGNED_IN=1 node scripts/design-audit/contrast.cjs dist <data>
```

`server.cjs` serves `dist/` like nginx and answers `/api/content/*` from `<data>`. With `AUDIT_SIGNED_IN=1` it
signs in a learner, so the assistant panel and onboarding show. To use this app's six paths instead of Learn's
nine, copy `<data>` and replace its `paths.json` with
`services/content-service/src/main/resources/engineering-paths.json`.

| Script | Measures | Result on this branch |
|---|---|---|
| `contrast.cjs` | text and placeholder contrast as rendered: light, dark, four reader themes | 0 failures (14 before L17) |
| `focus.cjs` | Tab through ten pages: visible 2px ring, 3:1, not hidden | 9 problems before L18; all fixed (the sidebar fix checked separately) |
| `cls.cjs` | layout shift with every API call held 1.5s | all pages under 0.1 |
| `targets.cjs` | tap targets under 44px at phone width | none |
| `states.cjs`, `shots.cjs` | loading and error screenshots; before and after screenshots | by hand |

`focus.cjs` presses Tab 60 times on each page in four theme and width combinations, which takes tens of minutes.
Run it in the background.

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

## To do

- [ ] Push the branch and open a PR into `feat/claude-assistant`, or into main once that branch has merged.
- [ ] Bring the two fixes Learn also needs back to Learn: the sidebar height (L18) and the "Home" breadcrumb width.
- [ ] The assistant page header uses its own eyebrow style (`text-callout font-medium text-muted`), not the
      shared `page-stack` / `.eyebrow` pattern. Align it (repetition, Lesson 5).
- [ ] Learn's lessons 26–41 apply here too. Do each on Learn first, then bring it over the same way.

## How to bring over the next Learn lesson

1. Run `git diff <c>^ <c>` in Learn, leaving out Learn-only paths: `content/`, `docs/`, `scripts/build-content.mjs`,
   `staticApi`, `site`, `redirects`, `MermaidDiagram`.
2. Three-way merge each file into `frontend/` with `git merge-file`. Strip CRs first: this repo uses
   `core.autocrlf=true` and Learn doesn't.
3. Conflicts are almost always Learn-only code (static-site wording, `STATIC_SITE`, `ASSISTANT_URL`). Keep this
   repo's side and apply the lesson's rule to it by hand.
4. Run the lints. They find what the merge missed in this app's own code.
5. Measure before and after with the audit scripts, and put the numbers in the commit message.
6. Before committing, check that `git diff --numstat` equals `git diff --ignore-cr-at-eol --numstat`.
