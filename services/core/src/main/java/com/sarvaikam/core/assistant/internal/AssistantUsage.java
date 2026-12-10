package com.sarvaikam.core.assistant.internal;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

import java.util.UUID;

/** The assistant_usage table: each learner's questions and tokens per UTC day. */
@Repository
class AssistantUsage {
    private static final String TODAY = "(now() AT TIME ZONE 'UTC')::date";

    private final JdbcClient db;

    AssistantUsage(JdbcClient db) { this.db = db; }

    /** Questions asked today. */
    int today(UUID user) {
        return db.sql("SELECT questions FROM assistant_usage WHERE user_id = ? AND day = " + TODAY)
                .param(user).query(Integer.class).optional().orElse(0);
    }

    /**
     * Counts one question if the learner is under the limit, in one statement so parallel requests cannot pass it.
     * Returns the count including this question, or -1 when the limit is already reached.
     */
    int reserve(UUID user, int limit) {
        if (limit <= 0) return -1;
        return db.sql("""
                INSERT INTO assistant_usage (user_id, day, questions) VALUES (?, %s, 1)
                ON CONFLICT (user_id, day) DO UPDATE SET questions = assistant_usage.questions + 1
                WHERE assistant_usage.questions < ?
                RETURNING questions""".formatted(TODAY))
                .param(user).param(limit).query(Integer.class).optional().orElse(-1);
    }

    /** Gives a question back when the call failed before any answer arrived. */
    void release(UUID user) {
        db.sql("UPDATE assistant_usage SET questions = GREATEST(questions - 1, 0) WHERE user_id = ? AND day = " + TODAY)
          .param(user).update();
    }

    void addTokens(UUID user, long input, long output) {
        db.sql("UPDATE assistant_usage SET input_tokens = input_tokens + ?, output_tokens = output_tokens + ? "
               + "WHERE user_id = ? AND day = " + TODAY)
          .param(input).param(output).param(user).update();
    }
}
