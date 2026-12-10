package com.sarvaikam.core.assistant.internal;

import java.util.ArrayList;
import java.util.List;

/**
 * The body of POST /api/assistant/messages. The browser keeps the conversation and sends it whole each time.
 *
 * @param mode     "learn" (default) or "engineering" (content.manage only)
 * @param lesson   the lesson on screen, if any, so the answer can refer to it
 * @param messages user and assistant turns, oldest first, starting and ending with the user
 */
record ChatRequest(String mode, Lesson lesson, List<Message> messages) {
    static final int MAX_MESSAGES = 40;
    static final int MAX_MESSAGE_CHARS = 12_000;
    static final int MAX_TOTAL_CHARS = 60_000;
    static final int MAX_LESSON_CHARS = 40_000;
    static final int MAX_TITLE_CHARS = 300;

    record Lesson(String title, String topic, String text) {}

    record Message(String role, String content) {}

    boolean engineering() { return "engineering".equals(mode); }

    /** Every problem with the request, or an empty list. Messages are fixed strings, safe to show. */
    List<String> problems() {
        List<String> problems = new ArrayList<>();
        if (mode != null && !mode.equals("learn") && !mode.equals("engineering")) problems.add("mode must be learn or engineering");
        if (messages == null || messages.isEmpty()) {
            problems.add("messages is required");
            return problems;
        }
        if (messages.size() > MAX_MESSAGES) problems.add("at most " + MAX_MESSAGES + " messages");
        int total = 0;
        for (int i = 0; i < messages.size(); i++) {
            Message m = messages.get(i);
            String expected = i % 2 == 0 ? "user" : "assistant";
            if (m == null || !expected.equals(m.role())) {
                problems.add("messages must alternate user and assistant, starting with user");
                break;
            }
            if (m.content() == null || m.content().isBlank()) {
                problems.add("every message needs content");
                break;
            }
            if (m.content().length() > MAX_MESSAGE_CHARS) problems.add("a message is longer than " + MAX_MESSAGE_CHARS + " characters");
            total += m.content().length();
        }
        if (messages.size() % 2 == 0) problems.add("the last message must be from the user");
        if (total > MAX_TOTAL_CHARS) problems.add("the conversation is longer than " + MAX_TOTAL_CHARS + " characters; start a new one");
        if (lesson != null) {
            if (lesson.title() != null && lesson.title().length() > MAX_TITLE_CHARS) problems.add("lesson title is too long");
            if (lesson.topic() != null && lesson.topic().length() > MAX_TITLE_CHARS) problems.add("lesson topic is too long");
            if (lesson.text() != null && lesson.text().length() > MAX_LESSON_CHARS) problems.add("lesson text is longer than " + MAX_LESSON_CHARS + " characters");
        }
        return problems;
    }
}
