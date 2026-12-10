/** Server-sent events from POST /api/assistant/messages, parsed without EventSource (which cannot POST). */

export interface AssistantEvent { event: string; data: string }

export interface AssistantTurn { role: 'user' | 'assistant'; content: string }

/** The end of an answer, as the `done` event reports it. */
export interface AssistantDone {
  stopReason: string;
  refusalCategory: string | null;
  used: number;
  limit: number | null;
}

/**
 * Feeds text chunks in, gets whole events out. Chunks may split an event, a line or a CRLF pair anywhere.
 * Comment lines (": keep-alive") are dropped.
 */
export function createEventParser(onEvent: (e: AssistantEvent) => void) {
  let buffer = '';
  let event = 'message';
  let data: string[] = [];
  const dispatch = () => {
    if (data.length > 0) onEvent({ event, data: data.join('\n') });
    event = 'message';
    data = [];
  };
  const line = (raw: string) => {
    if (raw === '') return dispatch();
    if (raw.startsWith(':')) return;
    const colon = raw.indexOf(':');
    const field = colon < 0 ? raw : raw.slice(0, colon);
    let value = colon < 0 ? '' : raw.slice(colon + 1);
    if (value.startsWith(' ')) value = value.slice(1);
    if (field === 'event') event = value;
    else if (field === 'data') data.push(value);
  };
  return {
    push(chunk: string) {
      buffer += chunk;
      for (;;) {
        const match = /\r\n|\r|\n/.exec(buffer);
        if (!match) break;
        // A lone \r at the end may be the first half of \r\n: wait for the next chunk.
        if (match[0] === '\r' && match.index === buffer.length - 1) break;
        line(buffer.slice(0, match.index));
        buffer = buffer.slice(match.index + match[0].length);
      }
    },
    end() {
      if (buffer !== '') line(buffer);
      buffer = '';
      dispatch();
    },
  };
}

/** The conversation to send: earlier turns plus the new question, trimmed from the front to fit the server's limits. */
export function conversationFor(history: AssistantTurn[], question: string, maxChars = 60_000, maxMessages = 40): AssistantTurn[] {
  const turns = [...history, { role: 'user' as const, content: question }];
  const size = (t: AssistantTurn[]) => t.reduce((n, m) => n + m.content.length, 0);
  // Drop whole question-and-answer pairs from the oldest end, so the list still starts with the user.
  while (turns.length > 1 && (turns.length > maxMessages || size(turns) > maxChars)) turns.splice(0, 2);
  return turns;
}

/** What to tell the learner when an answer ended early. Null when it ended normally. */
export function endingNote(done: AssistantDone): string | null {
  if (done.stopReason === 'max_tokens') return 'The answer reached its length limit. Ask a narrower follow-up to continue.';
  if (done.stopReason === 'refusal') return 'The assistant declined to answer this. Try rephrasing the question.';
  return null;
}

/** The public Learn site, whose lesson JSON is readable from any origin. */
export const LEARN_ORIGIN = 'https://learn.sarvaikam.com';

const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/**
 * "topic/slug" from a Learn "Ask Claude" link, as the lesson's JSON URL and page URL on the Learn site.
 * Null for anything else, so the parameter can never point the app at another path or host.
 */
export function learnLesson(param: string | null): { json: string; page: string; topic: string; slug: string } | null {
  const parts = (param ?? '').split('/');
  if (parts.length !== 2 || !parts.every((p) => SLUG.test(p) && p.length <= 100)) return null;
  const [topic, slug] = parts;
  return {
    topic,
    slug,
    json: `${LEARN_ORIGIN}/data/topics/${topic}/lessons/${slug}.json`,
    page: `${LEARN_ORIGIN}/topics/${topic}/${slug}/`,
  };
}
