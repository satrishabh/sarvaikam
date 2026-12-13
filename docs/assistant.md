# Claude assistant

The assistant answers learners' questions about the lesson on screen, and gives staff with `content.manage` an
engineering mode. It is a module of the Core (`services/core`, package `com.sarvaikam.core.assistant`) and calls the
Claude API through the official Java SDK (`com.anthropic:anthropic-java`).

## API

Both routes need a signed-in account (the app token, like `/api/progress`).

| Route | What it does |
|---|---|
| `GET /api/assistant/usage` | `{enabled, model, used, limit, engineering}`. `limit` is `null` for unlimited accounts. |
| `POST /api/assistant/messages` | Streams one answer as server-sent events (body below). |

Request body:

```json
{
  "mode": "learn",
  "lesson": { "title": "Binary search", "topic": "java-dsa-interviews", "text": "lesson Markdown" },
  "messages": [
    { "role": "user", "content": "Why does the midpoint round up here?" }
  ]
}
```

- `mode` is `learn` (default) or `engineering`. Engineering mode needs `content.manage`.
- `messages` alternate `user` and `assistant`, start and end with `user`. The browser keeps the conversation and
  sends it whole each time; the server stores no conversation text.
- Limits: 40 messages, 12,000 characters per message, 60,000 in total, 40,000 for the lesson text.

Stream events:

| Event | Data |
|---|---|
| `delta` | `{"text": "..."}`, a piece of the answer |
| `done` | `{"stopReason", "refusalCategory", "used", "limit"}`, once at the end |
| `error` | `{"error": "..."}`, once, instead of `done`. Messages are fixed strings. |

A `: keep-alive` comment is sent every 15 seconds so proxies do not close the connection while Claude is thinking.
Errors found before the stream starts are ordinary JSON responses: 400 (invalid conversation), 403 (engineering
mode without `content.manage`), 429 (daily questions used up), 503 (no API key configured).

## Protecting the credits

- Only signed-in accounts can call it.
- Each account gets `ASSISTANT_DAILY_LIMIT` questions per UTC day. The check and the count are one SQL statement
  (`assistant_usage`, migration `V3`), so parallel requests cannot go over it. A call that fails before any answer
  arrives gives the question back.
- Accounts with `content.manage` have no daily limit; their questions and tokens are still recorded.
- `ASSISTANT_MAX_TOKENS` caps each answer. Input and output tokens per account per day are stored for cost review.
- When the browser disconnects, the Core closes the stream to Claude, which stops the answer.

## Settings

| Variable | Default | Notes |
|---|---|---|
| `ANTHROPIC_API_KEY` | (none) | Secret. Without it the assistant reports `enabled: false` and answers 503. |
| `ASSISTANT_ENABLED` | `true` | Turns the assistant off without removing the key. |
| `ASSISTANT_MODEL` | `claude-opus-5-5` | Any Claude model ID, for example `claude-sonnet-5-5` in dev to spend less. |
| `ASSISTANT_EFFORT` | `medium` | `low`, `medium`, `high`, `xhigh` or `max`. Empty sends no effort. |
| `ASSISTANT_MAX_TOKENS` | `16000` | Per answer, including Claude's thinking. 1 to 128,000. |
| `ASSISTANT_DAILY_LIMIT` | `30` | Questions per account per UTC day. `0` turns it off for everyone except `content.manage`. |
| `ASSISTANT_REFUSAL_FALLBACK` | `true` | For models that support it, a refused answer is retried on a fallback model chosen by the API (server-side fallback, beta `server-side-fallback-2026-07-01`). |

Later turns of a conversation reuse the cached prompt prefix (automatic prompt caching).

## Deploying through AIO

The all-in-one image starts the Core whenever `ANTHROPIC_API_KEY` is set, and its nginx sends `/api/assistant/`
to the Core without buffering.

1. Create the Secret in the cluster. Do not put the key in the GitOps repository, this repository or a chat:

   ```bash
   kubectl -n <namespace> create secret generic sarvaikam-assistant --from-literal=ANTHROPIC_API_KEY='<key>'
   ```

2. Merge [`deploy/aio-assistant-envfrom.yaml`](../deploy/aio-assistant-envfrom.yaml) into
   `apps/sarvaikam/values-<env>.yaml` in the AIO GitOps repository. Choose the model and the daily limit per
   environment there.
3. Deploy. `GET /api/assistant/usage` then reports `enabled: true`.

The key comes from the Claude Console (platform.claude.com), under API keys, in the organization whose credits pay
for it. Set a monthly spend limit there as well; the daily limit here protects against one account, the Console limit
against everything else.

For local runs, put the key only in your untracked `.env` (see `.env.example`) and run `docker compose up core`.

## From the Learn site

Lessons on learn.sarvaikam.com link to `/assistant?lesson=<topic>/<slug>` in the app. That page reads the lesson's
public JSON from `https://learn.sarvaikam.com/data/topics/<topic>/lessons/<slug>.json` (served with
`Access-Control-Allow-Origin: *`, and allowed by the app's `connect-src`), and the conversation uses the app's own
sign-in. The `lesson` parameter must be exactly two slugs, so it cannot point the app at another path or host.
The Learn site never calls the Core directly, and `/api/session` stays closed to other origins.
