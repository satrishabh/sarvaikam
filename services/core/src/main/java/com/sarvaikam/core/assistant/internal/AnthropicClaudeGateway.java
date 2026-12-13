package com.sarvaikam.core.assistant.internal;

import com.anthropic.client.AnthropicClient;
import com.anthropic.client.okhttp.AnthropicOkHttpClient;
import com.anthropic.core.http.StreamResponse;
import com.anthropic.models.beta.AnthropicBeta;
import com.anthropic.models.beta.messages.BetaCacheControlEphemeral;
import com.anthropic.models.beta.messages.BetaMetadata;
import com.anthropic.models.beta.messages.BetaOutputConfig;
import com.anthropic.models.beta.messages.BetaRawMessageStreamEvent;
import com.anthropic.models.beta.messages.MessageCreateParams;
import org.springframework.stereotype.Component;

import java.util.function.Consumer;

/** The real gateway: the official Java SDK, reading ANTHROPIC_API_KEY from the environment. */
@Component
class AnthropicClaudeGateway implements ClaudeGateway, AutoCloseable {
    private final AssistantSettings settings;
    private volatile AnthropicClient client;

    AnthropicClaudeGateway(AssistantSettings settings) { this.settings = settings; }

    private AnthropicClient client() {
        AnthropicClient c = client;
        if (c == null) {
            synchronized (this) {
                if (client == null) client = AnthropicOkHttpClient.fromEnv();
                c = client;
            }
        }
        return c;
    }

    @Override
    public Outcome stream(Prompt prompt, Consumer<String> onText) {
        MessageCreateParams.Builder params = MessageCreateParams.builder()
                .model(settings.model)
                .maxTokens(settings.maxTokens)
                .system(prompt.system())
                // Automatic caching: later turns of the same conversation reuse the cached prefix.
                .cacheControl(BetaCacheControlEphemeral.builder().build())
                .metadata(BetaMetadata.builder().userId(prompt.userId()).build());
        if (!settings.effort.isEmpty()) {
            params.outputConfig(BetaOutputConfig.builder().effort(BetaOutputConfig.Effort.of(settings.effort)).build());
        }
        if (settings.refusalFallback) {
            params.addBeta(AnthropicBeta.SERVER_SIDE_FALLBACK_2026_07_01).fallbacksDefault();
        }
        for (Turn turn : prompt.turns()) {
            if (turn.role().equals("user")) params.addUserMessage(turn.content());
            else params.addAssistantMessage(turn.content());
        }

        String stopReason = null, category = null;
        long input = 0, output = 0;
        try (StreamResponse<BetaRawMessageStreamEvent> events = client().beta().messages().createStreaming(params.build())) {
            for (BetaRawMessageStreamEvent event : (Iterable<BetaRawMessageStreamEvent>) events.stream()::iterator) {
                if (event.messageStart().isPresent()) {
                    var usage = event.messageStart().get().message().usage();
                    input = usage.inputTokens() + usage.cacheCreationInputTokens().orElse(0L)
                            + usage.cacheReadInputTokens().orElse(0L);
                }
                event.contentBlockDelta()
                     .flatMap(d -> d.delta().text())
                     .ifPresent(t -> onText.accept(t.text()));
                if (event.messageDelta().isPresent()) {
                    var delta = event.messageDelta().get();
                    output = delta.usage().outputTokens();
                    stopReason = delta.delta().stopReason().map(Object::toString).orElse(stopReason);
                    category = delta.delta().stopDetails().flatMap(d -> d.category()).map(Object::toString).orElse(category);
                }
            }
        }
        return new Outcome(stopReason == null ? "unknown" : stopReason, category, input, output);
    }

    @Override
    public void close() {
        if (client != null) client.close();
    }
}
