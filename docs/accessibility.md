# Accessibility

Last updated: 2026-12-12 (design lesson 40)

## Standard we design to

**WCAG 2.2 Level AA** is the target for the whole product. That includes the reels, the bottom bar, the reader
and Settings.

How it maps to the rules named in the request:

| Region | Rule | How this product meets it |
| --- | --- | --- |
| USA | ADA (web access through the courts) and Section 508 | WCAG 2.x AA is the accepted benchmark. |
| EU | European Accessibility Act (EAA), via EN 301 549 | EN 301 549 uses WCAG 2.1 AA. WCAG 2.2 AA covers it. |
| India | RPWD Act 2016 and GIGW 3.0 | Both point to accessible web content. GIGW applies to government sites. |
| India | SEBI | **Not verified.** I could not confirm a specific SEBI accessibility rule. Share the circular or the applicable clause and we will check it against this list. |

This is an engineering standard, not legal advice. A legal review is needed before claiming compliance.

## How to check

Each audit renders the built app with mocked APIs (`scripts/design-audit/server.cjs`). Point `PLAYWRIGHT_PATH` at a
Playwright install. `AUDIT_SIGNED_IN=1` renders the signed-in pages.

| Script | Covers |
| --- | --- |
| `wcag.cjs <dist> <data>` | axe-core A/AA rules (set `AXE_PATH` to an axe-core folder). Reflow at 320px, text spacing, focus not obscured (Tab and Shift+Tab), label in name, pointer-only controls, page titles, headings, input purpose, consistent help. |
| `contrast.cjs` | Text contrast in every theme and reader page colour (1.4.3). |
| `focus.cjs` | A visible focus indicator at every Tab stop, with 3:1 contrast (2.4.7, 1.4.11). |
| `targets.cjs` | Every control at least 44 × 44 px (2.5.8, and this app's stricter rule). |
| `visual.cjs` | What moved between two builds (runs in CI). |

The 2026-12-12 run covered 14 pages (15 signed in) at 1280px and 320px.

- **Signed out:** 81 findings before lesson 40, 0 after.
- **Signed in:** 115 findings before, 15 after. All 15 are one reviewed exception, the account avatar, on every
  page (see 2.5.3 below).

## Every A and AA criterion

How each criterion is known to hold:

- **Auto:** a script checks it.
- **Code:** the code was read for it on 2026-12-12.
- **Person:** only a human can judge it. These are listed under "Open items".

| Criterion | How | Result |
| --- | --- | --- |
| 1.1.1 Non-text content | Auto (axe), Code | Icons are `aria-hidden` inside named controls. Images in lessons depend on the author's alt text: **Person**. |
| 1.2.1–1.2.5 Audio and video | Code | No embedded media. Authors can upload MP4/WebM resources, and the upload help now asks for captions or a transcript. **Person**: check each uploaded video. |
| 1.3.1 Info and relationships | Auto (axe, headings) | Pass. One h1 per page, no skipped heading levels. |
| 1.3.2 Meaningful sequence | Person | DOM order follows the visual order. Confirm with a screen reader. |
| 1.3.3 Sensory characteristics | Code | Instructions don't rely on shape or place alone. Reels name the button as well as the swipe. |
| 1.3.4 Orientation | Code | Pass. The manifest uses `"orientation": "any"`. |
| 1.3.5 Identify input purpose | Auto | Pass. Name, email and password fields set `autocomplete`. |
| 1.4.1 Use of colour | Auto (L37 links probe), Code | Pass. Links are underlined in text. Progress states have a check or words as well as colour (L27, L28, L38). |
| 1.4.2 Audio control | Code | Pass. Nothing plays sound. |
| 1.4.3 Contrast (minimum) | Auto (`contrast.cjs`) | Pass in every theme. |
| 1.4.4 Resize text | Auto (reflow at 320px; at 150% text on Learn's build of the same code), Person | 400% zoom reflows. Type is in rem since 2026-12-13, so the browser's font size and the site's own Text size (up to 150%) scale every page: 11 pages at 390 and 1280px, no sideways scroll, nothing clipped. 200% text-only zoom still needs a person. |
| 1.4.5 Images of text | Code | Pass. Only the logo, which is exempt. |
| 1.4.10 Reflow | Auto | Pass on 14 pages at 320px. |
| 1.4.11 Non-text contrast | Auto (`focus.cjs`, L16) | Pass. |
| 1.4.12 Text spacing | Auto | Pass. No text is clipped when WCAG's spacing values are applied. |
| 1.4.13 Content on hover or focus | Code | Pass. No custom hover pop-ups, only native `title` tooltips. |
| 2.1.1 Keyboard | Auto (pointer-only probe, `focus.cjs`), Person | Pass on the audited pages. **Person**: the whole flow against the live backend. |
| 2.1.2 No keyboard trap | Auto (Tab walks end), Person | Dialogs close with Escape. **Person**: check each dialog. |
| 2.1.4 Character key shortcuts | Code | Pass. There are no single-character shortcuts. Reels use arrow and Page keys. |
| 2.2.1 Timing adjustable | Code | No time limits in the app. Sign-in session length is set by the identity service: **Person**. |
| 2.2.2 Pause, stop, hide | Code | Pass. Nothing moves on its own except loading placeholders, which stop once content loads. Reduced motion is respected. |
| 2.3.1 Three flashes | Code | Pass. Nothing flashes. |
| 2.4.1 Bypass blocks | Auto (axe), Code | Pass. A "Skip to content" link and landmarks. |
| 2.4.2 Page titled | Auto | **Fixed in L40** (see below). |
| 2.4.3 Focus order | Auto (`focus.cjs` order), Person | Pass on the audited pages. |
| 2.4.4 Link purpose (in context) | Person | Review repeated link text such as "Open lesson" with a screen reader's list of links. |
| 2.4.5 Multiple ways | Code | Pass. Navigation, search and the sitemap. |
| 2.4.6 Headings and labels | Auto | Pass. |
| 2.4.7 Focus visible | Auto (`focus.cjs`) | Pass at every stop. |
| 2.4.11 Focus not obscured (minimum) | Auto | Pass. No focused control was fully hidden, with Tab or Shift+Tab, at either width. |
| 2.5.1 Pointer gestures | Code | Pass. Swipe cards have Previous and Next buttons. Reels have "Open lesson". |
| 2.5.2 Pointer cancellation | Code | Pass. Buttons act on release. A card swipe commits on release and can be dragged back. |
| 2.5.3 Label in name | Auto (axe and probe) | **Fixed in L40.** One reviewed exception: the account avatar's initial is a picture of a letter, not a label, so the link is named "My account". |
| 2.5.4 Motion actuation | Code | Pass. Nothing responds to device motion. |
| 2.5.7 Dragging movements | Code | Pass. Every drag has buttons as well. |
| 2.5.8 Target size (minimum) | Auto (`targets.cjs`) | Pass. 44px everywhere, stricter than the AA minimum of 24px. |
| 3.1.1 Language of page | Auto (axe) | Pass. |
| 3.1.2 Language of parts | Person | Lessons that quote another language need `lang` on that passage. This is an authoring check. |
| 3.2.1 On focus, 3.2.2 On input | Code | Pass. Choosing a practice question changes content in place. Nothing navigates on focus or input. |
| 3.2.3 Consistent navigation, 3.2.4 Consistent identification | Code | Pass. One header, one bottom bar, one name per place (L23). |
| 3.2.6 Consistent help | Auto | Pass. The contact link is in the same footer on every page. |
| 3.3.1 Error identification | Code (L32) | Pass. Errors are said in words with `role="alert"`, and each failure has its own action. |
| 3.3.2 Labels or instructions | Auto (axe) | Pass. |
| 3.3.3 Error suggestion | Code (L32), Person | Pass for lesson failures. **Person**: review each form's messages. |
| 3.3.4 Error prevention | Code | Pass. Deleting a resource or a reel, and replacing lesson text, ask first. There are no payments. |
| 3.3.7 Redundant entry | Person | Onboarding and profile don't ask twice for the same fact. Check after each form change. |
| 3.3.8 Accessible authentication (minimum) | Code | Pass. Email and password autocomplete, paste allowed, no CAPTCHA or puzzle. |
| 4.1.2 Name, role, value | Auto (axe) | Pass. |
| 4.1.3 Status messages | Code, Person | Results, uploads and practice use `role="status"` or `aria-live`. **Person**: confirm with a screen reader that each is announced once. |

## Added on 2026-12-13

- **Appearance for the whole site:** Device, Light, Dark and High contrast colours, and text size at 100, 115, 130
  or 150%, in Settings and behind an accessibility button in the header of every page. The high-contrast colours
  existed in the tokens before, with no way to choose them. The choice is applied by `public/appearance.js` before
  the page draws (a file, not an inline script, because the nginx CSP allows only 'self'). It is saved in the
  browser, not on the account.
- **Accessibility statement** at `/accessibility`, linked from the footer, the More sheet, Settings and the header
  panel. nginx serves it as an app route.
- **Back links** on pages outside the main navigation (Settings, Accessibility, the legal pages, the design system,
  the content studio and profile management).

## Fixed in lesson 40

- **2.4.2.** Twelve pages shared the title "Learn | Sarvaikam" when opened at their trailing-slash address
  (`/paths/`). nginx and the router both serve that address. Topic pages had the generic title whenever they were
  opened directly, from a search or a shared link. The assistant's own title was overwritten by the app shell.
  Titles and canonical URLs now ignore a trailing slash, topic pages set their own title, and the assistant is in
  the title map.
- **2.5.3.** The logo, the reader's settings button, the five page-colour cards and the account link were named
  differently from the words they show. A speech user who said the words they saw, "click Sarvaikam Learn" or
  "click My account", got nothing: those were named "Sarvaikam home" and "Your account". The page-colour cards'
  names began with the visible label ("White page"), so they were a weaker mismatch. Each is now named by its
  visible words, and decorative "Aa" samples and initials are hidden from assistive tech.
- **nginx.** `/design-system` was missing from the route list, so a direct visit got HTTP 404 with the page drawn
  on top. `tests/routes.test.cjs` now fails when an app route is missing from nginx.
- **1.2.** The resource upload help asks for captions or a transcript with every video.

## Open items (need a person)

- **Screen readers:** VoiceOver on iOS, TalkBack on Android and NVDA on Windows, for the reels, the reader, the
  bottom bar, Settings and the dialogs. Check reading order (1.3.2), link lists (2.4.4) and status announcements
  (4.1.3).
- **Keyboard:** the whole flow against the live backend. The audits used mocked API responses.
- **Text-only zoom:** set the browser's font size to 200%, with page zoom at 100% (1.4.4). 150% is checked by script.
- **Authoring:** alt text for lesson images, captions or transcripts for uploaded video, and `lang` on passages in
  another language.
- **Sign-in session length** in the identity service (2.2.1).
- **Contact route for the statement:** the accessibility statement is published at `/accessibility` (2026-12-13) and
  sends people to the contact page, which has no address yet. The owner needs to add one.
