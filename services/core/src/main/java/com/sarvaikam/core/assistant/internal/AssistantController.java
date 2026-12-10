package com.sarvaikam.core.assistant.internal;

import com.anthropic.errors.AnthropicIoException;
import com.anthropic.errors.AnthropicServiceException;
import com.anthropic.errors.OverloadedException;
import com.anthropic.errors.RateLimitException;
import com.sarvaikam.core.identity.CurrentUser;
import jakarta.annotation.PreDestroy;
import jakarta.servlet.http.HttpServletResponse;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.time.Duration;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.ScheduledFuture;
import java.util.concurrent.TimeUnit;
import java.util.concurrent.atomic.AtomicBoolean;

/**
 * Streams Claude's answer as server-sent events:
 * {@code delta} events carry {"text": ...}; the stream ends with one {@code done} event
 * ({"stopReason", "refusalCategory", "used", "limit"}) or one {@code error} event ({"error": ...}).
 * Errors found before the stream starts are ordinary JSON responses with a status code.
 */
@RestController
@RequestMapping("/api/assistant")
class AssistantController {
    static final String ADMIN_PERMISSION = "content.manage";
    private static final Logger log = LoggerFactory.getLogger(AssistantController.class);
    private static final Duration STREAM_TIMEOUT = Duration.ofMinutes(10);
    /** Proxies close quiet connections (ingress-nginx after 60 s); Claude may think longer before its first word. */
    private static final long KEEP_ALIVE_SECONDS = 15;

    private final AssistantSettings settings;
    private final AssistantUsage usage;
    private final ClaudeGateway claude;
    private final ExecutorService workers = Executors.newVirtualThreadPerTaskExecutor();
    private final ScheduledExecutorService keepAlive = Executors.newSingleThreadScheduledExecutor(Thread.ofPlatform().daemon().name("assistant-keep-alive").factory());

    AssistantController(AssistantSettings settings, AssistantUsage usage, ClaudeGateway claude) {
        this.settings = settings;
        this.usage = usage;
        this.claude = claude;
    }

    @GetMapping("/usage")
    Map<String, Object> usage() {
        CurrentUser user = CurrentUser.require();
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("enabled", settings.enabled);
        body.put("model", settings.model);
        body.put("used", usage.today(caller(user)));
        body.put("limit", unlimited(user) ? null : settings.dailyLimit);
        body.put("engineering", unlimited(user));
        return body;
    }

    @PostMapping(path = "/messages", consumes = MediaType.APPLICATION_JSON_VALUE)
    SseEmitter ask(@RequestBody ChatRequest request, HttpServletResponse response) {
        CurrentUser user = CurrentUser.require();
        UUID id = caller(user);
        if (!settings.enabled) throw new ResponseStatusException(HttpStatus.SERVICE_UNAVAILABLE, "the assistant is not configured");
        List<String> problems = request.problems();
        if (!problems.isEmpty()) throw new ResponseStatusException(HttpStatus.BAD_REQUEST, problems.getFirst());
        if (request.engineering() && !unlimited(user)) throw new ResponseStatusException(HttpStatus.FORBIDDEN, "engineering mode needs content.manage");

        Integer limit = unlimited(user) ? null : settings.dailyLimit;
        int used = usage.reserve(id, limit == null ? Integer.MAX_VALUE : limit);
        if (used < 0) throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS, "today's assistant questions are used up; they reset at 00:00 UTC");

        var prompt = new ClaudeGateway.Prompt(
                SystemPrompts.forRequest(request),
                request.messages().stream().map(m -> new ClaudeGateway.Turn(m.role(), m.content())).toList(),
                id.toString());

        // Proxies such as nginx must pass each event on at once instead of buffering the answer.
        response.setHeader("X-Accel-Buffering", "no");
        response.setHeader("Cache-Control", "no-store");
        SseEmitter emitter = new SseEmitter(STREAM_TIMEOUT.toMillis());
        workers.execute(() -> answer(emitter, prompt, id, used, limit));
        return emitter;
    }

    private void answer(SseEmitter emitter, ClaudeGateway.Prompt prompt, UUID id, int used, Integer limit) {
        AtomicBoolean started = new AtomicBoolean();
        ScheduledFuture<?> pings = keepAlive.scheduleAtFixedRate(() -> {
            try {
                emitter.send(SseEmitter.event().comment("keep-alive"));
            } catch (IOException | IllegalStateException ignored) {
                // The stream is finished or the browser left; the worker notices on its next send.
            }
        }, KEEP_ALIVE_SECONDS, KEEP_ALIVE_SECONDS, TimeUnit.SECONDS);
        try {
            ClaudeGateway.Outcome outcome = claude.stream(prompt, text -> {
                started.set(true);
                send(emitter, "delta", Map.of("text", text));
            });
            usage.addTokens(id, outcome.inputTokens(), outcome.outputTokens());
            Map<String, Object> done = new LinkedHashMap<>();
            done.put("stopReason", outcome.stopReason());
            done.put("refusalCategory", outcome.refusalCategory());
            done.put("used", used);
            done.put("limit", limit);
            send(emitter, "done", done);
            emitter.complete();
        } catch (UncheckedIOException e) {
            // The browser went away; closing the stream also stops the answer, so no more tokens are billed.
            emitter.completeWithError(e.getCause());
        } catch (RuntimeException e) {
            if (!started.get()) usage.release(id);
            log.warn("assistant call failed: {}", e.getClass().getSimpleName());
            try {
                send(emitter, "error", Map.of("error", message(e)));
                emitter.complete();
            } catch (UncheckedIOException gone) {
                emitter.completeWithError(gone.getCause());
            }
        } finally {
            pings.cancel(false);
        }
    }

    /** Fixed messages only: SDK error text can contain request details. */
    static String message(RuntimeException e) {
        if (e instanceof RateLimitException || e instanceof OverloadedException) return "the assistant is busy; try again in a minute";
        if (e instanceof AnthropicServiceException) return "the assistant could not answer; try again";
        if (e instanceof AnthropicIoException) return "the assistant could not be reached; try again";
        return "the assistant failed; try again";
    }

    private static void send(SseEmitter emitter, String name, Object data) {
        try {
            emitter.send(SseEmitter.event().name(name).data(data, MediaType.APPLICATION_JSON));
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }

    private static boolean unlimited(CurrentUser user) { return user.can(ADMIN_PERMISSION); }

    private static UUID caller(CurrentUser user) {
        try {
            return UUID.fromString(user.id());
        } catch (IllegalArgumentException e) {
            throw new ResponseStatusException(HttpStatus.UNAUTHORIZED, "invalid token subject");
        }
    }

    @PreDestroy
    void stop() {
        keepAlive.shutdownNow();
        workers.shutdown();
    }
}
