# Usability test plan: onboarding and the first lesson

Lesson 33, 2026-12-12. This is a ready-to-run test with five people. The design lessons so far measured the app
with scripts: contrast, focus, targets, layout shift. Scripts can't tell whether a new learner understands what
to do. Watching people try can.

Five people find most of the problems a design has (Nielsen and Landauer, 1993). Testing five, fixing what they hit,
and testing five more teaches more than testing fifteen at once.

## What we want to learn

1. Can a new learner choose a path that matches what they want, without help?
2. Do they understand the daily goal, and does the number they pick mean something to them?
3. After "Start learning", do they know where they are and what to do next?
4. Can they find and finish their first lesson, and do they notice "Mark complete"?
5. Do they find "Ask Claude" when they get stuck?

Two questions from the heuristic evaluation are open (`docs/heuristic-evaluation.md`), and sessions 4 and 5 can
answer them. Do people scroll past the first screen of home? Do they look for help anywhere?

## Who

Five people who might really use Sarvaikam and have never seen it:

| Profile | People |
|---|---|
| Students or career-changers learning to code | 2 |
| Working developers who want to move into backend, cloud or AI | 2 |
| Someone who prepares others for interviews (a mentor or a lead) | 1 |

Mix phones and laptops: at least two sessions on a phone. Don't test colleagues who built the app.

## Setup

- **Environment:** staging, with a new account per person. Onboarding shows only to signed-in learners with no
  saved preferences.
- **Session:** 30 minutes, remote or in person.
- **Recording:** record the screen and voice, with written consent. If remote, the learner shares their screen.
- **People:** one moderator and one note-taker. The moderator doesn't help.
- **Thanks:** a token of thanks agreed in advance, the same for everyone.

## Script

Read the script word for word, so every session starts the same.

> Thanks for helping. We're testing the app, not you: if something is hard, that's the app's fault, and it's
> exactly what we need to see. Please think out loud: say what you're looking at, what you expect, and what
> surprises you. I can't help while you try, but I'll answer questions at the end. Is it okay to record the screen
> and your voice? You can stop at any time.

**Warm-up (2 minutes).** What are you learning at the moment, and how do you usually learn it?

**Task 1: get started (5 minutes).**

> You've just created an account because a friend said Sarvaikam helps you get ready for backend roles. Set it up
> the way that suits you.

Watch for:
- How long before they choose a path.
- Whether they read the goal groups ("Build with AI", "Learn Java and backend", "Ship and run systems") or the path
  names.
- Whether "How many lessons a day?" is understood.
- Whether they notice "Skip for now".

**Task 2: your first lesson (8 minutes).**

> Start your first lesson, read as much as you'd like, and then let the app know you've finished it.

Watch for:
- Whether they recognise the topic page as where they landed.
- Whether they find "Up next".
- How they move through the lesson: scrolling, swipe cards, or the sidebar.
- Whether they find "Mark complete" without searching.

**Task 3: stuck (5 minutes).**

> Imagine one idea in this lesson didn't make sense to you. What would you do here?

Watch for: whether they find "Ask Claude", and what they expect it to do.

**Task 4: come back tomorrow (3 minutes).**

> It's tomorrow. You open Sarvaikam again. Where do you continue?

Watch for: whether the home page's goal ring, the "Continue" link and "Up next" lead them back without a search.

**Debrief (5 minutes).**
- What was the most confusing moment?
- What did you expect that didn't happen?
- On a scale of 1 to 7, how easy was it to get started?

## What to record per task

| Measure | How |
|---|---|
| Success | Done without help / done with a hint / not done |
| Time | From reading the task to done |
| Errors | Wrong path chosen, wrong page, backtracking |
| Quotes | Their exact words at confusing moments |
| Ease | The 1–7 rating, for the whole session |

## Deciding what to fix

1. After each session, list every problem with the task, what happened, and how many people hit it.
2. Rate severity on the same 0–4 scale as the heuristic evaluation.
3. Fix problems that three or more people hit, or that stopped anyone completing a task, before the next round.
4. Run five new people through the same script. Compare success, time and the 1–7 ease rating.

## What we expect, written down before testing

Writing predictions first stops hindsight bias ("we knew that").

| Prediction | If right |
|---|---|
| Most people choose a path within a minute, by its goal group (L20). | Hick's-law grouping works. |
| Some people won't know what "3 lessons" commits them to. | The daily goal needs a line of explanation. |
| Most people find "Up next" right away (L27). | The preattentive fix works. |
| Few people find "Ask Claude" when stuck, because it isn't where they look. | It needs a more visible place in the lesson. |
