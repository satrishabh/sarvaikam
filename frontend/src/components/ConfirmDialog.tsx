import { useEffect, useId, useRef, useState } from "react";

/**
 * A question asked before an action that can't be undone. The confirm label names the action ("Clear notes",
 * "Delete reel"), never "OK", so the button says what it will do (docs/patterns.md).
 */
export type ConfirmRequest = {
  title: string;
  detail?: string;
  confirmLabel: string;
  /** Shows the confirm button as destructive. Cancel takes focus first either way. */
  destructive?: boolean;
};

type Pending = ConfirmRequest & { resolve: (confirmed: boolean) => void };

let ask: ((request: Pending) => void) | null = null;

/**
 * Asks in the site's own dialog rather than the browser's `confirm()`, which looks like neither the site nor the
 * browser the learner knows (docs/heuristic-evaluation.md, heuristic 4). Resolves true when confirmed. Before
 * <ConfirmHost> has mounted it falls back to the browser's dialog, so a question is never skipped.
 */
export function confirmAction(request: ConfirmRequest): Promise<boolean> {
  if (!ask) return Promise.resolve(window.confirm(request.detail ? `${request.title}\n\n${request.detail}` : request.title));
  const show = ask;
  return new Promise((resolve) => show({ ...request, resolve }));
}

/** Mounted once, in App. Native modal semantics keep the page behind it inert; Escape cancels. */
export function ConfirmHost() {
  const [pending, setPending] = useState<Pending | null>(null);
  const current = useRef<Pending | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const detailId = useId();
  const answer = (confirmed: boolean) => {
    current.current?.resolve(confirmed);
    current.current = null;
    setPending(null);
  };
  useEffect(() => {
    ask = (request) => {
      // A second question replaces the first, which counts as cancelled.
      current.current?.resolve(false);
      current.current = request;
      setPending(request);
    };
    return () => {
      ask = null;
      current.current?.resolve(false);
    };
  }, []);
  useEffect(() => {
    const element = dialog.current;
    if (!pending || !element) return;
    const previousFocus = document.activeElement as HTMLElement | null;
    // showModal focuses the first control, Cancel: the safe answer is the one a stray Enter gives.
    element.showModal();
    return () => {
      if (element.open) element.close();
      if (previousFocus?.isConnected) previousFocus.focus();
    };
  }, [pending]);
  return (
    <dialog
      ref={dialog}
      className="confirm-dialog"
      aria-labelledby={titleId}
      aria-describedby={pending?.detail ? detailId : undefined}
      onCancel={(event) => {
        event.preventDefault();
        answer(false);
      }}
    >
      {pending && (
        <form
          onSubmit={(event) => {
            event.preventDefault();
            answer(true);
          }}
        >
          <h2 id={titleId} className="text-title font-semibold">
            {pending.title}
          </h2>
          {pending.detail && (
            <p id={detailId} className="mt-2 text-callout text-muted">
              {pending.detail}
            </p>
          )}
          <div className="mt-6 flex flex-wrap justify-end gap-3">
            <button type="button" className="outline-btn" onClick={() => answer(false)}>
              Cancel
            </button>
            <button type="submit" className={pending.destructive ? "btn-danger" : "btn"}>
              {pending.confirmLabel}
            </button>
          </div>
        </form>
      )}
    </dialog>
  );
}
