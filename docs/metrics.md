# Measuring learning, not clicks

Lesson 34, 2026-12-12. The design lessons have made the app easier to use. This file says how to tell whether it
helps people learn, using numbers that mean learning rather than activity.

## The problem with today's only signal

The app records one learning event: a learner pressing **Mark complete**. It lives in the progress service's
`lesson_progress` table (`user_id`, `lesson_id`, `topic_slug`, `completed_at`). It is a click, reported by the
learner, and nothing ties it to understanding:

- The end-of-lesson quick check is scored, then thrown away when the page closes (`QuickCheck.tsx` keeps answers
  only in component state).
- A learner can mark a lesson complete with 0 of 3 quick-check answers right, or without opening the quick check.

So "lessons completed" counts presses, and a design change that makes the button easier to press would look like
better learning. The rule for every metric below: **it must be hard to move without learning more.**

## Metrics

### Today's tables can answer these

| Metric | Question it answers | Why it means more than a click |
|---|---|---|
| Activation | Of the people who chose a path in onboarding, how many finished a lesson within 7 days? | Onboarding (L20, L24) is judged by what happens after it, not by "Start learning" presses. |
| Return rate | Of learners who finished a lesson in a week, how many finished another 2–7 days later? | Coming back on another day is the habit that spaced learning needs; one sitting isn't. |
| Topic progress | Of learners who started a topic, how many reached its Intermediate lessons? | Moving past Starter means continuing when it gets harder. |
| Daily goal kept | On days a learner was active, how often did they meet their own daily goal? | It measures the goal they set themselves (onboarding, L28 gauge), not our target. |

### Needs one new event

| Metric | Question it answers | What to store |
|---|---|---|
| First-try understanding | On the quick check, what share of answers are right the first time? | The first-try score per learner and lesson |
| Recovery | After a first try below full marks, how often does the learner reread and then get them all right? | The best score and the number of attempts |
| Honest completion | What share of "Mark complete" presses come after a quick check with at least half right? | Join the two |

## The SQL for today's metrics

These run on the progress-service database. The auth-service database holds `users.learning_preferences` (the
onboarding choice) and `users.created_at`. The services keep separate databases, so activation needs a
daily export of `(id, created_at, learning_preferences->>'path')` from auth.

```sql
-- Return rate: learners active in week W who completed another lesson 2-7 days after their first that week.
WITH first_in_week AS (
  SELECT user_id, min(completed_at) AS first_at
  FROM lesson_progress
  WHERE completed_at >= date_trunc('week', now()) - interval '1 week'
    AND completed_at <  date_trunc('week', now())
  GROUP BY user_id
)
SELECT count(*) FILTER (WHERE EXISTS (
         SELECT 1 FROM lesson_progress p
         WHERE p.user_id = f.user_id
           AND p.completed_at BETWEEN f.first_at + interval '2 days' AND f.first_at + interval '7 days'
       ))::float / nullif(count(*), 0) AS return_rate
FROM first_in_week f;

-- Topic progress: learners who started a topic, and how many reached lesson 3 or later.
-- (Starter has two lessons in most topics. Use the content service's stage for an exact cut.)
WITH per_topic AS (
  SELECT user_id, topic_slug, count(*) AS done
  FROM lesson_progress
  GROUP BY user_id, topic_slug
)
SELECT topic_slug,
       count(*)                          AS started,
       count(*) FILTER (WHERE done >= 3) AS past_starter
FROM per_topic
GROUP BY topic_slug
ORDER BY started DESC;

-- Daily goal kept needs each learner's goal from auth. With it in a temp table goals(user_id, daily_goal):
SELECT avg((p.n >= g.daily_goal)::int) AS share_of_active_days_goal_met
FROM (
  SELECT user_id, completed_at::date AS day, count(*) AS n
  FROM lesson_progress
  GROUP BY 1, 2
) p
JOIN goals g USING (user_id);
```

## The next event to add: quick-check results

Specification for the progress service. It belongs in a change where its Go tests run (Go isn't installed in the
environment where this lesson was written).

- **Table:** `quick_check_results`
  - Columns: `user_id UUID`, `lesson_id BIGINT`, `topic_slug VARCHAR(100)`, `first_score SMALLINT`,
    `best_score SMALLINT`, `total SMALLINT`, `attempts INT`, `first_at TIMESTAMPTZ`, `updated_at TIMESTAMPTZ`.
  - Primary key: `(user_id, lesson_id)`.
- **Endpoint:** `POST /api/progress/lessons/{lessonId}/check` with body `{ topicSlug, score, total }`.
  - Validate `0 ≤ score ≤ total ≤ 20`.
  - Check lesson access the same way `complete` does.
  - Upsert: the `first_*` columns never change; set `best_score = greatest(best_score, score)` and
    `attempts = attempts + 1`.
- **Frontend:**
  - `QuickCheck` posts once per "Check answers" press, for signed-in learners only. It needs the lesson id from
    `LessonPage`.
  - Failures are ignored: the check must never block reading.
- **Privacy:**
  - Scores belong to the learner's progress, like completions.
  - The privacy page should say that quick-check scores are saved to show progress and improve lessons.
  - Reports use aggregates only.

## How to use these numbers

- **Compare like with like.** Compare cohorts: learners who joined before a design change with those who joined
  after it, over the same number of days.
- **Treat small samples with care.** At the app's current size, a week's return rate can swing by chance. Lesson
  35 works out how many learners a comparison needs before a difference means anything.
- **Pair each number with a reason.** A drop in activation is a question for the usability test
  (`docs/usability-test-onboarding.md`), not an answer.
