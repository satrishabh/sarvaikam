-- Every path names the goal it serves. Onboarding groups paths by goal, so a newcomer chooses one of three goals,
-- then one of two paths, instead of one of six paths at once (Hick's law). Same goals as learn.sarvaikam.com.
ALTER TABLE learning_paths ADD COLUMN goal VARCHAR(200) NOT NULL DEFAULT '';
UPDATE learning_paths SET goal = 'Build with AI' WHERE slug IN ('gen-ai', 'ai-ml') AND goal = '';
UPDATE learning_paths SET goal = 'Ship and run systems' WHERE slug IN ('cloud', 'forward-deployed') AND goal = '';
UPDATE learning_paths SET goal = 'Learn Java and backend' WHERE slug IN ('backend', 'full-stack') AND goal = '';
