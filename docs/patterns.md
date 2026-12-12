# Sarvaikam's pattern language

Lesson 38, 2026-12-12. Christopher Alexander's *A Pattern Language* (1977) describes 253 patterns for towns and
buildings. Each names a problem that keeps coming back, the forces that pull against each other, and a solution
that resolves them. Each also points to larger patterns it helps complete and smaller ones that complete it.
Together they form a language: you design by combining them, not by copying a finished building.

These are the patterns the design lessons found in this app, written the same way, from the scale of a page down
to a single token. Use the names in code review: "this breaks *Next step in view*" is quicker and clearer than a
paragraph.

---

## Page patterns

### 1. Every page says where you are

**Problem.** People arrive from links and searches, not from the home page, and lose their bearings.

**Forces.** Navigation must stay small (5 phone tabs). Deep pages (lessons, the assistant, admin) are not in it.

**Solution.** Map every route to a section, and mark that section as current in the header and the phone tabs.
Give each place one name.

**Where.** `navigation.ts` `navSection` (L23).

**Completed by:** *A link looks like a link*.

### 2. Start where the eye lands

**Problem.** People scan top-left first, then across and down. An empty top-left wastes the moment of attention.

**Forces.** Hero sections want air and a balanced picture.

**Solution.** Top-align the first screen's text with its picture. Put the main action on the first screen at
common laptop sizes. Let `.page-stack` gap skip hidden sections.

**Where.** Home hero (L26).

**Completed by:** *Next step in view*.

### 3. Next step in view

**Problem.** If the next action is below the fold, people must remember their choice while they look for it.

**Forces.** More options and explanation push the action down.

**Solution.** Keep the primary action on the same screen as the choice it follows. On wide screens, put it beside
the choices, not under them.

**Where.** Onboarding (L24), home hero (L26).

### 4. Page-shaped loading

**Problem.** Content that arrives late pushes the page down, and people lose their place or tap the wrong thing.

**Forces.** Data takes time. Spinners say nothing about what is coming.

**Solution.** Show a skeleton with the shape of the loaded page. Never show a state that is about to be
contradicted, such as "Sign in" to someone who is signed in.

**Where.** `.skeleton`, topic and skills pages (L21).

### 5. Say what happened, and the way out

**Problem.** Failures shown as status codes, or one message for every failure, leave people stuck or send them the
wrong way.

**Forces.** Servers speak HTTP. Pages want one error screen.

**Solution.** Say in plain words what happened. Tell apart missing, needs access, and temporary failure, and offer
the one action that fixes each.

**Where.** `errors.ts`, the lesson page (L32).

---

## Component patterns

### 6. Group choices by what people want

**Problem.** A flat list of unfamiliar options has to be read in full before choosing.

**Forces.** Every option deserves a fair look. Headings add length.

**Solution.** Group options under the goal they serve, so people read the few headings, then the few options under
one.

**Where.** Onboarding paths (L20).

**Note.** This is about search, not Hick's law: see `docs/hci-papers.md`.

### 7. Pop out what's next

**Problem.** In a list, the item that differs is seen before reading. If that's the wrong item, attention goes to
the wrong place.

**Forces.** Finished items deserve recognition.

**Solution.** Give only the next item the strong mark (an accent fill). Make finished items quiet but distinct
(gold ring and check).

**Where.** `progressMarker.ts`, used by the topic lesson list, the path sequences and the skills map (L27, L38).
Every list uses the same four looks: next, started, finished, and not started. "Next" also carries the words "Up next".

**Found by this document.** Before L38, the solid accent circle meant "up next" on topic pages and "finished" on
the paths and skills pages.

### 8. Amount as length

**Problem.** Colour shades don't read as order reliably, and can't pass contrast at every step.

**Forces.** A small chart wants one colour per state.

**Solution.** Encode quantity by length or fill, in one strong colour. Mark "done" with a shape (a check), so it
never depends on colour.

**Where.** Home week gauges and goal ring (L28).

### 9. Flat labels, round controls

**Problem.** If static labels look like buttons, people tap them and nothing happens.

**Forces.** Labels and chips are both small rounded things.

**Solution.** Anything fully rounded or outlined can be pressed. Static labels are flat filled rectangles
(`.badge`).

**Where.** `index.css` `.badge`, `.filter-chip` (L25, L30).

### 10. A link looks like a link

**Problem.** A link shown only by colour is missed by people who don't see the colour difference.

**Forces.** Underlines add visual noise.

**Solution.** Underline links in running text, softly, and more strongly on hover.

**Where.** `.link`, `.reader-copy a` (L37).

---

## System patterns

### 11. Choose by name

**Problem.** Values adjusted in place drift apart: 412 font sizes, and 7 looks for 2 buttons.

**Forces.** Every page has a reason to be slightly different.

**Solution.** Give every colour, size, radius, duration and component variant a name with a job. Pages pick
names; they never adjust values.

**Where.** `design-tokens.json`, the button API in `index.css` (L7–L14, L19, L29).

**Completed by:** *The build remembers*.

### 12. The build remembers

**Problem.** Rules that people must remember get forgotten.

**Forces.** Lints that block are annoying when they're wrong.

**Solution.** Every rule that can be checked is a lint that fails the build. Each has an escape-hatch comment that
needs a reason. Each lint is tested on deliberately bad examples and on the old code.

**Where.** `scripts/check-*.mjs` (L8 onwards).

### 13. The system describes itself

**Problem.** Options people can't see get reinvented.

**Forces.** Documentation goes stale.

**Solution.** Generate the documentation from the source (the tokens and the real classes), so it can't fall
behind.

**Where.** `/design-system` (L30).

### 14. Show every change

**Problem.** A change to shared styles moves things on pages nobody looked at.

**Forces.** Stored screenshots go stale, and they differ between machines.

**Solution.** Render the base and the change on one machine. Diff them, and show the reviewer what moved.

**Where.** `visual.cjs`, CI `frontend-visual` (L31).

---

## Process patterns

### 15. Measure before you fix

**Problem.** Fixes based on a guess miss, or fix the wrong thing. Lesson 32's first guess was wrong: the learner
pages already had plain error messages.

**Solution.** Measure first, fix, then measure again, and put both numbers in the commit message.

### 16. Check the finding is real

**Problem.** Audits have false alarms. Examples so far: a focus ring read in the same frame as the key press, and
an all-caps "NOT FOUND" eyebrow matched as an HTTP reason phrase.

**Solution.** Confirm every finding with a screenshot or a second measure before changing code.
