package com.sarvaikam.content.seed;

import com.sarvaikam.content.api.PathController.PathView;
import org.junit.jupiter.api.Test;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;

class PathSeedTest {
    static PathView path(int priority, String... topics) {
        return new PathView("backend", "Backend", "s", "g", "d", "i", "t", priority, List.of(topics), List.of("o"));
    }

    @Test
    void replacesAPathOnlyWhileItIsAnEarlierBundledVersion() {
        PathView old = path(4, "java", "spring-boot"), bundled = path(2, "java", "spring-core", "spring-boot");
        assertThat(PathLoader.replaceable(old, bundled, List.of(old))).as("untouched since the last release").isTrue();
        assertThat(PathLoader.replaceable(path(4, "java", "golang"), bundled, List.of(old))).as("changed by an editor").isFalse();
        assertThat(PathLoader.replaceable(bundled, bundled, List.of(old, bundled))).as("already current").isFalse();
        assertThat(PathLoader.replaceable(null, bundled, List.of(old))).as("missing rows are inserted, not replaced").isFalse();
    }
}
