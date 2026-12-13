# A/B tests: when they're worth running here

Lesson 35, 2026-12-12. In an A/B test, half the learners see version A and half see B, and you compare a rate such
as activation (`docs/metrics.md`). It is the strongest evidence that a design change helped, but only with enough
people. With too few, the result is noise that looks like an answer.

## How many learners a test needs

Each cell is the number of learners **per version**. It is enough to tell a real difference from chance: two-sided
test, 5% false-positive rate, 80% power. Work out any case with
`node frontend/scripts/design-audit/sample-size.cjs <baseline> <target> [learners per week]`.

| Baseline | +5 points | +10 points | +15 points |
|---|---:|---:|---:|
| 20% | 1,094 | 294 | 138 |
| 30% | 1,377 | 356 | 163 |
| 40% | 1,534 | 388 | 173 |
| 50% | 1,565 | 388 | 170 |

Small effects cost the most. Halving the difference you want to detect roughly quadruples the learners you need,
because the required sample grows with 1/difference².

## What that means at this app's size

Say 50 new learners a week reach onboarding, and 40% of them finish a lesson within a week. The design lessons
mostly aim at improvements of a few points.

| To detect | Learners | Weeks at 50 a week |
|---|---:|---:|
| 40% → 45% | 3,068 | 62 |
| 40% → 55% | 346 | 7 |

A test for a small polish change would run for over a year. A test for a large change would take two months.

## So, when to run one

Run an A/B test only when all three hold:

1. **The change is big enough to move a rate by 10 points or more:** a different onboarding flow, not a different
   button colour.
2. **The traffic can reach the sample in a few weeks.** Check with the calculator before building anything.
3. **The decision is worth the wait.** It's costly to reverse, or the two options are argued about with no evidence.

Otherwise:

- **Find problems with usability tests.** Five people show what's confusing (`docs/usability-test-onboarding.md`),
  and that's where the big improvements come from.
- **Prefer measurements that don't need large samples.** Contrast, focus, targets and layout shift are measured
  directly, as the design lessons have done.
- **Watch cohort metrics, cautiously.** Compare learners who joined before and after a change over the same number
  of days. It can't prove cause, since the season or the source of visitors may also have changed. It can show
  whether something got clearly worse.

## Rules if you do run one

- **Decide the sample size first and stop only when you reach it.** Checking every day and stopping when it "looks
  significant" makes chance results likely (the peeking problem).
- **Choose one primary metric in advance.** Comparing many rates after the fact will turn up a "winner" by chance.
- **Split by learner, not by visit,** so one person always sees the same version.
- **Run whole weeks.** Weekday and weekend learners behave differently.
