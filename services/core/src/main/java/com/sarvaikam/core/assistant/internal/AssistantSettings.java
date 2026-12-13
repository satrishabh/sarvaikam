package com.sarvaikam.core.assistant.internal;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.util.Set;

/** Everything the environment decides about the assistant. Read once at startup. */
@Component
class AssistantSettings {
    /** Models that accept the server-side refusal fallback (beta server-side-fallback-2026-07-01, "default" form). */
    private static final Set<String> FALLBACK_MODELS =
            Set.of("claude-opus-5-5", "claude-opus-5", "claude-fable-5-2", "claude-fable-5-1", "claude-sonnet-5-5");

    final boolean enabled;
    final String model;
    final String effort;
    final long maxTokens;
    final int dailyLimit;
    final boolean refusalFallback;

    AssistantSettings(@Value("${ANTHROPIC_API_KEY:}") String apiKey,
                      @Value("${ASSISTANT_ENABLED:true}") boolean switchedOn,
                      @Value("${ASSISTANT_MODEL:claude-opus-5-5}") String model,
                      @Value("${ASSISTANT_EFFORT:medium}") String effort,
                      @Value("${ASSISTANT_MAX_TOKENS:16000}") long maxTokens,
                      @Value("${ASSISTANT_DAILY_LIMIT:30}") int dailyLimit,
                      @Value("${ASSISTANT_REFUSAL_FALLBACK:true}") boolean refusalFallback) {
        if (maxTokens < 1 || maxTokens > 128_000) throw new IllegalArgumentException("ASSISTANT_MAX_TOKENS must be 1 to 128000");
        if (dailyLimit < 0) throw new IllegalArgumentException("ASSISTANT_DAILY_LIMIT must be 0 or more");
        this.enabled = switchedOn && !apiKey.isBlank();
        this.model = model.strip();
        this.effort = effort.strip().toLowerCase();
        this.maxTokens = maxTokens;
        this.dailyLimit = dailyLimit;
        this.refusalFallback = refusalFallback && FALLBACK_MODELS.contains(this.model);
    }
}
