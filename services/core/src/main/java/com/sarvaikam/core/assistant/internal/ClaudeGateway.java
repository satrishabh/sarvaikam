package com.sarvaikam.core.assistant.internal;

import java.util.List;
import java.util.function.Consumer;

/** One streamed answer from Claude. An interface so tests never call the paid API. */
interface ClaudeGateway {

    record Turn(String role, String content) {}

    record Prompt(String system, List<Turn> turns, String userId) {}

    /**
     * @param stopReason       end_turn, max_tokens, refusal, ...
     * @param refusalCategory  set only when stopReason is refusal
     */
    record Outcome(String stopReason, String refusalCategory, long inputTokens, long outputTokens) {}

    /** Calls onText for each piece of the answer as it arrives, then returns how the answer ended. */
    Outcome stream(Prompt prompt, Consumer<String> onText);
}
