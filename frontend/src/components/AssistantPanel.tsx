import { FormEvent, useEffect, useRef, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { tokenStore } from "../api";
import { useAuth } from "../auth";
import {
  AssistantDone,
  AssistantTurn,
  conversationFor,
  createEventParser,
  endingNote,
} from "../assistantStream";

interface Usage { enabled: boolean; model: string; used: number; limit: number | null; engineering: boolean }

export interface AssistantLesson { title: string; topic: string; text: string }

function headers(): Headers {
  const h = new Headers({ "Content-Type": "application/json", "X-Sarvaikam-Client": "web" });
  const token = tokenStore.get();
  if (token) h.set("Authorization", `Bearer ${token}`);
  return h;
}

/**
 * Ask Claude about the lesson on screen ("learn"), or, for content managers, about engineering work.
 * Hidden when signed out or when the assistant is not configured. The conversation lives only in this tab.
 */
export default function AssistantPanel({ mode = "learn", lesson }: { mode?: "learn" | "engineering"; lesson?: AssistantLesson }) {
  const { user } = useAuth();
  const [usage, setUsage] = useState<Usage | null>(null);
  const [turns, setTurns] = useState<AssistantTurn[]>([]);
  const [draft, setDraft] = useState("");
  const [answer, setAnswer] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const abort = useRef<AbortController | null>(null);

  useEffect(() => {
    if (!user) return setUsage(null);
    let active = true;
    fetch("/api/assistant/usage", { headers: headers() })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: Usage | null) => { if (active) setUsage(data); })
      .catch(() => { if (active) setUsage(null); });
    return () => { active = false; };
  }, [user?.id]);

  // A new lesson starts a new conversation.
  useEffect(() => {
    abort.current?.abort();
    setTurns([]);
    setAnswer(null);
    setNote(null);
    setError(null);
  }, [lesson?.title, mode]);

  useEffect(() => () => abort.current?.abort(), []);

  if (!user || !usage?.enabled) return null;
  if (mode === "engineering" && !usage.engineering) return null;

  const streaming = answer !== null;
  const left = usage.limit === null ? null : Math.max(usage.limit - usage.used, 0);

  async function ask(event: FormEvent) {
    event.preventDefault();
    const question = draft.trim();
    if (!question || streaming) return;
    const sent = conversationFor(turns, question);
    setTurns(sent);
    setDraft("");
    setNote(null);
    setError(null);
    setAnswer("");
    const controller = new AbortController();
    abort.current = controller;
    let text = "";
    let failure: string | null = null;
    let done: AssistantDone | null = null;
    try {
      const res = await fetch("/api/assistant/messages", {
        method: "POST",
        headers: headers(),
        body: JSON.stringify({ mode, lesson: mode === "learn" ? lesson : undefined, messages: sent }),
        signal: controller.signal,
      });
      if (!res.ok || !res.body) {
        const body = await res.json().catch(() => ({}));
        throw new Error(body.error ?? `The assistant is unavailable (${res.status}).`);
      }
      const parser = createEventParser(({ event, data }) => {
        const value = JSON.parse(data);
        if (event === "delta") {
          text += value.text;
          setAnswer(text);
        } else if (event === "done") done = value;
        else if (event === "error") failure = value.error;
      });
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      for (;;) {
        const { value, done: finished } = await reader.read();
        if (finished) break;
        parser.push(decoder.decode(value, { stream: true }));
      }
      parser.end();
    } catch (cause) {
      if (controller.signal.aborted) failure = text ? null : "Stopped.";
      else failure = cause instanceof Error ? cause.message : "The assistant could not answer.";
    }
    const finished = done as AssistantDone | null;
    if (finished) {
      setUsage((u) => (u ? { ...u, used: finished.used } : u));
      setNote(endingNote(finished));
    }
    if (text) setTurns([...sent, { role: "assistant", content: text }]);
    else setTurns(turns); // nothing came back: forget the question so the conversation still alternates
    if (failure) {
      setError(failure);
      if (!text) setDraft(question);
    }
    setAnswer(null);
    abort.current = null;
  }

  const heading = mode === "engineering" ? "Engineering assistant" : "Ask about this lesson";
  return (
    <section aria-labelledby={`assistant-${mode}`} className="mt-10 rounded-card border border-line bg-surface p-6">
      <p className="text-callout font-medium text-muted">
        Claude{left === null ? "" : ` · ${left} of ${usage.limit} questions left today`}
      </p>
      <h2 id={`assistant-${mode}`} className="mt-2 text-title font-semibold">{heading}</h2>
      <p className="mt-2 text-callout text-muted">
        {mode === "engineering"
          ? "Design, code review, debugging and lesson content. Verify anything important before it ships."
          : "Ask for an explanation, another example or a hint. Answers can be wrong; check them against the lesson's references."}
      </p>
      <div className="mt-5 space-y-4" aria-live="polite">
        {turns.map((turn, i) => (
          <div key={i} className={turn.role === "user" ? "rounded-card bg-track p-4" : "prose max-w-none"}>
            {turn.role === "user"
              ? <p className="whitespace-pre-wrap">{turn.content}</p>
              : <ReactMarkdown remarkPlugins={[remarkGfm]}>{turn.content}</ReactMarkdown>}
          </div>
        ))}
        {streaming && (
          <div className="prose max-w-none" aria-busy="true">
            {answer ? <ReactMarkdown remarkPlugins={[remarkGfm]}>{answer}</ReactMarkdown> : <p className="text-muted">Thinking…</p>}
          </div>
        )}
        {note && <p className="text-callout text-muted">{note}</p>}
        {error && <p role="alert" className="text-callout text-danger">{error}</p>}
      </div>
      <form onSubmit={ask} className="mt-5 space-y-3">
        <label className="sr-only" htmlFor={`assistant-input-${mode}`}>Your question</label>
        <textarea
          id={`assistant-input-${mode}`}
          className="w-full rounded-control border border-line bg-surface p-3"
          rows={3}
          maxLength={12000}
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) ask(e);
          }}
          placeholder={mode === "engineering" ? "Paste code or describe the problem" : "What would you like explained?"}
          disabled={left === 0}
        />
        <div className="flex flex-wrap gap-3">
          {streaming
            ? <button type="button" className="outline-btn" onClick={() => abort.current?.abort()}>Stop</button>
            : <button type="submit" className="btn" disabled={!draft.trim() || left === 0}>Ask</button>}
          {turns.length > 0 && !streaming && (
            <button type="button" className="outline-btn" onClick={() => { setTurns([]); setNote(null); setError(null); }}>
              New conversation
            </button>
          )}
        </div>
        {left === 0 && <p className="text-callout text-muted">Today's questions are used up. They reset at 00:00 UTC.</p>}
      </form>
    </section>
  );
}
