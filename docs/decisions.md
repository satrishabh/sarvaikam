# Design trade-offs, and when to revisit them

Lesson 39, 2026-12-12.

## Why this log exists

Herbert Simon showed that people who make real decisions do not optimise ("Rational choice and the structure of
the environment", *Psychological Review*, 1956). They can't see every option or predict every outcome. Instead
they set an **aspiration level**, search until an option clears it, and stop. He called this *satisficing*. In
*The Sciences of the Artificial* (1969) he argued that design works the same way. A design is "good enough"
against stated criteria, never best.

The lessons so far made every choice this way. Satisficing has one danger: the bar a choice cleared stays in
someone's head. When the situation changes, nobody knows the choice should change too. So each entry below
records:

- **Bar:** what the choice had to achieve.
- **Gave up:** what it costs.
- **Revisit when:** a trigger someone can observe. "If it ever becomes a problem" does not count.

A short comment at the code points back here. Add an entry whenever a design choice turns down an option that
would also have worked.

---

## Checks and tooling

### D1. The visual diff reports, and never fails the build (L31)

- **Bar:** a reviewer sees every page that moved before merging.
- **Gave up:** the diff cannot block a change nobody looked at. Many changes are meant to move pixels, so a
  failing check would be overridden by habit.
- **Revisit when:** a visual regression merges even though the report showed it. At that point, make an
  unexpected change need an approving label.

### D2. Pixel tolerance of 24 per channel (L31)

- **Bar:** two identical builds on one machine report 0 changed pixels.
- **Gave up:** colour shifts of fewer than about 24 steps out of 255 go unreported. A swap between neighbouring
  tokens can differ by less.
- **Revisit when:** a token change ships that the diff did not show. Then measure the smallest token-to-token
  distance and set the tolerance below it.

### D3. No stored screenshots: base and change are rendered in the same run (L31)

- **Bar:** no false alarms from fonts or rendering that differ between machines.
- **Gave up:** CI builds the app twice, which takes about 1 to 2 minutes more.
- **Revisit when:** the visual job takes longer than the slowest other job in CI.

### D4. Keep the visual-diff artifact for 14 days (L39)

- **Bar:** the before, after and diff images can be downloaded while the pull request is under review.
- **Gave up:** later investigations can't use the images. The report text stays in the run summary.
- **Revisit when:** a pull request stays open longer than 14 days and a reviewer needs the images. Re-running the
  job recreates them.
- **Before L39:** nothing was chosen. Each run (about 21 MB) was kept for the repo's default period, which is
  90 days unless the repo setting is lowered.

### D5. A trimmed content fixture (L31)

- **Bar:** CI renders real pages without Learn's full content build.
- **Gave up:** each practice category has 3 questions. Pages that load other content render as empty states.
- **Revisit when:** an audited page starts loading new content. Re-run `make-fixture.cjs`.

### D6. Lints read class names in the source, not the rendered page (L8 onwards)

- **Bar:** checks run in about a second during `prebuild`, with no browser and no new dependencies.
- **Gave up:** a class name assembled at runtime from parts is not seen. The lints catch literal names and names
  inside `${}`, and each lint was tested against the old code.
- **Revisit when:** a rendered audit (contrast, targets, focus, visual) finds a breach that a lint should have
  caught.

### D7. Every lint has an escape-hatch comment that must give a reason (L8 onwards)

- **Bar:** a justified exception never forces a change to the rule itself.
- **Gave up:** an exception can be added without review.
- **Revisit when:** there are more than 5 escape hatches for one rule. At that point, the rule or the design
  system is missing a case.

---

## Look and behaviour

### D8. Every control is at least 44 by 44 px, including small buttons (L13, L30)

- **Bar:** WCAG 2.5.5 (AAA, 44px), which is stricter than the AA minimum of 24px in 2.5.8.
- **Gave up:** toolbars and tables are less dense.
- **Revisit when:** a dense admin view needs more than about 12 controls in a row. Use 24px plus spacing there,
  for that view only.

### D9. Badges use 8px side padding (L31)

- **Bar:** two labels fit on one line on a 390px phone (the topic page).
- **Gave up:** badges look tighter than buttons, which use 16px or more.
- **Revisit when:** a badge needs to hold more than about 3 words. Then shorten the label rather than widening
  the badge.

### D10. Finished is quiet gold; only "next" gets the strong fill (L27, L38)

- **Bar:** the next item is seen before reading (preattentive pop-out).
- **Gave up:** finished items get little celebration in lists. The streak and the goal ring carry that.
- **Revisit when:** a usability test (`docs/usability-test-onboarding.md`) shows learners can't tell what they
  have finished.

### D11. Week bars fill to the goal and stop there (L28)

- **Bar:** each day reads as progress towards the goal, like the ring.
- **Gave up:** a day of 3 steps and a day of 8 look the same once the goal is met. The exact count is in the
  bar's tooltip.
- **Revisit when:** learners regularly go well past the goal, for example more than 30% of active days at twice
  the goal. Then add a marker for going past it.

### D12. Underline links in running text only (L37)

- **Bar:** WCAG 1.4.1: a link in a paragraph never depends on colour alone.
- **Gave up:** navigation, cards, buttons and list rows are not underlined. Their position, shape or arrow
  already says "go somewhere", and underlining them would add noise.
- **Revisit when:** a link appears inside a sentence without `.link` or `.reader-copy`. The links probe from L37
  finds these.

### D13. A 4xx message from the server is shown as written (L32)

- **Bar:** a specific reason ("That email is already registered") beats a generic one.
- **Gave up:** the client trusts the services to write 4xx messages for people. A 5xx message is always replaced.
- **Revisit when:** a 4xx message containing a code, a stack trace or an internal name reaches a page. Then the
  service fixes its message, or the client adds that status to the replace list.

### D14. On paths, "next" is the topic already begun (L38)

- **Bar:** the marker and the Continue button take a learner back to where they were.
- **Gave up:** a learner who skipped ahead is not sent back to fill earlier gaps.
- **Revisit when:** the metrics (`docs/metrics.md`) show learners who skipped ahead failing the quick checks more
  often than those who went in order.

---

## Research and measurement

### D15. A/B test only changes expected to move a rate by 10 points or more (L35)

- **Bar:** each arm needs a sample size the app can collect in about a month (`sample-size.cjs`).
- **Gave up:** small improvements are judged by usability tests and reasoning, not proven.
- **Revisit when:** weekly active learners grow enough that a 5-point change reaches its sample size within a
  month.

### D16. Usability tests with 5 people per round (L33)

- **Bar:** find most of the problems a design has, for little cost (Nielsen and Landauer, 1993).
- **Gave up:** problems that only a few people hit can be missed in a round. That is the reason to run several
  rounds.
- **Revisit when:** the app serves distinct groups (for example students and working engineers). Test 3 to 5
  people from each group.

### D17. Quick-check results are specified but not stored yet (L34)

- **Bar:** don't ship backend code whose tests can't run here. Go isn't installed in this environment.
- **Gave up:** the learning metric that matters most can't be measured yet.
- **Revisit when:** someone works on the progress service with Go available. The spec is in `docs/metrics.md`.

## Brand

### D18. Burgundy, black and white replace Ember orange and Forest green (2026-12-13)

- **Chosen by:** the owner, from the same pages rendered in four palettes (current orange, burgundy with the
  Forest logo, burgundy with black and white, deep indigo). Burgundy `#7B1E3A` keeps the one-accent rule: the
  primary action and progress only. The logo and text are near-black `#111214` / `#17181B`, the page is white, and
  the neutrals lost their blue tint. Gold still means a completed lesson.
- **Bar:** every pair that carries text or a control keeps WCAG AA. White on the burgundy button is 10.0:1 (orange
  was 6.0:1).
- **Gave up:**
  - In dark mode burgundy can't be text on a near-black page, so the accent there is a dusty rose `#DD8DA3`
    (7.9:1) with dark text on rose buttons. Dark mode reads rose, not burgundy.
  - The error red sat 16 degrees of hue from burgundy. It moved to scarlet `#C42B1C` (5.7:1 on white; dark
    `#FF8F73`), so an error never looks like the primary action.
  - The Warm reader theme keeps its paper with a wine accent; Slate keeps its blue, because it is the cool-grey choice.
- **Also changed:** the reader's White and Dark pages, the favicon (the retired petal badge is gone), the app icons,
  the address-bar colour, the manifest and the offline page.
- **Also changed here:** the brand sheet, `mark.svg`, `app-icon.svg` and `docs/product.md` 1.6, 1.7 and 1.10.
- **Website (2026-12-13, later):** `website/styles.css` now takes its colours from `tokens.css` too, with Archivo,
  the title-case wordmark and the app icon as favicon (product.md 1.10, item 4). On its black section the accent
  is the dark theme's rose, for the same reason as dark mode.
