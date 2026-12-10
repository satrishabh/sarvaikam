package com.sarvaikam.core.assistant.internal;

import com.sun.net.httpserver.HttpServer;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.testcontainers.service.connection.ServiceConnection;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Primary;
import org.springframework.http.MediaType;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.testcontainers.junit.jupiter.Container;
import org.testcontainers.junit.jupiter.Testcontainers;
import org.testcontainers.postgresql.PostgreSQLContainer;

import java.io.IOException;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.CopyOnWriteArrayList;

import static org.assertj.core.api.Assertions.assertThat;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

/**
 * /api/assistant against a real PostgreSQL, with auth-service stubbed and Claude replaced by a fake gateway, so the
 * tests never call the paid API.
 */
@SpringBootTest
@AutoConfigureMockMvc
@Testcontainers(disabledWithoutDocker = true)
class AssistantApiTest {
    /** Made up for each run, so no signing key or API key is written into the repository. */
    static final String SECRET = UUID.randomUUID() + "-" + UUID.randomUUID();

    @Container
    @ServiceConnection
    static PostgreSQLContainer postgres = new PostgreSQLContainer("postgres:16-alpine");

    static volatile String permissions = "[]";
    static volatile boolean failBeforeAnswer = false;
    /** The system prompts and first user turns the fake gateway was given. */
    static final List<String> prompts = new CopyOnWriteArrayList<>();
    static final HttpServer upstream = start();

    @Autowired MockMvc mvc;
    String token;

    @TestConfiguration
    static class FakeClaude {
        @Bean
        @Primary
        ClaudeGateway fakeClaudeGateway() {
            return (prompt, onText) -> {
                if (failBeforeAnswer) throw new IllegalStateException("upstream detail that must not reach the browser");
                prompts.add(prompt.system());
                onText.accept("Binary search ");
                onText.accept("halves the range.");
                return new ClaudeGateway.Outcome("end_turn", null, 120, 7);
            };
        }
    }

    static HttpServer start() {
        try {
            HttpServer server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
            server.createContext("/api/auth/me", ex -> {
                String auth = ex.getRequestHeaders().getFirst("Authorization");
                String subject = Jwts.parser().verifyWith(Keys.hmacShaKeyFor(SECRET.getBytes(StandardCharsets.UTF_8))).build()
                        .parseSignedClaims(auth.substring(7)).getPayload().getSubject();
                byte[] body = ("{\"id\":\"" + subject + "\",\"role\":\"USER\",\"permissions\":" + permissions + "}")
                        .getBytes(StandardCharsets.UTF_8);
                ex.getResponseHeaders().add("Content-Type", "application/json");
                ex.sendResponseHeaders(200, body.length);
                ex.getResponseBody().write(body);
                ex.close();
            });
            server.start();
            return server;
        } catch (IOException e) {
            throw new IllegalStateException(e);
        }
    }

    @AfterAll
    static void stop() { upstream.stop(0); }

    @DynamicPropertySource
    static void services(DynamicPropertyRegistry registry) {
        String base = "http://127.0.0.1:" + upstream.getAddress().getPort();
        registry.add("AUTH_SERVICE_URL", () -> base);
        registry.add("CONTENT_SERVICE_URL", () -> base);
        registry.add("app.jwt-secret", () -> SECRET);
        registry.add("APP_ENV", () -> "dev");
        // Any value turns the assistant on; the fake gateway above never sends it anywhere.
        registry.add("ANTHROPIC_API_KEY", () -> UUID.randomUUID().toString());
        registry.add("ASSISTANT_DAILY_LIMIT", () -> "2");
    }

    @BeforeEach
    void reset() {
        permissions = "[]";
        failBeforeAnswer = false;
        prompts.clear();
        token = Jwts.builder().subject(UUID.randomUUID().toString()).claim("role", "USER")
                .expiration(java.util.Date.from(Instant.now().plusSeconds(300)))
                .signWith(Keys.hmacShaKeyFor(SECRET.getBytes(StandardCharsets.UTF_8)), Jwts.SIG.HS256).compact();
    }

    String ask(String body) throws Exception {
        MvcResult started = mvc.perform(post("/api/assistant/messages").header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON).content(body))
                .andExpect(request().asyncStarted()).andReturn();
        started.getAsyncResult(5_000);
        return started.getResponse().getContentAsString();
    }

    static final String QUESTION = "{\"messages\":[{\"role\":\"user\",\"content\":\"What is binary search?\"}]}";

    @Test
    void signedOutCallersGetNothing() throws Exception {
        mvc.perform(post("/api/assistant/messages").contentType(MediaType.APPLICATION_JSON).content(QUESTION))
                .andExpect(status().isUnauthorized());
        mvc.perform(get("/api/assistant/usage")).andExpect(status().isUnauthorized());
    }

    @Test
    void theAnswerStreamsAndCountsAgainstTheDailyAllowance() throws Exception {
        String stream = ask(QUESTION);
        assertThat(stream).contains("event:delta", "Binary search ", "halves the range.", "event:done", "\"used\":1", "\"limit\":2");
        mvc.perform(get("/api/assistant/usage").header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.enabled").value(true))
                .andExpect(jsonPath("$.used").value(1))
                .andExpect(jsonPath("$.limit").value(2))
                .andExpect(jsonPath("$.engineering").value(false));

        assertThat(ask(QUESTION)).contains("\"used\":2");
        mvc.perform(post("/api/assistant/messages").header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON).content(QUESTION))
                .andExpect(status().isTooManyRequests())
                .andExpect(jsonPath("$.error").value("today's assistant questions are used up; they reset at 00:00 UTC"));
    }

    @Test
    void aFailedCallGivesTheQuestionBackAndHidesTheCause() throws Exception {
        failBeforeAnswer = true;
        String stream = ask(QUESTION);
        assertThat(stream).contains("event:error", "the assistant failed; try again").doesNotContain("upstream detail");
        mvc.perform(get("/api/assistant/usage").header("Authorization", "Bearer " + token))
                .andExpect(jsonPath("$.used").value(0));
    }

    @Test
    void engineeringModeIsForContentManagersWhoHaveNoDailyLimit() throws Exception {
        String engineering = "{\"mode\":\"engineering\",\"messages\":[{\"role\":\"user\",\"content\":\"Review this\"}]}";
        mvc.perform(post("/api/assistant/messages").header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON).content(engineering))
                .andExpect(status().isForbidden());

        permissions = "[\"content.manage\"]";
        for (int i = 0; i < 3; i++) assertThat(ask(engineering)).contains("event:done", "\"limit\":null");
        assertThat(prompts.getLast()).startsWith("You are the engineering assistant");
    }

    @Test
    void invalidConversationsAreRejectedBeforeAnyCall() throws Exception {
        mvc.perform(post("/api/assistant/messages").header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"messages\":[{\"role\":\"assistant\",\"content\":\"hi\"}]}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").value("messages must alternate user and assistant, starting with user"));
        assertThat(prompts).isEmpty();
    }
}
