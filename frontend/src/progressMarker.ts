// One look per progress state, on every page that lists lessons or topics (docs/patterns.md, "Pop out what's next").
// Only the next item gets the strong accent fill, so it is seen before reading. Finished items are quiet but distinct:
// gold, the colour reserved for completion, plus a check so the state never depends on colour.
export type MarkerState = "finished" | "next" | "started" | "todo";

export function markerState(done: number, total: number, isNext: boolean): MarkerState {
  if (total > 0 && done >= total) return "finished";
  if (isNext) return "next";
  return done > 0 ? "started" : "todo";
}

const LOOK: Record<MarkerState, string> = {
  finished: "border-gold bg-gold-soft text-warning",
  next: "border-accent bg-accent text-on-accent",
  started: "border-accent bg-accent-soft text-accent",
  todo: "border-line bg-canvas text-muted",
};

export function markerClass(state: MarkerState): string {
  return LOOK[state];
}
