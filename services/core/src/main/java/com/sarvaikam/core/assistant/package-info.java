/**
 * A Claude-powered assistant for signed-in learners, and an engineering mode for staff with {@code content.manage}.
 *
 * <p>{@code POST /api/assistant/messages} streams an answer as server-sent events; {@code GET /api/assistant/usage}
 * reports today's allowance. The API key, model, effort, answer length and daily allowance come from the
 * environment (see {@code docs/assistant.md}); the key is never stored in the repository or the database.
 */
@org.springframework.modulith.ApplicationModule(displayName = "Assistant")
package com.sarvaikam.core.assistant;
