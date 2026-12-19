#!/usr/bin/env python3
"""Copies Learn's content (the satrishabh/learn repository's content/ folder) into this service's bundled seed.

learn.sarvaikam.com is built from that folder, so it is the source of truth for lessons, paths, quick checks and
practice. This script makes the full app (this service) serve the same content:

    src/main/resources/seed/NN-<category>.json      catalog.json + lessons/<topic>/<lesson>.md (all old files replaced)
    src/main/resources/seed-moves.json              lessons that moved topic (from redirects.json)
    src/main/resources/engineering-paths.json       paths.json
    src/main/resources/quick-checks.json            quick-checks.json
    src/main/resources/practice-questions.json      practice.json
    src/main/resources/seed-history/paths.json      + the path versions being replaced (PathLoader updates a path
                                                    only while it still equals one of these, so editors' changes stay)

On the next start SeedLoader inserts new lessons, moves lessons whose topic changed (progress is kept, the row is
the same), and rewrites lessons that still hold an earlier bundled version. Lessons changed in the Content studio
are never overwritten.

Run from services/content-service, with the seed history up to date first (it records the versions being replaced):
    python scripts/seed-history.py
    python scripts/sync-from-learn.py <path to a learn checkout>
"""
import json
import pathlib
import re
import sys

RES = pathlib.Path("src/main/resources")
STAGES = ["STARTER", "INTERMEDIATE", "ADVANCED", "DEEP_DIVE"]
LESSON_URL = re.compile(r"^/topics/([a-z0-9-]+)/([a-z0-9-]+)$")


def read(path: pathlib.Path):
    return json.loads(path.read_text(encoding="utf-8-sig"))


def write(path: pathlib.Path, value) -> None:
    path.write_text(json.dumps(value, indent=2, ensure_ascii=False) + "\n", encoding="utf-8", newline="\n")


def lesson_order(lesson):
    # Learn's order within a topic (content/README.md): by stage, then step, then id.
    return STAGES.index(lesson.get("stage") or "STARTER"), lesson.get("step") or 0, lesson.get("id") or 0


def main() -> None:
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    content = pathlib.Path(sys.argv[1]) / "content"
    catalog = read(content / "catalog.json")

    seed_dir = RES / "seed"
    for old in seed_dir.glob("*.json"):
        old.unlink()
    lessons = 0
    for number, category in enumerate(catalog):
        topics = []
        for topic in category["topics"]:
            seed_lessons = []
            for lesson in sorted(topic["lessons"], key=lesson_order):
                body = (content / "lessons" / topic["slug"] / f'{lesson["slug"]}.md').read_text(encoding="utf-8")
                seed_lessons.append({"slug": lesson["slug"], "title": lesson["title"],
                                     "content": body.replace("\r\n", "\n"), "stage": lesson.get("stage") or "STARTER"})
            lessons += len(seed_lessons)
            topics.append({"slug": topic["slug"], "name": topic["name"], "summary": topic.get("summary"),
                           "level": topic.get("level"), "lessons": seed_lessons})
        write(seed_dir / f'{number * 10:02d}-{category["slug"]}.json',
              [{"slug": category["slug"], "name": category["name"], "description": category.get("description"),
                "icon": category.get("icon"), "topics": topics}])

    moves = []
    for redirect in read(content / "redirects.json"):
        source, target = LESSON_URL.match(redirect["from"]), LESSON_URL.match(redirect["to"])
        if source and target:
            moves.append({"from": f"{source[1]}/{source[2]}", "to": f"{target[1]}/{target[2]}"})
    write(RES / "seed-moves.json", moves)

    history_file = RES / "seed-history" / "paths.json"
    history = read(history_file) if history_file.exists() else []
    for path in read(RES / "engineering-paths.json"):
        if path not in history:
            history.append(path)
    write(history_file, history)
    paths = read(content / "paths.json")
    fields = ["slug", "name", "subtitle", "goal", "icon", "tone", "description", "topics", "outcomes", "priority"]
    write(RES / "engineering-paths.json", [{f: p.get(f) for f in fields} for p in paths])

    write(RES / "quick-checks.json", read(content / "quick-checks.json"))
    write(RES / "practice-questions.json", read(content / "practice.json"))
    print(f"{len(catalog)} categories, {sum(len(c['topics']) for c in catalog)} topics, {lessons} lessons, "
          f"{len(moves)} moves, {len(paths)} paths")


if __name__ == "__main__":
    main()
