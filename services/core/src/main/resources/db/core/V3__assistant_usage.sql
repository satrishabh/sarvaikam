-- One row per learner per UTC day: how many assistant questions they asked and the tokens they used.
-- The daily allowance is checked and counted in one statement (AssistantUsage.reserve), so parallel requests
-- cannot go over it.
CREATE TABLE IF NOT EXISTS assistant_usage (
    user_id       UUID    NOT NULL,
    day           DATE    NOT NULL,
    questions     INTEGER NOT NULL DEFAULT 0,
    input_tokens  BIGINT  NOT NULL DEFAULT 0,
    output_tokens BIGINT  NOT NULL DEFAULT 0,
    PRIMARY KEY (user_id, day)
);
