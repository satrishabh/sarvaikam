# Reading the research: what Fitts, Hick and Miller found

Lesson 36, 2026-12-12. Three laws are quoted in almost every design guide, often loosely. This note gives what each
paper measured, what it does and doesn't say, and how the earlier lessons used it. Two of those uses need a
correction, given below.

## Fitts (1954): pointing time

**Paper:** P. M. Fitts, "The information capacity of the human motor system in controlling the amplitude of
movement", *Journal of Experimental Psychology* 47(6), 381–391.

**What was measured.** People tapped back and forth between two metal strips with a stylus. Fitts varied the
distance between the strips (D) and their width (W). Movement time grew with log₂(2D/W), the "index of difficulty"
in bits. MacKenzie (1992) gave the form used today: MT = a + b · log₂(D/W + 1).

**What it says:**
- Doubling a target's width saves as much time as halving its distance.
- The relation is logarithmic: making a small target bigger helps a lot, and making a big target bigger helps
  little.

**What it doesn't say:**
- It says nothing about errors on touch screens, where a finger covers the target. The 44px minimum (Apple's
  guideline and WCAG 2.5.5) comes from fingertip size, not from Fitts.
- It says nothing about finding the target. Fitts's subjects knew where to aim.

**Earlier lessons.** Lesson 15 justified 44px targets with Fitts's law. That's half right. Fitts explains why
bigger is faster; the 44px number comes from touch studies and the WCAG criterion.

## Hick (1952) and Hyman (1953): choice time

**Papers:**
- W. E. Hick, "On the rate of gain of information", *Quarterly Journal of Experimental Psychology* 4(1), 11–26.
- R. Hyman, "Stimulus information as a determinant of reaction time", *Journal of Experimental Psychology* 45(3),
  188–196.

**What was measured.** People watched a set of lamps, each with its own key. When one lamp lit, they pressed its
key. Reaction time grew with log₂(n + 1) for n equally likely choices. Hyman showed that what matters is
information: unequal probabilities shorten the time.

**What it says:**
- With practised, known mappings, each doubling of the options adds a constant time.

**What it doesn't say:**
- It doesn't cover options people have to read and compare. That is a search, and its time grows with the number
  of items (linear), not their logarithm.
- It doesn't say "fewer options is always better". Hick's subjects had learned every option.

**Earlier lessons.** Lesson 20 grouped onboarding's six paths by goal, citing Hick's law. A new learner doesn't
know the paths; they read them. Grouping helps because they can read three goal headings and then two names, not
six descriptions. That's a search shortcut. The change is right, but the reason is search, not Hick. Later
lessons should cite it correctly.

## Miller (1956): the magical number seven

**Paper:** G. A. Miller, "The magical number seven, plus or minus two: Some limits on our capacity for processing
information", *Psychological Review* 63(2), 81–97.

**What was measured.** Miller reviewed experiments on two things:
- **Absolute judgement:** naming which of n tones or sizes was shown. People reliably tell apart about 7.
- **Immediate memory span:** repeating a list straight back. People repeat about 7 chunks.

He noted himself that the match between the two was probably a coincidence. Chunking, grouping items into
meaningful units, was his main point.

**What it says:**
- Memory span counts chunks, not items, so grouping raises it.

**What it doesn't say:**
- It doesn't say menus or navigation should have at most 7 items. People don't memorise a menu; they see it.
- Later work puts working memory nearer 4 chunks: N. Cowan, "The magical number 4 in short-term memory",
  *Behavioral and Brain Sciences* 24(1), 87–114, 2001.

**Earlier lessons.** Lesson 24 (cognitive load) kept onboarding's next step in view, so learners don't have to hold
their choice in memory while they scroll. That's the right reading. The app never limits lists to "7 ± 2", and it
shouldn't: the phone tab bar has 5 items because of the screen's width, not because of memory.

## Nielsen and Landauer (1993): five users

**Paper:** J. Nielsen and T. K. Landauer, "A mathematical model of the finding of usability problems",
*Proceedings of INTERCHI '93*, 206–213.

The model is: problems found = N(1 − (1 − λ)ⁿ), where n is the number of test users. With their average λ of
0.31, five users find about 85% of the problems. That holds for one kind of user doing the same tasks.

**Earlier lessons.** Lesson 33's test plan uses five people across three profiles. That's fine for a first round,
but expect each profile to need its own small round.

## Habits for using research

- **Cite the paper, not the slogan.** Before quoting a law, read what was measured and under what conditions.
- **Check that the conditions match.** Known options or unfamiliar ones? Mouse or finger? Practised users or new
  ones?
- **Measure in the product anyway.** A law predicts a direction. The audits show the size of the effect here.
