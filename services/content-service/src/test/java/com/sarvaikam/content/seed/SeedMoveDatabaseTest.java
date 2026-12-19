package com.sarvaikam.content.seed;

import io.zonky.test.db.postgres.embedded.EmbeddedPostgres;
import org.flywaydb.core.Flyway;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.Test;
import org.springframework.jdbc.core.JdbcTemplate;
import tools.jackson.databind.ObjectMapper;

import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;

/** Lessons that moved topic in Learn keep their row (and so learners' progress) on a real PostgreSQL. */
class SeedMoveDatabaseTest {
    static EmbeddedPostgres pg;
    static JdbcTemplate db;
    static SeedLoader loader;

    @BeforeAll
    static void migrate() throws Exception {
        pg = EmbeddedPostgres.start();
        var ds = pg.getPostgresDatabase();
        Flyway.configure().dataSource(ds).locations("classpath:db/migration").table("content_flyway_history")
                .baselineOnMigrate(true).baselineVersion("0").load().migrate();
        db = new JdbcTemplate(ds);
        db.update("INSERT INTO categories (slug, name) VALUES ('languages', 'Languages')");
        for (String topic : new String[]{"java", "java-concurrency", "jvm"})
            db.update("INSERT INTO topics (category_id, slug, name) SELECT id, ?, ? FROM categories", topic, topic);
        lesson("java", "concurrency", 7);
        lesson("java", "jvm-internals", 8);
        lesson("jvm", "jvm-internals", 1);
        loader = new SeedLoader(null, null, null, null, new ObjectMapper(), "classpath*:seed/*.json", db, null);
    }

    static void lesson(String topic, String slug, int step) {
        db.update("INSERT INTO lessons (topic_id, slug, title, step_number, content_md) SELECT id, ?, ?, ?, 'body' FROM topics WHERE slug = ?",
                slug, slug, step, topic);
    }

    static Long id(String topic, String slug) {
        return db.query("SELECT l.id FROM lessons l JOIN topics t ON t.id = l.topic_id WHERE t.slug = ? AND l.slug = ?",
                (rs, n) -> rs.getLong(1), topic, slug).stream().findFirst().orElse(null);
    }

    @AfterAll
    static void stop() throws Exception { pg.close(); }

    @Test
    void movesTheSameRowAndKeepsItsId() {
        Long before = id("java", "concurrency");
        assertThat(loader.move(new SeedLoader.SeedMove("java/concurrency", "java-concurrency/concurrency"))).isEqualTo(1);
        assertThat(id("java", "concurrency")).isNull();
        assertThat(id("java-concurrency", "concurrency")).isEqualTo(before);
        assertThat(loader.move(new SeedLoader.SeedMove("java/concurrency", "java-concurrency/concurrency")))
                .as("already moved: nothing to do on the next start").isZero();
    }

    @Test
    void neverOverwritesALessonAlreadyAtTheTarget() {
        Long source = id("java", "jvm-internals"), target = id("jvm", "jvm-internals");
        assertThat(loader.move(new SeedLoader.SeedMove("java/jvm-internals", "jvm/jvm-internals"))).isZero();
        assertThat(Map.of("source", id("java", "jvm-internals"), "target", id("jvm", "jvm-internals")))
                .isEqualTo(Map.of("source", source, "target", target));
    }

    @Test
    void waitsForTheTargetTopic() {
        lesson("java", "records", 9);
        assertThat(loader.move(new SeedLoader.SeedMove("java/records", "java-modern/records"))).isZero();
        assertThat(id("java", "records")).isNotNull();
    }
}
