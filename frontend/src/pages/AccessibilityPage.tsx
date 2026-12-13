import { Link } from "react-router-dom";
import AppearanceSettings from "../components/AppearanceSettings";
import BackLink from "../components/BackLink";

/**
 * The accessibility statement: the standard, what a reader can change, how it is tested, what is not yet known,
 * and where to report a barrier. The numbers come from the audits in scripts/design-audit (docs/accessibility.md);
 * update both together. It uses the type roles, not the typography plugin's prose, whose own grey failed contrast
 * in the dark theme (1.9:1).
 */
export default function AccessibilityPage() {
  return (
    <div className="page-stack mx-auto max-w-[760px]">
      <header>
        <BackLink />
        <p className="eyebrow mt-4">Accessibility</p>
        <h1 className="mt-2 text-page-title font-semibold tracking-display">Learning that works for everyone</h1>
        <p className="mt-4 text-body leading-reading text-muted">
          Sarvaikam Learn is built to the Web Content Accessibility Guidelines (WCAG) 2.2, Level AA: for people who use
          a keyboard, a screen reader, large text, high contrast or a small screen.
        </p>
      </header>

      <section className="surface p-6" aria-labelledby="access-change">
        <h2 id="access-change" className="text-title font-semibold">
          Change how the site looks
        </h2>
        <p className="mt-2 text-callout text-muted">
          The same options are behind the accessibility button at the top of every page, and in{" "}
          <Link className="link" to="/settings">
            Settings
          </Link>
          .
        </p>
        <div className="mt-5">
          <AppearanceSettings />
        </div>
      </section>

      <section aria-labelledby="access-works" className="space-y-3 text-body leading-reading">
        <h2 id="access-works" className="text-title font-semibold">What you can rely on</h2>
        <ul className="list-disc space-y-2 pl-6">
          <li>
            Everything works with a keyboard. <kbd className="kbd">Tab</kbd> moves between controls, a visible ring
            shows where you are, and &ldquo;Skip to content&rdquo; jumps past the navigation.
          </li>
          <li>Pages are built with headings, landmarks and labels that screen readers announce.</li>
          <li>
            Text can be enlarged to 150% here, and the browser&rsquo;s zoom works up to 400% without content being
            cut off.
          </li>
          <li>Text and controls meet AA contrast in the light, dark and high-contrast colours.</li>
          <li>Every button and control you tap is at least 44 by 44 pixels.</li>
          <li>Animations are turned off when your device asks for reduced motion.</li>
          <li>Nothing on the site has a time limit, plays sound or flashes.</li>
          <li>Lessons have their own reading settings: text size, typeface, line spacing and page colour.</li>
        </ul>
      </section>

      <section aria-labelledby="access-tested" className="space-y-3 text-body leading-reading">
        <h2 id="access-tested" className="text-title font-semibold">How it is tested</h2>
        <p>
          Every design change is checked by scripts before it ships. They run the automated WCAG rules on 13 pages at a
          desktop width and at 320 pixels, press Tab through every page in both colour schemes to check that focus is
          always visible, measure the contrast of all text in every theme, and measure every control&rsquo;s size. The
          last run, on 13 December 2026, found no failures.
        </p>
      </section>

      <section aria-labelledby="access-gaps" className="space-y-3 text-body leading-reading">
        <h2 id="access-gaps" className="text-title font-semibold">What we have not checked yet</h2>
        <ul className="list-disc space-y-2 pl-6">
          <li>
            A full pass with screen readers by a person: VoiceOver, TalkBack and NVDA. Scripts can&rsquo;t judge how
            the site sounds.
          </li>
          <li>Images inside lessons rely on their authors for descriptions; some may be missing.</li>
        </ul>
      </section>

      <section aria-labelledby="access-report" className="space-y-3 text-body leading-reading">
        <h2 id="access-report" className="text-title font-semibold">Tell us about a barrier</h2>
        <p>
          If something on the site is hard or impossible for you to use, please email{" "}
          <a className="link" href="mailto:sarvaikam@gmail.com">
            sarvaikam@gmail.com
          </a>{" "}
          with what you were trying to do, the page, and the device or assistive technology you use.
        </p>
        <p className="text-caption text-muted">Statement last reviewed on 13 December 2026.</p>
      </section>
    </div>
  );
}
