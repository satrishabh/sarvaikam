import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { api, Category } from "../api";
import { useAuth } from "../auth";
import { GOAL_OPTIONS, goalStore } from "../engagement";
import {
  followPath,
  LearningPath,
  needsOnboarding,
  pathsByGoal,
  pathTopics,
  readOnboardingSkipped,
  skipOnboarding,
} from "../learning";
import Icon from "./Icon";

/**
 * Publishes the pinned action row's height as --onboarding-actions-h, so the page's scroll padding keeps a focused
 * path card above the row however its buttons wrap (index.css). At 360px they wrap to two lines, and a fixed padding
 * left the focused radio fully hidden behind the row.
 */
function publishRowHeight(row: HTMLDivElement | null) {
  if (!row || typeof ResizeObserver === "undefined") return;
  const root = document.documentElement.style;
  const observer = new ResizeObserver(() => root.setProperty("--onboarding-actions-h", `${row.offsetHeight}px`));
  observer.observe(row);
  return () => {
    observer.disconnect();
    root.removeProperty("--onboarding-actions-h");
  };
}

/**
 * Holds the onboarding card's space while its content (or, on Home, the account) loads. Measured per breakpoint
 * with the fewest paths the card shows (6). It only has to reach past the bottom of the screen: whatever sits below
 * it is out of view, so a taller card moves nothing the reader can see.
 */
export function OnboardingPlaceholder() {
  return (
    <div
      aria-hidden="true"
      className="skeleton h-[1112px] rounded-card sm:h-[866px] md:h-[843px] lg:h-[633px] xl:h-[656px]"
    />
  );
}

/**
 * First-run card for a signed-in learner: choose a path and a daily goal, save both to the account, and start
 * the path's first topic. "Skip for now" hides it on this device; the account can still choose later.
 */
export default function Onboarding({
  paths,
  categories,
  failed = false,
  onSkip,
}: {
  paths: LearningPath[] | null;
  categories: Category[] | null;
  /** The paths or the library failed to load: show nothing (the page shows the error and a retry). */
  failed?: boolean;
  /** Called after "Skip for now", so the page can bring back what it hid while the card showed. */
  onSkip?: () => void;
}) {
  const { user, applyUser } = useAuth();
  const navigate = useNavigate();
  const [skipped, setSkipped] = useState(readOnboardingSkipped);
  const [path, setPath] = useState("");
  const [goal, setGoal] = useState<number>(goalStore.get);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  if (!needsOnboarding(user, skipped) || failed || (paths && !paths.length)) return null;
  // Known at once whether the card will show; its content waits for the paths. Hold its space meanwhile.
  if (!paths || !categories) return <OnboardingPlaceholder />;
  const start = async () => {
    const chosen = paths.find((p) => p.slug === path);
    if (!chosen || !user) return;
    setSaving(true);
    setError("");
    try {
      applyUser(await api.updateLearningPreferences({ path: chosen.slug, dailyGoal: goal as 1 | 3 | 5 }));
      followPath(chosen.slug);
      goalStore.set(goal);
      const first = pathTopics(chosen, categories)[0];
      navigate(first ? `/topics/${first.slug}` : `/paths#${chosen.slug}`);
    } catch (cause) {
      setError((cause as Error).message || "Your choice could not be saved. Try again.");
    } finally {
      setSaving(false);
    }
  };
  return (
    // id and tabIndex: Home's "Choose your path" jumps here and moves focus with it.
    <section id="onboarding" tabIndex={-1} aria-labelledby="onboarding-title" className="rounded-card border border-accent/20 bg-accent-soft p-6 sm:p-8">
      <p className="text-callout font-medium text-accent-strong">Welcome, {user!.name.split(" ")[0]}</p>
      <h2 id="onboarding-title" className="mt-2 text-title font-semibold">
        Let’s set up your learning.
      </h2>
      {/* On wide screens the daily goal and Start learning sit beside the paths and stay in view, so the next step
          is never below the fold after choosing a path. Phones keep the single column. */}
      <form
        className="mt-6 space-y-7 lg:grid lg:grid-cols-[minmax(0,1fr)_15rem] lg:items-start lg:gap-x-10 lg:space-y-0"
        onSubmit={(event) => {
          event.preventDefault();
          void start();
        }}
      >
        <fieldset>
          <legend className="font-medium">1. What do you want to learn?</legend>
          {/* Grouped by goal so a newcomer chooses one of a few goals, then one of two or three paths (Hick's law). */}
          <div className="mt-3 space-y-5">
            {pathsByGoal(paths).map(([goal, group]) => (
              <div key={goal} role={goal ? "group" : undefined} aria-label={goal || undefined}>
                {goal && <p className="text-caption font-semibold uppercase tracking-label text-muted">{goal}</p>}
                <div className="mt-2 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                  {group.map((p) => (
                    <label
                      key={p.slug}
                      className={`flex min-h-11 cursor-pointer items-start gap-3 rounded-card border bg-surface p-4 text-callout ${path === p.slug ? "border-accent" : "border-line"}`}
                    >
                      <input
                        type="radio"
                        name="onboarding-path"
                        // Focus scrolls only this small radio into view; the margin brings the rest of its card up too.
                        className="mt-1 scroll-mb-20"
                        checked={path === p.slug}
                        onChange={() => setPath(p.slug)}
                      />
                      <span>
                        <span className="flex items-center gap-2 font-semibold">
                          <Icon name={p.icon} className="h-4 w-4" />
                          {p.name}
                        </span>
                        <span className="mt-1 block text-muted">{p.subtitle}</span>
                      </span>
                    </label>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </fieldset>
        {/* Below lg the wrapper is display: contents, so the action row's containing block is the whole form and it can
            stay pinned above the floating tab bar while the paths scroll. On a phone the list is about 1.5 screens long,
            and without this Start learning and Skip for now were 1.8 to 2.2 screens down (docs/capstone-home.md). */}
        <div className="space-y-7 max-lg:contents lg:sticky lg:top-28">
          <fieldset className="max-lg:mt-7">
            <legend className="font-medium">2. How many lessons a day?</legend>
            <div className="mt-3 flex flex-wrap gap-3">
              {GOAL_OPTIONS.map((g) => (
                <label
                  key={g}
                  className="filter-chip relative cursor-pointer"
                >
                  <input className="sr-only" type="radio" name="onboarding-goal" checked={goal === g} onChange={() => setGoal(g)} />
                  {g} {g === 1 ? "lesson" : "lessons"}
                </label>
              ))}
            </div>
          </fieldset>
          {error && (
            <p role="alert" className="text-callout text-danger">
              {error}
            </p>
          )}
          <div ref={publishRowHeight} className="onboarding-actions flex flex-wrap items-center gap-3 max-lg:sticky max-lg:bottom-[calc(max(12px,env(safe-area-inset-bottom))_+_70px)] max-sm:gap-2 max-lg:z-10 max-lg:-mx-6 max-lg:border-t max-lg:border-accent/20 max-lg:bg-accent-soft max-lg:px-6 max-lg:py-3 sm:max-lg:-mx-8 sm:max-lg:px-8">
            <button type="submit" className="btn" disabled={!path || saving}>
              {saving ? "Saving…" : "Start learning"}
              <Icon name="arrow" className="h-4 w-4" />
            </button>
            <button
              type="button"
              className="btn-quiet"
              onClick={() => {
                skipOnboarding(user!.id);
                setSkipped(user!.id);
                onSkip?.();
              }}
            >
              Skip for now
            </button>
          </div>
        </div>
      </form>
    </section>
  );
}
