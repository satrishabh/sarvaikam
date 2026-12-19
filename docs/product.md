# Sarvaikam product document

Status: in progress · started 2026-12-13

This document says what Sarvaikam is and how it shows up in the world. It is written for anyone who makes something
with the Sarvaikam name on it: a designer, a developer working on the website or app, a trademark attorney, or a
partner who needs our logo. It has three parts. Each is designed and written one step at a time.

| Part | What it decides | Status |
| --- | --- | --- |
| 1. [Brand identity](#part-1--brand-identity) | Name, purpose, voice, logo, colour, type | **v1, 2026-12-13** |
| 2. [Trademark](#part-2--trademark) | What to register, in which classes, and how to protect it | **v1, 2026-12-13**: a plan, not yet filed |
| 3. [Website](#part-3--website) | What sarvaikam.com is for, its pages, and how it carries the brand | **v1 plan, 2026-12-13**: built step by step (3.9) |

Where this document and the code disagree, the code's design tokens (`frontend/design-tokens.json`) are the source
for exact values. This document says why they are what they are.

---

## Part 1 — Brand identity

![Sarvaikam brand sheet: the lockup, the reversed mark, the app icon, six colours and two typefaces](brand/brand-sheet.png)

The whole of this part on one page, with the product logos and the two ways AIO could join the brand:
[`docs/brand/brand-guide.html`](brand/brand-guide.html). Open it in a browser.

> **Changed 2026-12-13:** the brand colours are now burgundy, black and white. Forest green and Ember orange
> are retired (`docs/decisions.md`, D18). 1.6 and 1.7 describe the new set; 1.1 is the record of what we found.
>
> **Changed 2026-12-18 (Sarvaikam brand pack v1, awaiting the founder's sign-off):** Inter replaces Archivo for
> everything people read, and the logo is an outlined lockup file, so our name is drawn from Archivo but never typed.
> Each product has a tone of its own (Learn teal, AIO violet; 1.7). Burgundy stays Sarvaikam's own accent. The pack,
> with every logo, icon, template and the full guidelines, lives outside this repo (`sarvaikam-brand-pack/`).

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
| Sarvaikam Learn | Step-by-step learning paths, practice and interview preparation | learn.sarvaikam.com (static, free, no sign-up) |
| AIO by Sarvaikam | From a GitHub repository to running code: CI, security checks, Kubernetes deploys | app.sarvaikam.com (sign-in; its page is titled "AIO Platform") |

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
| `brand-guide.html` | The brand guide: this part, drawn out on one page, with the product logos. |
| `app-icon.svg` | App icon, favicon and social avatar: a Black square with white peaks and a Gold sun. The only place the sun is a different colour from the peaks. |
| `sarvaikam-lockup.svg`, `sarvaikam-lockup-white.svg` | The logo: mark and name, outlined, for light and dark backgrounds. |
| `learn-lockup.svg`, `aio-lockup.svg` | The product logos ("Sarvaikam Learn", "AIO by Sarvaikam"), with the product word in its tone. |
| `learn-app-icon.svg`, `aio-app-icon.svg` | Product app icons: the product's tone with white peaks; no gold sun. |
| `favicon.ico`, `apple-touch-icon.png` | The app icon for browsers that want a bitmap. |

**Lockup.** Mark, then the wordmark "Sarvaikam" in Archivo SemiBold, then (optionally) the product name in Archivo
Regular in the product's tone. The name is outlined in the SVG files, so it looks the same everywhere and needs no
font: use `sarvaikam-lockup.svg` (or a product lockup) rather than typing the name beside the mark. The geometry is
in the brand pack (`02_Logo/logo-geometry.json`): the gap is two sun diameters, the name 24 units tall at a 26-unit
mark. The website header and Learn's header are the reference implementations.

**Clear space.** Keep empty space around the mark at least as wide as the sun's diameter (6 of the mark's 40
units). Around a lockup, use the height of the capital S.

**Smallest size.** Mark alone: 16px (favicon). Lockup: mark at 24px or larger, or the wordmark falls below
comfortable reading size.

**Don't:** recolour the mark (other than Black, white, or the Gold sun in the app icon); rotate, stretch, outline
or add a shadow; put the mark on Burgundy or Gold; set the wordmark in another typeface or in lower case; add a full
stop after the name.

**Retired:** the petal-and-star badge (`frontend/public/logo-mark.png`) and the lower-case "sarvaikam." wordmark.
Neither the app nor the website uses them any more: both tabs show the app icon, and both headers show the
lockup.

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

**Product colours.** Each product has one tone for its buttons, links, focus ring and app-icon tile, set by
`data-product` on the page (the tokens in `satrishabh/learn/design-tokens.json`). The mark stays Black or white.

| Product | Token | Hex | Dark theme | Contrast with white |
| --- | --- | --- | --- | --- |
| Sarvaikam Learn | `learn` | `#0E6B6B` (Teal) | `#6FD1C6` | 6.3:1 |
| AIO by Sarvaikam | `aio` | `#5B3FE6` (Violet) | `#A99BFF` | 6.4:1 |
| Sarvaikam AI | `ai` | `#3563B1` (Blue) | `#8EB1F0` | 5.9:1 |
| Sarvaikam Journal | `journal` | `#A33D17` (Terracotta) | `#F29B79` | 6.5:1 |
| Sarvaikam Account | `account` | `#44505F` (Slate) | `#AAB6C4` | 8.2:1 |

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
| **Inter** 4.1 | Everything people read: headings, body, buttons. `ss02` tells I, l and 1 apart in IDs | 400–700 (variable, with optical sizes) | SIL Open Font License |
| **IBM Plex Mono** | Code, and small uppercase labels (eyebrows, tags) | 400, 500 | SIL Open Font License |
| Source Serif 4 | Long reading: the Journal, and the serif option in Learn's reader | 400–700 | SIL Open Font License |
| Noto Sans Devanagari | Hindi, in the same stack as Inter | variable | SIL Open Font License |
| Archivo | Only inside the logo files, outlined | 400, 600 | SIL Open Font License |

All are self-hosted (no third-party font service). The website serves a cut-down Inter (`fonts/Inter-site.woff2`,
43 KB) to stay inside the page budget in 3.6.

Sizes, line heights and letter spacing are in the tokens (`font.size`, `font.lineHeight`,
`font.letterSpacing`): large headings are tight (−0.025em, the website's hero −0.035em), labels are wide (0.12em),
reading text is loose (1.7).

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
7. **Brand pack v1 (2026-12-18, on branches `brand/sarvaikam-v1`, not merged):** the website and Learn's static
   site take Inter, the outlined lockup and the product tones; the old Archivo files are gone from `website/fonts`.
   `frontend/` here still has the 2026-12-13 look.

### 1.11 Open decisions for the founder

- The exact meaning and pronunciation of the name (1.2).
- Whether AIO stays a separate product name or becomes "Sarvaikam Build" (the website's nav already calls that
  section "Build"). This matters for Part 2: each name we register costs a separate application, and "AIO" on its
  own is a weak mark (2.1).

---

## Part 2 — Trademark

Status: a plan, checked on 2026-12-13. Nothing is filed yet. This is not legal advice. Before filing, have a
trademark attorney run a full search on the official register and review the plan, above all 2.3.

### 2.1 What to protect

| Priority | Mark | Type | Why |
| --- | --- | --- | --- |
| 1 | **SARVAIKAM** | Word mark | The asset that matters most. A word mark protects the name in any typeface, colour or logo, so it covers the wordmark in Part 1 and every product named "Sarvaikam …". |
| 2 | The peaks-and-sun mark (`docs/brand/mark.svg`) | Device mark | Protects the logo by itself. File it in black and white: under Indian law a mark registered without a colour limitation counts as registered for all colours (Trade Marks Act 1999, s.10(2)), so a later colour change doesn't need a new filing. |
| Later | "Technology, in more hands." | Word mark | Only once the line is in steady public use. Slogans are harder to register and worth less than the name. |
| Don't | "Sarvaikam Learn", "AIO" | — | "Learn" adds nothing the SARVAIKAM registration doesn't already cover. "AIO" is the common abbreviation of "all-in-one": descriptive, so weak and hard to register. If the build product needs its own protected name, that argues for "Sarvaikam Build" (1.11). |

### 2.2 Which classes

India uses the Nice Classification. Its 13th edition took effect on 1 January 2026, and new applications are
classified under it. Each class is a separate fee.

| Class | Covers, for us | Products | Priority |
| --- | --- | --- | --- |
| **41** | Education; providing online courses and training; arranging tests and assessments (interview practice); providing online, non-downloadable electronic publications (lessons) | Sarvaikam Learn | **File first.** This is what Sarvaikam does today. |
| **42** | Software as a service; platform as a service (AIO's build and deploy pipeline); providing temporary use of online, non-downloadable software; AI as a service (the 13th edition lists this in class 42 explicitly; it covers the Claude assistant) | AIO, the app, the assistant | **File first**, but read 2.3: there is a close earlier filing here. |
| **9** | Downloadable software and mobile apps; downloadable electronic publications | An installable app, offline lessons | File with the others if the budget allows. Otherwise file within the year, before a store app ships. |
| 35 | Recruitment and matching employers with candidates | Business access (1.4) | Only when business access is public. |

### 2.3 What the search found

On 2026-12-13 we searched the register through QuickCompany, a third-party copy of the Indian register, and checked
company names. The official search (IP India's public search) now requires a sign-in with a one-time code, so it
has **not been run yet**. Treat everything below as a first look: the copy can be stale, and only the top results
were read.

| Mark | Class | Status | Risk for us |
| --- | --- | --- | --- |
| No mark named SARVAIKAM | — | — | Good: the name looks unclaimed. A web search finds no other use of the word at all. |
| **SARVAIKA**, application 7938591, filed 19 Aug 2026 by an individual | 42: AI software as a service, AI as a service, routing queries to language models | Ready for examination | **High, in class 42.** One letter from our name, in the same kind of service. An examiner may cite it against our class 42 application, and its owner could oppose ours. |
| SARVAM, applications 6047021 and 6047022, filed 1 Aug 2023 (an AI-software owner) | 9, 42: AI and machine-learning software, AI research and SaaS | Registered | **Medium.** It shares the "Sarva-" start, but it is a different, common word ("all"). Newer SARVAM applications in 9 and 42 were filed on 14 Oct 2026. |
| VIDYA SARVAM, IDAM SARVAM (registered); SARVAGYAM (filed 2025) | 41: education | Registered or under examination | **Low.** Many "Sarva-" marks already coexist in education, which suggests the registry accepts the shared Sanskrit root when the rest of the word differs. |
| SARVAIKA PRIVATE LIMITED (company, Karnataka, 2020) | — | Struck off | None today. |

**What dates we can prove.** The earliest dated evidence that Sarvaikam is ours is the domain, registered on
**28 Feb 2026**. The first public product use we can prove is later: the code from 25 Oct 2026, the organisation site
from 3 Nov 2026 (git history), and Learn's live site from 3 Dec 2026. Registering a domain is not by itself use of a
trademark in trade. So on the evidence we hold, SARVAIKA's filing (19 Aug 2026) is earlier than our first proven
use.

**What to do about it:**

1. **File SARVAIKAM in class 41 and class 9 now.** SARVAIKA's application doesn't cover them.
2. **For class 42, collect any earlier use first.** That means anything dated before 19 Aug 2026 that shows the name
   used publicly for a service: invoices, emails sent from the domain, a site on Hostinger, social posts, a
   presentation. With it, we can claim earlier use, oppose SARVAIKA when it is published and defend our own filing.
   Without it, file class 42 anyway, because a pending application still sets our date. Expect an objection citing
   SARVAIKA, and answer that the words, their meanings and the services differ: AI query routing on their side, a
   learning and deployment platform on ours. The attorney's view of this point decides the class 42 strategy.
3. **Watch SARVAIKA.** Look up application 7938591 once a month. When it is published in the Trade Marks Journal,
   there are **four months** to oppose it (Trade Marks Rules 2017, rule 42). Decide then, with the attorney.

### 2.4 Before filing: the founder's checklist

- [ ] **Run the official search:** IP India public search (tmrsearch.ipindia.gov.in), signed in with a one-time
      code. Search SARVAIKAM, SARVAIKA, SARVAEKAM and SARVEKAM, word and phonetic, in classes 9, 41 and 42. Or have
      the attorney do it.
- [ ] **Decide who the applicant is:** you as an individual, or a company. Either can file. A mark filed by an
      individual can later be assigned to a company and the assignment recorded with the registry. Fees differ
      (2.6).
- [ ] **Collect evidence of use, with dates.** Screenshots of the live sites, the first invoice or user, anything
      from before 19 Aug 2026 (2.3). If the application claims use from a date rather than "proposed to be used", it
      needs an affidavit with this evidence.
- [ ] **Confirm what the name means (1.2).** The application asks for the meaning or transliteration of a word that
      isn't English, so "all as one" (or the correct reading) must be settled first.
- [ ] **Claim the lower fee if eligible:** DPIIT recognition as a startup, or registration as a small enterprise
      (Udyam). Confirm eligibility and the supporting document with the attorney before filing.
- [ ] **Renew the domain:** sarvaikam.com expires on **28 Feb 2027**. Turn on auto-renew. Consider registering
      sarvaikam.in as well.

### 2.5 How filing works in India

1. **File** Form TM-A online at IP India (ipindiaonline.gov.in). You get an application number the same day, and
   from then on can mark the name ™.
2. **Examination.** The registry checks the application and may raise objections in an examination report. Reply by
   the deadline in the report, or the application is treated as abandoned. Paying for expedited examination (Form
   TM-M) means it is normally examined within about three months (rule 34).
3. **Publication** in the Trade Marks Journal, then **four months** in which anyone can oppose (rule 42).
4. **Registration**, unopposed or once an opposition is decided. Registration lasts **10 years** from the date of
   application and can be renewed for 10 years at a time (Form TM-R), for ever.

How long this takes depends on objections and oppositions. Without either, it usually takes months, not weeks. The
date that counts is the date of application, which is why to file early.

### 2.6 What it costs

These are official fees, per mark per class, for e-filing, from IP India's fee page (last updated 24 Feb 2026) and
the Trade Marks Rules 2017. No later revision was found. Recheck the fee page on the day of filing.

| Fee | Individual, startup or small enterprise | Anyone else (a company or LLP that isn't a startup or small enterprise) |
| --- | --- | --- |
| Application (TM-A), per class | ₹4,500 | ₹9,000 |
| Expedited examination (TM-M) | ₹20,000 | ₹40,000 |
| Renewal every 10 years (TM-R), per class | ₹9,000 | ₹9,000 |

| Plan | Classes | Official fees (lower rate / higher rate) |
| --- | --- | --- |
| Word mark only, core | 41, 42 | ₹9,000 / ₹18,000 |
| **Word mark, recommended** | 41, 42, 9 | **₹13,500 / ₹27,000** |
| Word mark and logo | 41, 42, 9, twice | ₹27,000 / ₹54,000 |

Attorney fees are extra. The government's startup scheme (SIPP) has paid trademark facilitators for DPIIT-recognised
startups. Its last extension shown on IP India's page started on 1 Apr 2023 for three years, so check whether it is
still running before counting on it. Filing fees are not refunded if the application is refused.

### 2.7 Using the marks correctly

- **Now:** use **™** after SARVAIKAM on the website footer and the app's About page. It claims the mark and has
  no legal effect.
- **Only after registration:** use **®**, and only in the classes it is registered in. Marking an unregistered mark
  ® is an offence (Trade Marks Act 1999, s.107).
- Use the name as a name, not a verb or a generic noun: "learn on Sarvaikam", not "sarvaikam it". Use it the same
  way everywhere (Part 1). Consistent use is what a registration protects and what evidence of use has to show.
- Keep dated proof of use as it happens: one screenshot of each site per quarter, kept with the filing papers.

### 2.8 Sources

Checked 2026-12-13:

- Fees: [IP India, forms and official fees](https://ipindia.gov.in/pages/trade-marks/learn/forms-and-official-fees)
  (last updated 24 Feb 2026); [Trade Marks Rules 2017](https://ipindia.gov.in/tm-rules-2017) (rules 34, 42, 57–60).
- Startup scheme: [IP India, SIPP](https://ipindia.gov.in/page-content/startups-intellectual-property-protection-sipp).
- Nice 13th edition: [WIPO](https://www.wipo.int/en/web/madrid-system/w/news/2025/coming-on-january-1-2026-thirteenth-edition-of-the-nice-classification);
  AI as a service in class 42: [Burges Salmon](https://www.burges-salmon.com/articles/102lz6a/navigating-the-2026-updates-to-nice-classification-key-insights-for-brand-owners).
- Register entries (third-party copy): [search "sarvaikam"](https://www.quickcompany.in/trademarks?q=sarvaikam),
  [SARVAIKA 7938591](https://www.quickcompany.in/trademarks/7938591-c2b2-sarvaika),
  [SARVAM 6047021](https://www.quickcompany.in/trademarks/6047021-sarvam),
  [SARVAM 6047022](https://www.quickcompany.in/trademarks/6047022-sarvam),
  [VIDYA SARVAM](https://www.quickcompany.in/trademarks/5252397-vidya-sarvam),
  [IDAM SARVAM](https://www.quickcompany.in/trademarks/4947662-idam-sarvam),
  [SARVAGYAM](https://www.quickcompany.in/trademarks/7210308-aa05-sarvagyam),
  [SARVAIKA PRIVATE LIMITED](https://www.quickcompany.in/company/sarvaika-private-limited).
- Dates of use: this repository's git history; the domain's registration record (RDAP, Verisign).
- Official search, not yet run: [IP India public search](https://tmrsearch.ipindia.gov.in/tmrpublicsearch/).

---

## Part 3 — Website

Status: plan v1, 2026-12-13. The site is built in the steps listed in 3.9, one at a time; each step is measured and
committed on its own.

sarvaikam.com is the organisation's front door. The code is in `website/`: plain HTML and CSS served by nginx, no
JavaScript, with its own Docker image (`website/README.md`).

### 3.1 What we found

**The live site is behind the code.** Checked on 2026-12-13:

| Address | What it serves | Problem |
| --- | --- | --- |
| sarvaikam.com | The home page in the old purple theme, with the lower-case "sarvaikam." wordmark | The Part 1 restyle (commit 28f064f) is on an unmerged branch, so the public site still shows the retired identity. |
| sarvaikam.com/privacy.html, /terms.html, /contact.html | 404 | The sitemap lists all three, so search engines are told about pages that don't exist. |
| www.sarvaikam.com | A 301 redirect to sarvaikam.com | Correct. |
| learn.sarvaikam.com | Sarvaikam Learn, titled "Learn. Build. Prepare. \| Sarvaikam" | The title is Part 1.10, item 3. |
| app.sarvaikam.com | AIO's sign-in page, titled "AIO Platform" | The home page's "Explore AIO" sends a newcomer straight to a sign-in form, with nothing explaining AIO first. |

**What the code says.** The home page has four parts: a hero with a preview of a real Terraform path, "Why we're
here", "Start where you are" (two cards: Learn and AIO) and a closing call to action. The copy is good and already
follows the voice in 1.5. What's missing or wrong:

- **Nothing proves the claim.** The page never says how much there is to learn (50 topics, 354 lessons, 9
  learning paths) or that Learn is free with no sign-up, which is the strongest reason to click.
- **Decorative words compete with real ones.** "LEARN ↗ BY DOING", "REAL TOPIC REAL FIRST STEPS" and "LEARN MAKE
  SHARE" are decoration. Screen readers skip two of them but read "REAL TOPIC REAL FIRST STEPS" aloud as content,
  and all three compete visually with the heading. 1.5 says calm.
- **No one is behind it.** There's no About page, no name, no place: nothing that tells a visitor or a partner
  who runs Sarvaikam. For a new organisation that is the first trust question.
- **The draft legal pages are open to search engines.** Privacy and Terms say "Draft — pending review" but are
  marked `index, follow` (the audit flagged this in `docs/platform-blueprint.md`, 1.2).
- **Name and trademark:** the footer reads "© 2026 SARVAIKAM" in capitals, and there's no ™ (2.7).
- **No accessibility statement and no branded 404 page**, though the app has both.
- **No share image.** Links shared on WhatsApp, LinkedIn or X show no picture.

**What is already right:** the page is light (94 KB before compression, fonts included, and no JavaScript), it has
a strict Content Security Policy, the axe scan passes at four widths (1.10, item 4), and www redirects to the bare
domain.

### 3.2 What the site is for

In order of importance:

1. **Say what Sarvaikam is within five seconds:** the tagline, one sentence, two products.
2. **Send people to Learn.** Most visitors are newcomers (1.4), and Learn is free and open. That makes "Start
   learning" the one primary action on every page.
3. **Explain AIO before asking for a sign-in.**
4. **Earn trust:** who runs it, how to reach them, what happens to your data, how accessible it is.
5. **Be the brand's public record:** the name used consistently with ™, dated (2.3), plus a brand page for anyone
   who needs our logo.

**How we'll know it works** (once analytics exists, 3.7): the share of visitors who go on to Learn, measured as
sarvaikam.com in Learn's referrers; a largest contentful paint under 1.5 s on a mid-range phone; zero axe failures.

### 3.3 Site map

| Page | Address | Purpose | Status |
| --- | --- | --- | --- |
| Home | `/` | Jobs 1–3 | Exists; reworked in W3 |
| AIO | `/aio.html` | What AIO does, who it's for, how to get access; then the sign-in link | New (W4) |
| About | `/about.html` | Purpose, the name and its meaning (1.2), who runs Sarvaikam, contact | New (W5) |
| Accessibility | `/accessibility.html` | WCAG 2.2 AA statement for this site, known gaps, how to report | Done (W6) |
| Brand | `/brand.html` | Logo downloads, colours, how to write the name: Part 1 for outsiders | Done (W6) |
| Contact | `/contact.html` | sarvaikam@gmail.com and what to include | Exists |
| Privacy, Terms | `/privacy.html`, `/terms.html` | Legal | Exist as drafts; hidden from search until reviewed (W1) |
| Not found | `/404.html` | A branded 404 with a way back | Done (W6) |

Learn stays at learn.sarvaikam.com and AIO's product at app.sarvaikam.com. The organisation site links to them and
doesn't copy them.

**Navigation:** Learn · AIO · About, plus one button: **Start learning** (→ learn.sarvaikam.com).
**Footer:** the purpose line; Learn, AIO, About, Accessibility, Brand, Privacy, Terms, Contact; "© 2026 Sarvaikam™".

### 3.4 Home, section by section

| # | Section | Says | Changes from today |
| --- | --- | --- | --- |
| 1 | Hero | Heading "Technology, in more hands." Lead: "We make it easier to learn technology and put it to use, from a first question to a skill you can practise and a project you can ship." Primary button **Start learning, free** (Learn). Secondary link "How AIO works" (`/aio.html`). Beside it, the existing preview of a real Terraform path. | The button names the benefit ("free"). The decorative stickers and the "LEARN MAKE SHARE" strip are removed. |
| 2 | Proof | "50 topics · 354 lessons · 9 learning paths · Free, no sign-up" | New. The numbers come from Learn's catalogue and are checked by a script (W3), so they can't go stale. |
| 3 | The Sarvaikam family | "One family. Five ways in." First a wide Sarvaikam Account card (profile: "Join or sign in"), then the Learn ("Turn questions into skills.") and AIO ("From GitHub to running code.") cards, then one card each, in the product's tone, for Saathi (ai.sarvaikam.com) and Sarvaikam Journal (blog). Names decided by the owner on 2026-12-18; Account first decided on 2026-12-19. The copy names only what the account signs in to today (the Journal); widen it as Learn, Saathi and AIO move to the one login. AIO needs access from the team. | Was "Two ways in" with Learn and AIO only, then "One account" with the Account card last. AIO's link goes to `/aio.html`, not the sign-in, once that page exists. |
| 4 | Why we're here | The purpose paragraph, shortened to three sentences | Shorter. Moved below the products: people come to find out what this is, then why. |
| 5 | Closing | "Bring your curiosity. We'll make room for the rest." with **Start learning, free** | The button label matches the hero's. |

### 3.5 The other pages

- **AIO:** what it does in three steps (connect a GitHub repository → builds, security checks → deploy to
  Kubernetes), who it's for, and whether it is open, by invitation or in preview (*founder to decide*). Then
  **Sign in to AIO** (app.sarvaikam.com). The one screenshot is a real AIO screen.
- **About:** the purpose; the name (*sarva* + *ekam*, once confirmed, 1.2); who runs Sarvaikam (*founder to decide
  what to publish: a name, a city, a company name*); contact. Short: one screen.
- **Accessibility:** modelled on the app's statement: the standard (WCAG 2.2 AA), how we tested (axe at four
  widths, keyboard, a screen reader), known gaps, and how to report a problem. Dated.
- **Brand:** the logo files from `docs/brand/`, the six colours, the two typefaces, how to write the name, and the
  "don't" list from 1.6. Every download is SVG.
- **404:** "This page isn't here." plus links to Home and Learn. nginx's `error_page 404` points at it.

### 3.6 Rules for every page

- **No JavaScript.** Everything works with HTML and CSS. The CSP stays `default-src 'none'`, with only what each
  feature in 3.7 needs added.
- **Weight:** under 150 KB per page before compression, fonts included. On 2026-12-18 the home page is 125 KB.
- **Lighthouse:** 100 for performance, accessibility and best practices on every page, mobile and desktop (home on mobile varies between 99 and 100). Every page preloads Inter, Inter uses `font-display: optional`, and the Cloudflare build joins `tokens.css` and `styles.css` into one stylesheet. SEO is 92 because Lighthouse does not know the `Content-Signal` line in robots.txt (kept on purpose for `ai-train=no`), and 61 on Privacy and Terms, which stay `noindex` until reviewed.
- **Fonts:** Inter (cut down for the site) and IBM Plex Mono, served from `/fonts`, never from a third-party font service.
- **Accessibility:** WCAG 2.2 AA. Zero axe failures at 1440, 980, 390 and 320px. No horizontal scrolling at
  320px. Every page has a skip link and one `h1`.
- **Search and sharing:** a unique title ("Page — Sarvaikam"), description and canonical URL for every page; a
  1200×630 share image built from the brand sheet; `Organization` structured data on Home (a JSON-LD data block, which
  the CSP doesn't block because it isn't run); the sitemap lists only published pages; drafts carry `noindex`.
- **Words:** the voice in 1.5. "Sarvaikam™" on its first mention on Home and in the footer; never ® until registered
  (2.7).

### 3.7 Analytics

Today the site has none, and the privacy page says so. The plan is Cloudflare Web Analytics, once sarvaikam.com's
DNS moves to Cloudflare (decided 2026-12-12, not yet done). It sets no cookies and collects no personal data. Turning
it on needs three changes in the same step:

1. **CSP:** allow its script and its reporting endpoint: `script-src https://static.cloudflareinsights.com;
   connect-src https://cloudflareinsights.com`. Without these, the strict policy silently blocks it.
2. **Privacy page:** replace "runs no analytics scripts" with what Cloudflare Web Analytics collects.
3. **The "no JavaScript" rule** gets one written exception: this script, which runs after the page has loaded.

### 3.8 Hosting and domains

| Address | Served by | Keep |
| --- | --- | --- |
| sarvaikam.com | This site's image (the `sarvaikam-home` project on AIO) | Yes. The home of the brand. |
| www.sarvaikam.com | A 301 redirect to sarvaikam.com | Yes |
| learn.sarvaikam.com | GitHub Pages | Yes |
| app.sarvaikam.com | AIO | Yes |

A change reaches the public site only once it is merged to the branch that AIO deploys. Today the Part 1 restyle is
in the stacked pull requests #23 and #24, which is why the live site is out of date. Merging them is the founder's
call. Until then, every step below is verified locally with the site probe and shipped when the stack merges.

### 3.9 Build plan

| Step | What | Status |
| --- | --- | --- |
| W1 | Honest basics: drafts hidden from search and dropped from the sitemap; "© 2026 Sarvaikam™" in the footer; the AIO card says where it really goes ("Sign in to AIO") | **Done 2026-12-13.** Probe: 0 axe failures, 0 overflow, 0 CSP errors, all 4 pages at 1440, 980, 390 and 320px |
| W2 | The new header and footer on every page (3.3). The footer's small print is set at 0.58rem (about 9px); raise it to the caption size (13px) | **Done 2026-12-13.** Every page now has the header (Learn · AIO · About, **Start learning**) and the footer. Small print is 13px and footer links are 15px with 44px targets. On phones the navigation wraps to a second row instead of being hidden, as it was before. Until W4 and W5 add their pages, AIO and About point to the home page's sections and the footer lists only pages that exist. `website/check-site.mjs` (in CI as the `website` job) keeps the copies identical and checks links, anchors, titles, the Dockerfile and the sitemap. Probe: 0 problems |
| W3 | Home reworked (3.4), with the proof line and a check that its numbers match Learn's catalogue. The AIO card is filled with Burgundy, which 1.7 reserves for the primary action and progress: make it Black, the brand fill | **Done 2026-12-13.** The hero's button says "Start learning, free" (it said "Explore learning"), and the secondary link is "How AIO works". A proof line under the hero gives Learn's live numbers, and `check-site.mjs --live` fails CI if they stop matching (50 topics, 354 lessons, 9 paths on the day). The stickers, the "LEARN MAKE SHARE" strip and the hero note are gone. The Learn card names three real paths. The AIO card is Black with a hairline, since it sits on the black section. "Why we're here" now comes after the products, in three sentences. Labels are written in normal case and shown in capitals by CSS: text typed in capitals went from 18 to 0, so screen readers read words, not letters. Card labels went from about 9px to 12px. Page height went from 2,861 to 2,799px on desktop and from 3,650 to 3,634px on a phone; words from 317 to 302. |
| W4 | AIO page | Needs the founder's answer on access |
| W5 | About page | Needs the founder's answers on the name and what to publish |
| W6 | Accessibility, Brand and 404 pages | **Done 2026-12-13.** **Accessibility:** states only what was checked (keyboard, landmarks, 400% zoom, AA contrast, 44px targets, reduced motion, no JavaScript) and names the gaps (no screen-reader pass by a person, Windows contrast themes, no dark mode). **Brand:** how to write the name, the three logo files to download (copies of `docs/brand`, kept identical by the check), the six colours drawn from the tokens, the two typefaces with their licences, and how others may use the name and logo. It doesn't copy `brand-guide.html`, which also holds internal options such as AIO's logo choices. **404:** nginx serves it for any missing address (`error_page 404`), still with a 404 status. The footer gains Accessibility and Brand on every page. A Tab walk found 5 links under 44px tall (the logo link, "How AIO works", "Open this learning path", and "Start learning" on small phones); all are now 44px. `check-site.mjs` also checks image sources, the 404 page's noindex, that the Dockerfile copies `brand/` and `fonts/`, that the logo files match `docs/brand`, and that the brand page's colour codes match `tokens.css`. Probes: 0 axe failures, overflow or CSP errors on all 7 pages at 1440, 980, 390 and 320px (28 runs), and 0 problems in the Tab walk and target sizes at 1440 and 320px. Not run locally: nginx itself (no Docker here), so the 404 rule is first exercised by the image build's `nginx -t` |
| W7 | Share image, structured data, per-page metadata | **Done 2026-12-13.** **Share image:** `website/og-image.png`, 1200×630 and 120 KB, rendered from `docs/brand/share-image.html` by `docs/brand/render-share.mjs`. It shows the lockup, the tagline and "Free, step-by-step learning paths in cloud, software, data and AI". It has no numbers, since an image can't be checked against Learn the way the proof line is. **Metadata:** before this step only Home had a description or sharing tags. Now every page except the 404 has its own description (55 to 148 characters) and the same set of Open Graph tags (title, description, URL, image with size and alt text), with `twitter:card` set to `summary_large_image`. **Structured data:** Home carries an `Organization` (name, URL, logo `icon-512.png`, email, slogan) and a `WebSite`, as a JSON-LD data block that the CSP leaves alone, because it isn't run. `check-site.mjs` now fails on a missing or duplicate description, a description over 160 characters, sharing tags that disagree with the page, a share image whose real size differs from its tags, invalid structured data, and any served file the Dockerfile doesn't copy. Probes: 0 axe failures, overflow or CSP errors on 7 pages at 4 widths, so the CSP doesn't object to the JSON-LD block. The Tab walk and target sizes are clean |
| W8 | Analytics (3.7) | After the DNS move |
