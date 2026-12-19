package com.sarvaikam.content.seed;

import com.sarvaikam.content.api.PathController.PathView;
import org.springframework.boot.ApplicationRunner;
import org.springframework.boot.ApplicationArguments;
import org.springframework.core.annotation.Order;
import org.springframework.core.io.ClassPathResource;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;
import tools.jackson.databind.ObjectMapper;

import java.util.List;

/**
 * Inserts bundled learning paths (engineering-paths.json) that the database lacks. An existing path is replaced by the
 * bundled one only while it still equals an earlier bundled version (seed-history/paths.json); a path changed by an
 * editor stays as it is.
 */
@Component
@Order(20)
public class PathLoader implements ApplicationRunner {
    private final JdbcTemplate db;
    private final ObjectMapper mapper;
    public PathLoader(JdbcTemplate db, ObjectMapper mapper) { this.db = db; this.mapper = mapper; }

    /** Whether a stored path may be replaced by the bundled one. */
    static boolean replaceable(PathView stored, PathView bundled, List<PathView> earlier) {
        return stored != null && !stored.equals(bundled) && earlier.contains(stored);
    }

    List<PathView> read(String resource) throws java.io.IOException {
        var file = new ClassPathResource(resource);
        if (!file.exists()) return List.of();
        try (var in = file.getInputStream()) { return List.of(mapper.readValue(in, PathView[].class)); }
    }

    PathView stored(String slug) {
        var rows = db.query("SELECT * FROM learning_paths WHERE slug = ?", (rs, n) -> new PathView(slug, rs.getString("name"),
                rs.getString("subtitle"), rs.getString("goal"), rs.getString("description"), rs.getString("icon"),
                rs.getString("tone"), rs.getInt("priority"),
                db.queryForList("SELECT topic_slug FROM learning_path_topics WHERE path_slug = ? ORDER BY position", String.class, slug),
                db.queryForList("SELECT outcome FROM learning_path_outcomes WHERE path_slug = ? ORDER BY position", String.class, slug)), slug);
        return rows.isEmpty() ? null : rows.get(0);
    }

    @Transactional
    public void run(ApplicationArguments args) throws Exception {
        List<PathView> earlier = read("seed-history/paths.json");
        for (var path : read("engineering-paths.json")) {
            int added = db.update("INSERT INTO learning_paths(slug, name, subtitle, goal, description, icon, tone, priority) VALUES (?, ?, ?, ?, ?, ?, ?, ?) ON CONFLICT DO NOTHING",
                path.slug(), path.name(), path.subtitle(), path.goal(), path.description(), path.icon(), path.tone(), path.priority());
            if (added == 0) {
                if (!replaceable(stored(path.slug()), path, earlier)) continue;
                db.update("UPDATE learning_paths SET name = ?, subtitle = ?, goal = ?, description = ?, icon = ?, tone = ?, priority = ? WHERE slug = ?",
                    path.name(), path.subtitle(), path.goal(), path.description(), path.icon(), path.tone(), path.priority(), path.slug());
                db.update("DELETE FROM learning_path_topics WHERE path_slug = ?", path.slug());
                db.update("DELETE FROM learning_path_outcomes WHERE path_slug = ?", path.slug());
            }
            int position = 0;
            for (var topic : path.topics()) db.update("INSERT INTO learning_path_topics(path_slug, topic_slug, position) VALUES (?, ?, ?)", path.slug(), topic, ++position);
            position = 0;
            for (var outcome : path.outcomes()) db.update("INSERT INTO learning_path_outcomes(path_slug, position, outcome) VALUES (?, ?, ?)", path.slug(), ++position, outcome);
        }
    }
}
