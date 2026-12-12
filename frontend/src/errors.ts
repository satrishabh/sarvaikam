/**
 * What to tell a person when a request fails. Status codes and HTTP reason phrases ("Request failed (502)",
 * "Internal Server Error", "Not Found") mean nothing to a learner: an error message says, in their words, what
 * happened and what to do next (Nielsen's heuristics 2 and 9).
 *
 * A 4xx response may carry a message written for people (for example "That email is already registered"), so it is
 * kept. A 5xx message is written for developers, and a missing one leaves only the status, so those get a sentence.
 */
export function plainMessage(status: number): string {
  if (status === 0) return "You appear to be offline. Check your connection and try again.";
  if (status === 401) return "Your session has ended. Sign in again to continue.";
  if (status === 403) return "Your account doesn't have access to this.";
  if (status === 404) return "We couldn't find this. It may have moved or been removed.";
  if (status === 408 || status === 429) return "Sarvaikam is busy right now. Wait a moment, then try again.";
  if (status >= 500) return "Sarvaikam couldn't reach its servers. Nothing you did caused this. Try again in a minute.";
  return "That didn't work. Check what you entered and try again.";
}

/**
 * The message for a failed response: the server's own words for a 4xx, when it sent some, else plainMessage.
 * A 4xx message is specific to what the person did ("That email is already registered"), so the services write it
 * for people. A 5xx message is written for developers and is always replaced (docs/decisions.md D13).
 */
export function errorMessage(status: number, body: unknown): string {
  const raw = (body as { message?: unknown } | null)?.message;
  const message = Array.isArray(raw) ? raw.filter((m) => typeof m === "string").join(", ") : raw;
  return status < 500 && typeof message === "string" && message.trim() ? message.trim() : plainMessage(status);
}

/** Why something failed, so a page can offer the right next step: retry, sign in, or go elsewhere. */
export type FailureKind = "offline-or-server" | "access" | "missing";
export const failureKind = (status: number): FailureKind =>
  status === 404 ? "missing" : status === 401 || status === 403 ? "access" : "offline-or-server";
