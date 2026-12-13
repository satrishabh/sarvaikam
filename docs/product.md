# Sarvaikam product document

Status: in progress · started 2026-12-13

This document says what Sarvaikam is and how it shows up in the world. It is written for anyone who makes something
with the Sarvaikam name on it: a designer, a developer working on the website or app, a trademark attorney, or a
partner who needs our logo. It has three parts. Each is designed and written one step at a time.

| Part | What it decides | Status |
| --- | --- | --- |
| 1. [Brand identity](#part-1--brand-identity) | Name, purpose, voice, logo, colour, type | **v1, 2026-12-13** |
| 2. Trademark | What to register, in which classes, and how to protect it | Next |
| 3. Website | What sarvaikam.com is for, its pages, and how it carries the brand | After part 2 |

Where this document and the code disagree, the code's design tokens (`frontend/design-tokens.json`) are the source
for exact values. This document says why they are what they are.

---

## Part 1 — Brand identity

![Sarvaikam brand sheet: the lockup, the reversed mark, the app icon, six colours and two typefaces](brand/brand-sheet.png)

> **Changed 2026-12-13:** the brand colours are now burgundy, black and white. Forest green and Ember orange
> are retired (`docs/decisions.md`, D18). 1.6 and 1.7 describe the new set; 1.1 is the record of what we found.

### 1.1 What we found

Before this part, Sarvaikam looked like three different organisations depending on where you met it:

| | Learning app (`frontend/`) | Organisation site (`website/`) | Browser tab of the app |
| --- | --- | --- | --- |
| Logo | Two peaks and a sun, in dark green | The same peaks, in purple | A round petal-and-star badge in navy, teal and gold (`logo-mark.png`) |
| Wordmark | "Sarvaikam" with "Learn" beside it | "sarvaikam." in lower case with a coral full stop | — |
| Colours | Dark green, burnt orange, gold | Purple, lime, coral, warm paper | Navy, teal, gold |
| Typeface | Archivo (plus Playfair, IBM Plex Mono and a system stack) | Inter | — |
| Phone address-bar colour | `#F6F7F9` | `#f6f3eb` | — |

The platform audit (`docs/platform-blueprint.md`, 1.5) had already flagged this: "The marketing site uses a
different palette and wordmark." Someone who goes from sarvaikam.com to Learn to the app's tab sees three logos and
has no reason to believe they are one thing. A trademark also protects what you use consistently, which makes this
a legal problem as well as a design one (Part 2).

**Decision:** keep what the learning app already uses and make everything else match it. The app is where people
spend their time, its colours have been checked for contrast in light, dark and high-contrast themes, and its
mark already appears in four places (app header, app icons, website header, website favicon).

### 1.2 The name

**Sarvaikam** comes from the Sanskrit *sarva* (all, every) and *aikya / ekam* (one, oneness): roughly "all as
one", or "one for everyone". *Founder to confirm the intended reading; this is the version we will use in the
trademark application, so it must be exact.*

How to write it:

- **Sarvaikam**, with a capital S, in running text and in the wordmark. Not "SARVAIKAM" in a sentence, not
  "sarvaikam" outside a web address, not "Sarva".
- Say it **sar-VYE-kum** (/sərˈvaɪkəm/). *Founder to confirm.*
- Products are "Sarvaikam" plus a plain word: **Sarvaikam Learn**. In a place that is already clearly Sarvaikam
  (inside the app, in our own nav), the plain word alone is fine: "Learn".
- **AIO** is the build-and-deploy product. On public pages give it the parent name the first time:
  "AIO by Sarvaikam".

Brand architecture, as it stands:

| Name | What it is | Where |
| --- | --- | --- |
| Sarvaikam | The organisation and the master brand | sarvaikam.com |
| Sarvaikam Learn | Step-by-step learning paths, practice and interview preparation | learn.sarvaikam.com (static), app.sarvaikam.com (signed in) |
| AIO by Sarvaikam | From a GitHub repository to running code: CI, security checks, Kubernetes deploys | linked from sarvaikam.com |

### 1.3 Purpose, promise and lines

| | Words | Use |
| --- | --- | --- |
| Purpose | Bringing technology within reach. | Why we exist. Footer, About, investor and partner decks. |
| Tagline | **Technology, in more hands.** | The one line that goes next to the logo. sarvaikam.com hero and title. |
| Learn's line | Learn trending tech, step by step. | Sarvaikam Learn's title and store listings. |
| Promise | From a first question to a skill you can practise and a project you can ship. | The longer version, when there is room for a sentence. |

All four already appear on the site or in the README, and they agree with each other. The app's current tab title,
"Learn. Build. Prepare.", is a list of verbs rather than a promise, and it is the only line that does not appear
anywhere else; Part 3 replaces it with Learn's line.

### 1.4 Who it is for

| Who | What they want from us |
| --- | --- |
| The curious newcomer | To understand a technology without being made to feel behind. |
| The returning learner | To carry on exactly where they stopped. |
| The job seeker | Practice that resembles the interview: coding, system design, SQL, behavioural. |
| The builder | To get their code running without learning five tools first (AIO). |
| The business | To find skilled people, with their consent (business access). |

The brand speaks first to the newcomer. If they feel at home, everyone else will too.

### 1.5 Voice

Sarvaikam sounds like **a patient senior colleague**: someone who knows the subject well, explains the next step
plainly and assumes you can do it.

| We are | So we | Like this | Not this |
| --- | --- | --- | --- |
| Plain | Use the everyday word, explain the jargon once | "Describe cloud infrastructure. Understand what changes before you make them." (the Terraform path) | "Leverage declarative IaC paradigms." |
| Encouraging | Point to the next step, never at the gap | "Start where you are." (sarvaikam.com) | "You're behind on 3 lessons!" |
| Concrete | Name the real thing | "From GitHub to running code." (sarvaikam.com) | "Empowering your digital journey." |
| Honest | Say what is and isn't there yet | "Draft", "Not saved yet", a real error and what to do | Hiding a failure behind "Something went wrong" |
| Calm | One exclamation mark per screen at most, and only for a real win | "Topic complete." | "Amazing!!! 🎉🎉" |

Writing rules that follow: sentence case for headings and buttons; British spelling, as the existing copy uses
("practise", "organisation"); numbers as digits; buttons say what they do ("Continue lesson", not "Click here").
Avoid "empower", "seamless", "unlock", "journey", "world-class" and "revolutionary".

### 1.6 Logo

**The mark: two rising peaks and a sun.** Two slopes, the second higher than the first, and a sun just above them:
progress made one step at a time, with the goal in sight. That is the product's promise drawn in three shapes.

Files, in `docs/brand/`:

| File | Use |
| --- | --- |
| `mark.svg` | The mark in Black, on light backgrounds. |
| `mark-reverse.svg` | The mark in white, on Black or on photographs dark enough for 3:1 contrast. |
| `app-icon.svg` | App icon, favicon and social avatar: a Black square with white peaks and a Gold sun. The only place the sun is a different colour from the peaks. |

**Lockup.** Mark, then the wordmark "Sarvaikam" in Archivo SemiBold, then (optionally) the product name in Archivo
Regular, Ink muted, at about half the size. The gap between mark and wordmark is a quarter of the mark's height.
The app header is the reference implementation (`frontend/src/App.tsx`, the home link).

**Clear space.** Keep empty space around the mark at least as wide as the sun's diameter (6 of the mark's 40
units). Around a lockup, use the height of the capital S.

**Smallest size.** Mark alone: 16px (favicon). Lockup: mark at 24px or larger, or the wordmark falls below
comfortable reading size.

**Don't:** recolour the mark (other than Black, white, or the Gold sun in the app icon); rotate, stretch, outline
or add a shadow; put the mark on Burgundy or Gold; set the wordmark in another typeface or in lower case; add a full
stop after the name.

**Retired:** the petal-and-star badge (`frontend/public/logo-mark.png`) and the lower-case "sarvaikam." wordmark.
Neither the app nor the website uses them any more: both tabs show the app icon, and both headers show the Black
mark with "Sarvaikam" in Archivo.

### 1.7 Colour

Six colours carry the brand. Each has one job, so that colour itself means something.

| Name | Token | Hex | Job | Contrast |
| --- | --- | --- | --- | --- |
| Black | `brand` | `#111214` | The logo, the app icon, brand fills | 18.7:1 with white |
| Burgundy | `accent` | `#7B1E3A` | The primary action and progress. Nothing else. | 10.1:1 with white, either way round; **only 1.9:1 on Black, so never Burgundy on Black** |
| Gold | `gold` | `#E0A945` | Completed lessons, and the sun in the app icon. Nothing else. | 8.9:1 on Black; **only 2.1:1 on white, so never text or a thin line on white** |
| Ink | `ink` | `#17181B` | Text | 17.8:1 on white |
| Ink muted | `ink-muted` | `#5B5D63` | Secondary text | 6.6:1 on white |
| White | `canvas` | `#FFFFFF` | Page background | — |

In the dark theme Burgundy is too dark to read on a near-black page, so the accent becomes a dusty rose
(`#DD8DA3`, 7.9:1) with dark text on rose buttons. Errors are scarlet (`danger`, `#C42B1C`), far enough in hue
from Burgundy that an error never reads as the primary action.

The design tokens hold the rest (surfaces, lines, success, warning and danger, dark and high-contrast themes, the
reader's page colours and the code-panel colours). Those are interface colours, not brand colours: don't use them in
a logo, a slide or a social post.

**Retired:** Forest `#10231E` and Ember `#A74412` (2026-12-13); the website's purple `#6a5af5`, lime `#d6ff72`,
coral `#ff765f` and paper `#f6f3eb`; the badge's navy and teal.

### 1.8 Type

| Typeface | Use | Weights | Licence |
| --- | --- | --- | --- |
| **Archivo** | Everything people read: headings, body, buttons, the wordmark | 400, 600, 700 | SIL Open Font License: free to use, embed and use in a logo |
| **IBM Plex Mono** | Code, and small uppercase labels (eyebrows, tags) | 500 | SIL Open Font License |
| Playfair Display | Only as the serif option in the lesson reader's settings | — | SIL Open Font License |

Both brand faces are bundled with the app (`@fontsource/*`), so they work offline and need no third-party font
service. The tokens also define a system "display" stack (SF Pro, Segoe UI, Inter); headings should move to Archivo
so that there are two typefaces, not four. The website's Inter is retired.

Sizes, line heights and letter spacing are in the tokens (`font.size`, `font.lineHeight`,
`font.letterSpacing`): large headings are tight (−0.035em), labels are wide (0.16em), reading text is loose (1.7).

### 1.9 Shape, imagery and motion

- **Shape:** soft but not round. Controls 8px corners, cards 14px, sheets 20px. The app icon uses 14 of 64.
- **Imagery:** real things: a real lesson screen, real code, a real terminal. No stock photos of people pointing at
  laptops, no glowing-brain AI art. If an illustration is needed, build it from the mark's shapes: slopes, steps and
  a sun.
- **Motion:** quick and settling, never bouncy for its own sake (`motion.*` tokens). The one celebration moment is
  finishing something.

### 1.10 Bringing the product in line

Each is a small change. 1, 2, 4 and the colour half of 6 were done on 2026-12-13 with the burgundy change.

1. **Done.** App favicon: `favicon.svg` (the app icon) and a 64px PNG replace `logo-mark.png` in
   `frontend/index.html`; `icon-192.png` and `icon-512.png` are re-rendered as the Black square.
2. **Done.** App address-bar colour: White (`#FFFFFF`) in light mode and `#0B0B0C` in dark, matching Canvas.
3. App title: "Learn. Build. Prepare. | Sarvaikam" → "Sarvaikam Learn: learn trending tech, step by step".
4. **Done.** Website (`website/`): `styles.css` takes its colours from `tokens.css` (Black, Burgundy, White; the
   dark theme's rose on the black section, where Burgundy is 1.9:1), Archivo and IBM Plex Mono are served from
   `website/fonts` (the CSP gained `font-src 'self'`), the wordmark is "Sarvaikam" in title case beside the Black
   mark, and the favicon is `app-icon.svg`. The axe scan found 8 contrast failures on the home page before and
   none after, on all four pages at 1440, 980, 390 and 320px. What the site says and which pages it has is still
   Part 3.
5. Headings: fold the `display` font stack into Archivo.
6. Learn's static site (`satrishabh/learn`) has its own copy of this frontend and needs the same changes.
   Colours, favicon and icons are done there too; the title and the heading font are not.

### 1.11 Open decisions for the founder

- The exact meaning and pronunciation of the name (1.2).
- Whether AIO stays a separate product name or becomes "Sarvaikam Build" (the website's nav already calls that
  section "Build"). This matters for Part 2: each name we register costs a separate application.
